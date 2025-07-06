import WebsimApiService from '/services/websimApiService.js';
import Building from '/components/building.js';
import Position from '/components/position.js';
import Renderable from '/components/renderable.js';

export default class CityBuilderSystem {
    constructor() {
        this.websimApi = new WebsimApiService();
        this.isBuilt = false;
        
        // Grid configuration
        this.gridSize = 20;
        this.cellSize = 150; // pixels between building centers
    }

    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.isBuilt) {
            this.buildCity();
            this.isBuilt = true;
        }
    }

    async buildCity() {
        console.log("Building the city...");
        const projects = await this.websimApi.getTrendingProjects(this.gridSize * this.gridSize);

        if (projects.length === 0) {
            console.warn("No projects found to build the city. Check API connection or data.");
            return;
        }
        
        // Simple grid layout
        for (let i = 0; i < projects.length; i++) {
            const project = projects[i];
            const gridX = i % this.gridSize;
            const gridY = Math.floor(i / this.gridSize);

            this.createBuildingEntity(project, gridX, gridY);
        }
        console.log(`City built with ${projects.length} buildings.`);
    }

    createBuildingEntity(projectData, gridX, gridY) {
        const entityId = this.entityManager.createEntity();

        // 1. Building Component (Data)
        const building = new Building(
            projectData.projectId,
            projectData.title,
            projectData.siteId,
            projectData.likes,
            projectData.commentsCount
        );
        building.gridX = gridX;
        building.gridY = gridY;
        this.entityManager.addComponent(entityId, building);

        // 2. Position Component (Location)
        const worldX = gridX * this.cellSize;
        const worldY = gridY * this.cellSize;
        const position = new Position(worldX, worldY);
        this.entityManager.addComponent(entityId, position);
        
        // 3. Renderable Component (Appearance)
        // We will make the size proportional to its height for now.
        // Step 5 will refine this with better visuals.
        const size = 50; // Use a fixed base size for all buildings
        const renderable = new Renderable('#888899', size);
        renderable.width = size;
        renderable.height = size;
        this.entityManager.addComponent(entityId, renderable);
    }
}