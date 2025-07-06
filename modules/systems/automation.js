import Automated from '/components/automated.js';
import Velocity from '/components/velocity.js';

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

            if (automated.logic === 'wander') {
                this.wander(automated, vel);
            }
        }
    }

    wander(automated, vel) {
        // Add a small chance to change direction each frame
        if (Math.random() < 0.02) {
            const angle = Math.random() * 2 * Math.PI;
            const speed = 50 + Math.random() * 50; // Random speed between 50 and 100
            vel.vx = Math.cos(angle) * speed;
            vel.vy = Math.sin(angle) * speed;
        }
    }
}