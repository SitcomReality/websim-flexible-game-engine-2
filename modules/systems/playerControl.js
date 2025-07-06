import PlayerControllable from '/components/playerControllable.js';
import Velocity from '/components/velocity.js';

export default class PlayerControlSystem {
    init(context) {
        this.engine = context.engine;
        this.input = this.engine.systems.input;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.entityManager || !this.input) return;
        
        const entities = this.entityManager.getEntitiesWithComponents(PlayerControllable, Velocity);
        
        for (const id of entities) {
            const vel = this.entityManager.getComponent(id, Velocity);
            const control = this.entityManager.getComponent(id, PlayerControllable);
            
            let targetVx = 0;
            let targetVy = 0;

            if (this.input.isPressed('ArrowUp')) targetVy -= control.speed;
            if (this.input.isPressed('ArrowDown')) targetVy += control.speed;
            if (this.input.isPressed('ArrowLeft')) targetVx -= control.speed;
            if (this.input.isPressed('ArrowRight')) targetVx += control.speed;
            
            vel.vx = targetVx;
            vel.vy = targetVy;
        }
    }
}

