import Position from '/components/position.js';
import Velocity from '/components/velocity.js';

export default class MovementSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.entityManager) return;
        
        const entities = this.entityManager.getEntitiesWithComponents(Position, Velocity);
        const deltaTimeSeconds = delta / 1000; // Convert delta from ms to seconds

        for (const id of entities) {
            const pos = this.entityManager.getComponent(id, Position);
            const vel = this.entityManager.getComponent(id, Velocity);

            pos.x += vel.vx * deltaTimeSeconds;
            pos.y += vel.vy * deltaTimeSeconds;
        }
    }
}

