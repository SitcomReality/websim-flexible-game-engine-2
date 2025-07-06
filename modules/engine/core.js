import EventBus from '/engine/eventBus.js';

export class GameEngine {
    constructor() {
        this.isRunning = false;
        this.timeScales = [0.25, 0.5, 1, 2, 4];
        this.currentTimeScale = 1; // Start at 1x speed
        this.lastTime = 0;
        this.systems = {};
        this.fixedTimeStep = 1000 / 60;

        // Stats tracking
        this.totalEngineTime = 0; // Total time the engine has been running (in ms)
        this.frameCount = 0; // Frames rendered in the current FPS measurement interval
        this.fps = 0; // Current frames per second
        this.fpsUpdateTime = 0; // Timestamp of the last FPS update

        // Input debounce states for engine controls
        this._lastPState = false;
        this._lastMinusState = false;
        this._lastPlusState = false;

        // Event system initialization
        this.eventBus = new EventBus();
    }

    registerSystem(name, system) {
        this.systems[name] = system;
        // Provide context to systems during initialization
        if (system.init) system.init({
            engine: this,
            eventBus: this.eventBus
        });
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        this.fpsUpdateTime = this.lastTime; // Initialize FPS update time
        requestAnimationFrame(this.tick.bind(this));
    }

    stop() {
        this.isRunning = false;
    }

    togglePause() {
        this.isRunning = !this.isRunning;
        if (this.isRunning) {
            // Reset lastTime to current to prevent large delta after unpausing
            this.lastTime = performance.now();
        }
        this.eventBus.emit('engine:pauseToggled', { isRunning: this.isRunning });
    }

    changeTimeScale(direction) {
        const index = this.timeScales.indexOf(this.currentTimeScale);
        let newIndex = Math.max(0, Math.min(this.timeScales.length-1, index + direction));
        this.currentTimeScale = this.timeScales[newIndex];
        this.eventBus.emit('engine:timeScaleChanged', { timeScale: this.currentTimeScale });
        console.log(`Game Speed: x${this.currentTimeScale}`);
    }

    tick(currentTime) {
        // The engine loop now always runs. `isRunning` determines if game time progresses.
        if (!this.lastTime) {
            this.lastTime = currentTime;
        }

        const realDelta = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // gameDelta is scaled and is 0 when paused.
        const gameDelta = this.isRunning ? realDelta * this.currentTimeScale : 0;
        
        // Update engine stats
        this.totalEngineTime += gameDelta;
        this.frameCount++;

        // Calculate FPS every second
        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
        }

        // Handle engine-level input commands
        const input = this.systems['input'];
        if (input) {
            // Pause/Unpause
            const currentPState = input.isPressed('p');
            if (currentPState && !this._lastPState) {
                this.togglePause();
            }
            this._lastPState = currentPState;

            // Decrease Time Scale
            const currentMinusState = input.isPressed('-');
            if (currentMinusState && !this._lastMinusState) {
                this.changeTimeScale(-1);
            }
            this._lastMinusState = currentMinusState;

            // Increase Time Scale (checks for both '=' and '+' keys)
            const currentPlusState = input.isPressed('=') || input.isPressed('+');
            if (currentPlusState && !this._lastPlusState) {
                this.changeTimeScale(1);
            }
            this._lastPlusState = currentPlusState;
        }

        // Before processing systems, emit tick start event
        this.eventBus.emit('tick:start', { timestamp: currentTime, delta: gameDelta });
        
        // Pass both gameDelta and realDelta to systems.
        Object.values(this.systems).forEach(sys => {
            if (sys.update) {
                // Only run the system's update if the engine is running,
                // or if the system is explicitly marked to run when paused.
                if (this.isRunning || sys.runWhenPaused) {
                    sys.update(gameDelta, this, realDelta);
                }
            }
        });
        
        // After processing systems, emit tick complete event
        this.eventBus.emit('tick:complete', { timestamp: currentTime });
        
        requestAnimationFrame(this.tick.bind(this));
    }
}