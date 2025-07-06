// A simple Entity-Component manager.

export default class EntityManager {
    constructor() {
        this.nextEntityId = 0;
        this.entities = new Map(); // Map<entityId, Set<componentName>>
        this.componentStores = new Map(); // Map<componentName, Map<entityId, componentData>>
    }

    init(context) {
        this.eventBus = context.eventBus;
    }

    createEntity() {
        const id = this.nextEntityId++;
        this.entities.set(id, new Set());
        return id;
    }

    // Used by the save/load system to recreate entities with specific IDs
    createEntityWithId(id) {
        if (id >= this.nextEntityId) {
            this.nextEntityId = id + 1;
        }
        this.entities.set(id, new Set());
        return id;
    }

    destroyEntity(id) {
        const componentNames = this.entities.get(id);
        if (componentNames) {
            for (const componentName of componentNames) {
                this.componentStores.get(componentName)?.delete(id);
            }
        }
        this.entities.delete(id);
    }

    // New method to clear all entities and components, for loading a new state.
    clearAll() {
        this.entities.clear();
        this.componentStores.clear();
        this.nextEntityId = 0;
    }

    addComponent(entityId, component) {
        const componentName = component.constructor.name;
        
        // Add component data to its store
        if (!this.componentStores.has(componentName)) {
            this.componentStores.set(componentName, new Map());
        }
        this.componentStores.get(componentName).set(entityId, component);
        
        // Associate component name with entity
        this.entities.get(entityId).add(componentName);
    }

    removeComponent(entityId, componentClass) {
        const componentName = componentClass.name;
        const store = this.componentStores.get(componentName);
        if (store && store.has(entityId)) {
            store.delete(entityId);
            this.entities.get(entityId)?.delete(componentName);
        }
    }

    getComponent(entityId, componentClass) {
        const componentName = componentClass.name;
        return this.componentStores.get(componentName)?.get(entityId);
    }

    // New method to get all components for a given entity
    getAllComponentsForEntity(entityId) {
        const componentNames = this.entities.get(entityId);
        if (!componentNames) return [];
        
        const components = [];
        for (const name of componentNames) {
            const store = this.componentStores.get(name);
            if (store) {
                const component = store.get(entityId);
                if (component) {
                    components.push(component);
                }
            }
        }
        return components;
    }

    getEntitiesWithComponents(...componentClasses) {
        const componentNames = componentClasses.map(c => c.name);
        if (componentNames.length === 0) return [];

        // Find the smallest component store to iterate over for efficiency
        let smallestStore = null;
        let smallestSize = Infinity;
        for (const name of componentNames) {
            const store = this.componentStores.get(name);
            if (!store) return []; // If one component type doesn't exist, no entities can match.
            if (store.size < smallestSize) {
                smallestStore = store;
                smallestSize = store.size;
            }
        }
        
        const entities = [];
        // Iterate over the entities in the smallest store
        for (const entityId of smallestStore.keys()) {
            const entityComponents = this.entities.get(entityId);
            if (entityComponents && componentNames.every(name => entityComponents.has(name))) {
                entities.push(entityId);
            }
        }
        return entities;
    }

    update() {
        // The entity manager itself doesn't have frame-by-frame updates.
        // It's a data manager for other systems to use.
    }
}