import Automated from '/components/automated.js';
import Velocity from '/components/velocity.js';
import Routine from '/components/routine.js';
import PlayerControllable from '/components/playerControllable.js';

export default class AutomationSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.entityManager) return;
        
        const entities = this.entityManager.getEntitiesWithComponents(Automated, Velocity);
        
        for (const id of entities) {
            const automated = this.entityManager.getComponent(id, Automated);
            const vel = this.entityManager.getComponent(id, Velocity);
            const routine = this.entityManager.getComponent(id, Routine);

            // Do not run wander logic if entity is being controlled by the player
            if (this.entityManager.getComponent(id, PlayerControllable)) {
                continue;
            }

            if (automated.logic === 'wander') {
                this.wander(automated, vel, routine ? routine.speed : 75);
            }
        }
    }

    wander(automated, vel, speed) {
        // Add a small chance to change direction each frame
        if (Math.random() < 0.02) {
            const angle = Math.random() * 2 * Math.PI;
            vel.vx = Math.cos(angle) * speed;
            vel.vy = Math.sin(angle) * speed;
        }
    }
}