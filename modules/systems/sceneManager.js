export default class SceneManager {
    constructor() {
        this.currentScene = null;
        this.currentSceneName = null;
    }

    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
        this.assetManager = this.engine.systems.assetManager;
        this.saveLoadService = this.engine.systems.saveLoad; // For component registry
    }

    async loadScene(url) {
        try {
            this.engine.eventBus.emit('scene:loading', { url });
            console.log(`Loading scene: ${url}`);

            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to fetch scene file: ${url}`);
            const sceneData = await response.json();
            
            this.currentScene = sceneData;
            this.currentSceneName = sceneData.name || url;

            // 1. Load assets
            if (sceneData.assets) {
                await this.assetManager.load(sceneData.assets);
            }

            // 2. Clear previous state
            this.entityManager.clearAll();

            // 3. Instantiate entities
            if (sceneData.entities) {
                this.createEntitiesFromScene(sceneData.entities);
            }
            
            this.engine.eventBus.emit('scene:loaded', { name: this.currentSceneName, data: sceneData });
            console.log(`Scene loaded: ${this.currentSceneName}`);

        } catch (error) {
            console.error('Error loading scene:', error);
            this.engine.eventBus.emit('scene:error', { url, error });
        }
    }

    createEntitiesFromScene(entityTemplates) {
        for (const template of entityTemplates) {
            if (template.count && template.template) {
                // Handle batch creation
                for (let i = 0; i < template.count; i++) {
                    this.createEntity(template.template);
                }
            } else {
                // Handle single entity creation
                this.createEntity(template);
            }
        }
    }

    createEntity(entityData) {
        const entityId = this.entityManager.createEntity();
        
        for (const compData of entityData.components) {
            const CompConstructor = this.saveLoadService.componentRegistry.get(compData.type);
            if (CompConstructor) {
                const newComp = new CompConstructor();
                
                // Process properties, including special values like 'random'
                if (compData.properties) {
                    for (const key in compData.properties) {
                        newComp[key] = this.processPropertyValue(compData.properties[key]);
                    }
                }
                
                this.entityManager.addComponent(entityId, newComp);
            } else {
                console.warn(`Component type "${compData.type}" not registered or found. Skipping.`);
            }
        }
    }

    processPropertyValue(value) {
        if (typeof value === 'string') {
            const randomMatch = value.match(/random\((\d+)\)/);
            if (randomMatch) {
                return Math.random() * parseInt(randomMatch[1], 10);
            }
        }
        return value;
    }
}