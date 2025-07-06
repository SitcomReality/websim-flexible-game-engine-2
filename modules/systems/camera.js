export default class CameraSystem {
    constructor(x = 0, y = 0, zoom = 1) {
        this.x = x;
        this.y = y;
        this.zoom = zoom;
        this.panSpeed = 300; // pixels per second at zoom 1
        this.zoomSpeed = 0.1;

        // For smooth follow
        this.target = null; // entityId to follow
        this.lerpFactor = 0.05; // how quickly to follow
    }

    init(context) {
        this.engine = context.engine;
        this.input = this.engine.systems.input;
        this.canvas = this.engine.systems.render.ctx.canvas;
        this.entityManager = this.engine.systems.entityManager;
    }

    update(delta) {
        if (!this.input) return;

        // Panning with WASD keys, independent of any player character
        const panSpeedForFrame = (this.panSpeed / this.zoom) * (delta / 1000);

        if (this.input.isPressed('w') || this.input.isPressed('arrowup')) {
            this.y -= panSpeedForFrame;
        }
        if (this.input.isPressed('s') || this.input.isPressed('arrowdown')) {
            this.y += panSpeedForFrame;
        }
        if (this.input.isPressed('a') || this.input.isPressed('arrowleft')) {
            this.x -= panSpeedForFrame;
        }
        if (this.input.isPressed('d') || this.input.isPressed('arrowright')) {
            this.x += panSpeedForFrame;
        }
    }

    applyTransform(ctx) {
        ctx.save();
        ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.x, -this.y);
    }

    restoreTransform(ctx) {
        ctx.restore();
    }
}