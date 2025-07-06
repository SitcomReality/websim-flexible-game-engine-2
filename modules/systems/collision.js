import Position from '/components/position.js';
import Collidable from '/components/collidable.js';
import Building from '/components/building.js';
import Routine from '/components/routine.js';
import Velocity from '/components/velocity.js';

export default class CollisionSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.entityManager || !this.engine.systems.camera) return;

        const viewBounds = this.engine.systems.camera.getViewBounds();
        if (!viewBounds) return;

        const entities = this.entityManager.getEntitiesWithComponents(Position, Collidable);
        
        // Filter for entities within the camera view to reduce collision checks
        const entitiesInView = [];
        for (const id of entities) {
            const pos = this.entityManager.getComponent(id, Position);
            const col = this.entityManager.getComponent(id, Collidable);

            if (pos.x + col.width / 2 > viewBounds.x &&
                pos.x - col.width / 2 < viewBounds.x + viewBounds.width &&
                pos.y + col.height / 2 > viewBounds.y &&
                pos.y - col.height / 2 < viewBounds.y + viewBounds.height)
            {
                entitiesInView.push(id);
            }
        }
        
        // Now run the N^2 check only on the much smaller, culled list.
        for (let i = 0; i < entitiesInView.length; i++) {
            for (let j = i + 1; j < entitiesInView.length; j++) {
                const id1 = entitiesInView[i];
                const id2 = entitiesInView[j];

                const pos1 = this.entityManager.getComponent(id1, Position);
                const col1 = this.entityManager.getComponent(id1, Collidable);
                const pos2 = this.entityManager.getComponent(id2, Position);
                const col2 = this.entityManager.getComponent(id2, Collidable);

                // Check if either entity was destroyed during this loop
                if (!pos1 || !col1 || !pos2 || !col2) {
                    continue; // Skip this pair if a component is missing (entity might have been destroyed)
                }

                if (this.areRectsColliding(pos1, col1, pos2, col2)) {
                    // Fire an event for other systems to react to.
                    this.engine.eventBus.emit('collision:detected', { entityId1: id1, entityId2: id2 });
                    
                    // New: Handle resident-building collision directly
                    this.handleResidentBuildingCollision(id1, id2);
                    this.handleResidentBuildingCollision(id2, id1);
                }
            }
        }
    }
    
    handleResidentBuildingCollision(idA, idB) {
        const isAResident = this.entityManager.getComponent(idA, Routine);
        const isBBuilding = this.entityManager.getComponent(idB, Building);
 
        if (!isAResident || !isBBuilding) {
            return;
        }
 
        const routine = isAResident;
        // skip any collision logic while resident is "inside" to avoid jitter
        if (routine.state === 'inBuilding') {
            return;
        }
 
        const residentId = idA;
        const buildingId = idB;
        const velocity = this.entityManager.getComponent(residentId, Velocity);
 
        if (!velocity) return;
 
        // If the resident is returning home TO THIS BUILDING, fire an event.
        if (routine.state === 'returning' && routine.homeBuildingId === buildingId) {
            this.engine.eventBus.emit('resident:reachedHome', { residentId });
        } else {
            // Otherwise, it's a wandering resident or one hitting the wrong building. Bounce it.
            velocity.vx *= -1;
            velocity.vy *= -1;
        }
    }

    areRectsColliding(pos1, col1, pos2, col2) {
        const rect1 = {
            x: pos1.x - col1.width / 2,
            y: pos1.y - col1.height / 2,
            width: col1.width,
            height: col1.height
        };
        const rect2 = {
            x: pos2.x - col2.width / 2,
            y: pos2.y - col2.height / 2,
            width: col2.width,
            height: col2.height
        };

        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }
}