import WebsimApiService from '/services/websimApiService.js';
import Building from '/components/building.js';
import Position from '/components/position.js';
import Renderable from '/components/renderable.js';
import Routine from '/components/routine.js';
import Automated from '/components/automated.js';
import Velocity from '/components/velocity.js';
import Collidable from '/components/collidable.js';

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

            const buildingId = this.createBuildingEntity(project, gridX, gridY);
            this.spawnResidentsForBuilding(buildingId, project.commentsCount);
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
        const size = 50; 
        const renderable = new Renderable('#888899', size);
        renderable.width = size;
        renderable.height = size;
        this.entityManager.addComponent(entityId, renderable);

        // 4. Collidable component (for physics)
        const collidable = new Collidable(size, size);
        this.entityManager.addComponent(entityId, collidable);
        
        return entityId;
    }

    spawnResidentsForBuilding(buildingId, residentCount) {
        const buildingPos = this.entityManager.getComponent(buildingId, Position);
        if (!buildingPos) return;

        // Cap residents for performance
        const count = Math.min(residentCount, 10);

        for (let i = 0; i < count; i++) {
            const residentId = this.entityManager.createEntity();

            // Position (starts at building, will be updated by routine)
            this.entityManager.addComponent(residentId, new Position(buildingPos.x, buildingPos.y));
            // Velocity
            this.entityManager.addComponent(residentId, new Velocity(0, 0));
            // Renderable (initially invisible)
            const residentSize = 4;
            const renderable = new Renderable('#aaffff', residentSize);
            renderable.visible = false;
            this.entityManager.addComponent(residentId, renderable);
            // Collidable
            this.entityManager.addComponent(residentId, new Collidable(residentSize * 2, residentSize * 2));
            // AI Components
            this.entityManager.addComponent(residentId, new Automated('idle'));
            this.entityManager.addComponent(residentId, new Routine(buildingId));
        }
    }
}