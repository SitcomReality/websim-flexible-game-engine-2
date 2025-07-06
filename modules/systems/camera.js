export default class CameraSystem {
    runWhenPaused = true; // Allows camera panning even when the simulation is paused.
    constructor(x = 0, y = 0, zoom = 1) {
        this.x = x;
        this.y = y;
        this.zoom = zoom;
        this.panSpeed = 300; // pixels per second at zoom 1
        this.zoomSpeed = 0.1;

        // For smooth follow
        this.target = null; // entityId to follow
        this.lerpFactor = 0.05; // how quickly to follow
        this.canvas = null; // To be initialized lazily
    }

    init(context) {
        this.engine = context.engine;
        this.input = this.engine.systems.input;
        this.entityManager = this.engine.systems.entityManager;
        // Lazy-initialize canvas
        if (this.engine.systems.render) {
            this.canvas = this.engine.systems.render.ctx.canvas;
        }
    }

    update(delta, engine, realDelta) {
        // Lazy-initialize canvas if it wasn't ready during init
        if (!this.canvas && this.engine.systems.render) {
            this.canvas = this.engine.systems.render.ctx.canvas;
        }

        if (!this.input || !this.canvas) return;

        // Panning with WASD keys, independent of any player character
        // Use realDelta so camera can move even when the game is paused (delta = 0)
        const panSpeedForFrame = (this.panSpeed / this.zoom) * (realDelta / 1000);

        let isPanning = false;
        if (this.input.isPressed('w') || this.input.isPressed('arrowup')) {
            this.y -= panSpeedForFrame;
            isPanning = true;
        }
        if (this.input.isPressed('s') || this.input.isPressed('arrowdown')) {
            this.y += panSpeedForFrame;
            isPanning = true;
        }
        if (this.input.isPressed('a') || this.input.isPressed('arrowleft')) {
            this.x -= panSpeedForFrame;
            isPanning = true;
        }
        if (this.input.isPressed('d') || this.input.isPressed('arrowright')) {
            this.x += panSpeedForFrame;
            isPanning = true;
        }

        // If user is panning, temporarily break the follow lock
        if (isPanning) {
            this.target = null;
            this.engine.eventBus.emit('control:changed', { mode: 'camera' });
        }
        
        // Follow target entity if one is set
        if (this.target !== null) {
            const targetPos = this.entityManager.getComponent(this.target, Position);
            if (targetPos) {
                // Smoothly interpolate camera position towards the target
                this.x += (targetPos.x - this.x) * this.lerpFactor;
                this.y += (targetPos.y - this.y) * this.lerpFactor;
            } else {
                // Target entity might have been destroyed, so stop following
                this.target = null;
                this.engine.eventBus.emit('control:changed', { mode: 'camera' });
            }
        }
    }

    setTarget(entityId) {
        this.target = entityId;
    }

    applyTransform(ctx) {
        if (!this.canvas) return; // Guard against being called before canvas is set

        ctx.save();
        ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.x, -this.y);
    }

    restoreTransform(ctx) {
        ctx.restore();
    }

    getViewBounds() {
        if (!this.canvas) return null;

        const viewWidth = this.canvas.width / this.zoom;
        const viewHeight = this.canvas.height / this.zoom;

        return {
            x: this.x - viewWidth / 2,
            y: this.y - viewHeight / 2,
            width: viewWidth,
            height: viewHeight
        };
    }

    screenToWorld(screenX, screenY) {
        if (!this.canvas) return null;

        const worldX = (screenX - this.canvas.width / 2) / this.zoom + this.x;
        const worldY = (screenY - this.canvas.height / 2) / this.zoom + this.y;

        return { x: worldX, y: worldY };
    }
}