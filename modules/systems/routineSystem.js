import Routine from '/components/routine.js';
import Position from '/components/position.js';
import Velocity from '/components/velocity.js';
import Automated from '/components/automated.js';
import Renderable from '/components/renderable.js';
import Collidable from '/components/collidable.js';

export default class RoutineSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
        this.engine.eventBus.on('resident:reachedHome', this.handleResidentReachedHome.bind(this));
    }

    handleResidentReachedHome({ residentId }) {
        const routine = this.entityManager.getComponent(residentId, Routine);
        // Ensure the resident is still in the returning state to avoid race conditions.
        if (routine && routine.state === 'returning') {
            const automated = this.entityManager.getComponent(residentId, Automated);
            const renderable = this.entityManager.getComponent(residentId, Renderable);
            const velocity = this.entityManager.getComponent(residentId, Velocity);
            this.goInsideBuilding(residentId, routine, automated, renderable, velocity);
        }
    }

    update(delta) {
        if (!this.entityManager || !this.engine.systems.camera) return;
        
        const entities = this.entityManager.getEntitiesWithComponents(Routine, Position, Velocity, Automated, Renderable);
        const deltaTimeSeconds = delta / 1000;
        
        const viewBounds = this.engine.systems.camera.getViewBounds();
        if (!viewBounds) return;

        for (const id of entities) {
            const routine = this.entityManager.getComponent(id, Routine);
            const pos = this.entityManager.getComponent(id, Position);

            // --- Culling & AI LOD ---
            // Check if the entity is inside the view bounds. Add a buffer so AI kicks in before they are visible.
            const buffer = 200;
            const isInView = (
                pos.x > viewBounds.x - buffer &&
                pos.x < viewBounds.x + viewBounds.width + buffer &&
                pos.y > viewBounds.y - buffer &&
                pos.y < viewBounds.y + viewBounds.height + buffer
            );

            // Both in-view and out-of-view entities tick down their timers.
            routine.timer -= deltaTimeSeconds;

            if (isInView) {
                // Entity is on-screen, run full simulation logic.
                const vel = this.entityManager.getComponent(id, Velocity);
                const automated = this.entityManager.getComponent(id, Automated);
                const renderable = this.entityManager.getComponent(id, Renderable);

                if (routine.timer <= 0) {
                    this.triggerStateChange(id, routine, automated, renderable, vel, pos);
                }
                
                if (routine.state === 'returning') {
                    this.handleReturnMovement(id, routine, pos, vel);
                }
            } else {
                 // Entity is off-screen. Run simplified "abstract" simulation.
                 // We don't need velocity, automation, or renderable components here.
                 
                 // If the timer runs out, transition their state abstractly.
                 if (routine.timer <= 0) {
                    switch (routine.state) {
                        case 'inBuilding':
                            // They want to leave. Set state and timer, but keep them invisible and non-moving.
                            // The full logic will run when they enter the camera view.
                            routine.state = 'wandering';
                            routine.timer = 15 + Math.random() * 20; // Wander for 15-35 seconds
                            // position is already at home building
                            break;
                        case 'wandering':
                            // They should start returning home. We can calculate an estimated travel time.
                            const homePos = this.entityManager.getComponent(routine.homeBuildingId, Position);
                            if (homePos) {
                                // Assume they start returning from their wander radius.
                                const dist = routine.wanderRadius;
                                const speed = routine.speed;
                                routine.state = 'returning';
                                // Estimate time to return + some buffer
                                routine.timer = (dist / speed) + 5;
                            } else {
                                // Failsafe, just go inside.
                                this.goInsideBuilding(id, routine, null, null, null, true);
                            }
                            break;
                        case 'returning':
                            // Their "return" timer is up. They are now home.
                             this.goInsideBuilding(id, routine, null, null, null, true);
                            break;
                    }
                 }
            }
        }
    }
    
    // Extracted logic to be used by the "in-view" simulation path.
    triggerStateChange(id, routine, automated, renderable, vel, pos) {
        switch (routine.state) {
            case 'inBuilding':
                this.startWandering(id, routine, automated, renderable, pos);
                break;
            case 'wandering':
                this.startReturning(routine, automated);
                break;
            case 'returning':
                // Failsafe timer ran out, force them inside
                this.goInsideBuilding(id, routine, automated, renderable, vel);
                break;
        }
    }

    startWandering(id, routine, automated, renderable, position) {
        // Transition resident to wandering: place it just outside the building and give an initial push outward
        routine.state = 'wandering';
        routine.timer = 15 + Math.random() * 20;
        automated.logic = 'wander';
        renderable.visible = true;

        const homeId = routine.homeBuildingId;
        const buildingPos = this.entityManager.getComponent(homeId, Position);
        const buildingCol = this.entityManager.getComponent(homeId, Collidable);
        if (buildingPos && buildingCol) {
            // pick a random exit angle
            const angle = Math.random() * Math.PI * 2;
            const spawnRadius = Math.max(buildingCol.width, buildingCol.height) / 2
                              + renderable.width / 2 + 2;
            position.x = buildingPos.x + Math.cos(angle) * spawnRadius;
            position.y = buildingPos.y + Math.sin(angle) * spawnRadius;

            // kick off with initial velocity in that direction
            const velocity = this.entityManager.getComponent(id, Velocity);
            if (velocity) {
                velocity.vx = Math.cos(angle) * routine.speed;
                velocity.vy = Math.sin(angle) * routine.speed;
            }
        } else if (buildingPos) {
            // fallback if no collidable data
            position.x = buildingPos.x;
            position.y = buildingPos.y;
        }
    }
    
    startReturning(routine, automated) {
        routine.state = 'returning';
        automated.logic = 'returnHome';
        routine.timer = 60; // Failsafe: if they don't reach home in 60s, they teleport inside
    }
    
    goInsideBuilding(id, routine, automated, renderable, velocity, isAbstract = false) {
        routine.state = 'inBuilding';
        routine.timer = 5 + Math.random() * 15; // Stay inside for 5-20 seconds
        
        // Only modify components if not running an abstract (off-screen) update.
        if (!isAbstract) {
            automated.logic = 'idle';
            velocity.vx = 0;
            velocity.vy = 0;
            renderable.visible = false;
        } else {
            // Ensure visibility is off for abstract entities that go inside.
            const r = this.entityManager.getComponent(id, Renderable);
            if (r) r.visible = false;
        }
    }
    
    handleReturnMovement(id, routine, position, velocity) {
        const homePos = this.entityManager.getComponent(routine.homeBuildingId, Position);
        if (!homePos) {
            this.goInsideBuilding(id, routine, this.entityManager.getComponent(id, Automated), this.entityManager.getComponent(id, Renderable), velocity);
            return;
        }
        
        const dx = homePos.x - position.x;
        const dy = homePos.y - position.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 10) { // Increased radius; this is now a fallback.
            // Arrived at building
            this.goInsideBuilding(id, routine, this.entityManager.getComponent(id, Automated), this.entityManager.getComponent(id, Renderable), velocity);
        } else {
            // Move towards building
            velocity.vx = (dx / distance) * routine.speed;
            velocity.vy = (dy / distance) * routine.speed;
        }
    }
}