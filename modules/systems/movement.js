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

            // Optional: Add screen bounds checks
            const canvas = this.engine.systems.render.ctx.canvas;
            if (pos.x < 0) { pos.x = 0; vel.vx *= -1; }
            if (pos.x > canvas.width) { pos.x = canvas.width; vel.vx *= -1; }
            if (pos.y < 0) { pos.y = 0; vel.vy *= -1; }
            if (pos.y > canvas.height) { pos.y = canvas.height; vel.vy *= -1; }
        }
    }
}