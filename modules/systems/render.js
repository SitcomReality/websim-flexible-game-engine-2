import Position from '/components/position.js';
import Renderable from '/components/renderable.js';
import Text from '/components/text.js';
import Building from '/components/building.js';

export default class RenderEngine {
    runWhenPaused = true; // This system should run even when the game is paused to keep the screen updated.
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        // Get references to HTML elements for stats display - these are now hidden
        this.statsOverlay = document.getElementById('statsOverlay');
        this.engineTimeSpan = document.getElementById('engineTime');
        this.fpsSpan = document.getElementById('fpsCounter');
        this.gameSpeedSpan = document.getElementById('gameSpeed');
        this.pauseStatusSpan = document.getElementById('pauseStatus');
    }
    
    init(context) {
        this.engine = context.engine;
        this.eventBus = context.eventBus;
        this.entityManager = this.engine.systems.entityManager;
        this.assetManager = this.engine.systems.assetManager;
        this.camera = this.engine.systems.camera; // Get a reference to the camera

        // Subscribe to engine events
        this.eventBus.on('engine:pause', this.handlePause.bind(this));
        this.eventBus.on('engine:timeScale', this.handleTimeScale.bind(this));
    }
    
    // New method to handle canvas resizing
    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    handlePause(payload) {
        // Reactive rendering updates when pause state changes
    }
    
    handleTimeScale(payload) {
        // Reactive rendering updates when time scale changes
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
    
    drawEntities() {
        if (!this.entityManager || !this.camera) return;

        const viewBounds = this.camera.getViewBounds();
        if (!viewBounds) return; // Camera or canvas not ready

        const entitiesToRender = this.entityManager.getEntitiesWithComponents(Position, Renderable);

        for (const id of entitiesToRender) {
            const pos = this.entityManager.getComponent(id, Position);
            const render = this.entityManager.getComponent(id, Renderable);

            if (!render.visible) continue; // Skip rendering if not visible

            // --- Frustum Culling ---
            // Add a small buffer to prevent popping at the edges
            const buffer = Math.max(render.width, render.height); 
            if (pos.x + buffer < viewBounds.x ||
                pos.x - buffer > viewBounds.x + viewBounds.width ||
                pos.y + buffer < viewBounds.y ||
                pos.y - buffer > viewBounds.y + viewBounds.height) {
                continue; // Skip entity if it's outside the view
            }

            const text = this.entityManager.getComponent(id, Text);
            const building = this.entityManager.getComponent(id, Building); // Get building data

            if (render.sprite && this.assetManager) {
                const img = this.assetManager.get(render.sprite);
                if (img) {
                    // Draw sprite centered on the position
                    this.ctx.drawImage(img, pos.x - render.width / 2, pos.y - render.height / 2, render.width, render.height);
                } else {
                    // Fallback if sprite is defined but not loaded/found
                    this.drawCircle(pos, 'magenta', 5); // Use a noticeable color for missing sprites
                }
            } else if (building) {
                // Special drawing logic for buildings
                this.drawBuilding(pos, render, building);
            } else {
                // Original circle drawing logic
                this.drawCircle(pos, render.color, render.size);
            }
            
            // Draw text if the entity has a Text component
            if (text) {
                this.drawText(pos, text);
            }
        }
    }

    drawCircle(pos, color, size) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawBuilding(pos, render, building) {
        // Step 5: Draw buildings with height-based shading for a pseudo-3D effect.
        const x = pos.x - render.width / 2;
        const y = pos.y - render.height / 2;
        const shadowOffset = building.totalHeight * 0.2; // Shadow length based on height
        const topFaceOffset = building.totalHeight * 0.1;  // '3D' top face perspective offset

        // 1. Draw the shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(x - shadowOffset, y + shadowOffset);
        this.ctx.lineTo(x - shadowOffset + render.width, y + shadowOffset + render.height);
        this.ctx.lineTo(x + render.width, y + render.height);
        this.ctx.closePath();
        this.ctx.fill();

        // 2. Draw the main building body (side faces)
        this.ctx.fillStyle = render.color;
        this.ctx.fillRect(x, y, render.width, render.height);

        // 3. Draw the top face with a highlight
        // A simple way to get a highlight is to lighten the base color.
        this.ctx.fillStyle = '#aabbaa';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(x - topFaceOffset, y - topFaceOffset);
        this.ctx.lineTo(x - topFaceOffset + render.width, y - topFaceOffset);
        this.ctx.lineTo(x + render.width, y);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawText(pos, textComponent) {
        this.ctx.font = textComponent.font;
        this.ctx.fillStyle = textComponent.color;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        const x = pos.x + textComponent.offset.x;
        const y = pos.y + textComponent.offset.y;

        this.ctx.fillText(textComponent.text, x, y);
    }

    // Accept the engine instance to get its current state and statistics
    update(delta, engine) {
        this.clear();
        
        // Apply camera transformations before drawing anything
        if (this.camera) {
            this.camera.applyTransform(this.ctx);
        }

        this.drawEntities();

        // Restore the context to its original state after drawing the world
        if (this.camera) {
            this.camera.restoreTransform(this.ctx);
        }

        // The stats overlay is hidden, but we'll keep the logic commented out for potential future debug use.
        // if (this.statsOverlay && engine) {
        //     this.engineTimeSpan.textContent = `Engine Time: ${engine.totalEngineTime.toFixed(2)} ms`;
        //     this.fpsSpan.textContent = `FPS: ${engine.fps}`;
        //     this.gameSpeedSpan.textContent = `Game Speed: x${engine.currentTimeScale}`;
        //     this.pauseStatusSpan.textContent = `Status: ${engine.isRunning ? 'Running' : 'Paused'}`;
        // }
    }
}