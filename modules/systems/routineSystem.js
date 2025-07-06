import Routine from '/components/routine.js';
import Position from '/components/position.js';
import Velocity from '/components/velocity.js';
import Automated from '/components/automated.js';
import Renderable from '/components/renderable.js';

export default class RoutineSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.entityManager) return;
        
        const entities = this.entityManager.getEntitiesWithComponents(Routine, Position, Velocity, Automated, Renderable);
        const deltaTimeSeconds = delta / 1000;

        for (const id of entities) {
            const routine = this.entityManager.getComponent(id, Routine);
            const pos = this.entityManager.getComponent(id, Position);
            const vel = this.entityManager.getComponent(id, Velocity);
            const automated = this.entityManager.getComponent(id, Automated);
            const renderable = this.entityManager.getComponent(id, Renderable);

            routine.timer -= deltaTimeSeconds;

            if (routine.timer <= 0) {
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
            
            if (routine.state === 'returning') {
                this.handleReturnMovement(id, routine, pos, vel);
            }
        }
    }

    startWandering(id, routine, automated, renderable, position) {
        routine.state = 'wandering';
        routine.timer = 15 + Math.random() * 20; // Wander for 15-35 seconds
        automated.logic = 'wander'; // Use existing wander logic
        renderable.visible = true;

        const homeBuildingPos = this.entityManager.getComponent(routine.homeBuildingId, Position);
        if(homeBuildingPos) {
            position.x = homeBuildingPos.x;
            position.y = homeBuildingPos.y;
        }
    }
    
    startReturning(routine, automated) {
        routine.state = 'returning';
        automated.logic = 'returnHome';
        routine.timer = 60; // Failsafe: if they don't reach home in 60s, they teleport inside
    }
    
    goInsideBuilding(id, routine, automated, renderable, velocity) {
        routine.state = 'inBuilding';
        routine.timer = 5 + Math.random() * 15; // Stay inside for 5-20 seconds
        automated.logic = 'idle';
        velocity.vx = 0;
        velocity.vy = 0;
        renderable.visible = false;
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

        if (distance < 5) {
            // Arrived at building
            this.goInsideBuilding(id, routine, this.entityManager.getComponent(id, Automated), this.entityManager.getComponent(id, Renderable), velocity);
        } else {
            // Move towards building
            velocity.vx = (dx / distance) * routine.speed;
            velocity.vy = (dy / distance) * routine.speed;
        }
    }
}