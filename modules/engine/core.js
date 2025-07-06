import EventBus from '/engine/eventBus.js';

export class GameEngine {
    constructor() {
        this.isRunning = false;
        this.timeScales = [0.25, 0.5, 1, 2, 4];
        this.currentTimeScales = 2; // Initial game speed set to 2x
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
            requestAnimationFrame(this.tick.bind(this));
        }
        this.eventBus.emit('engine:pauseToggled', { isRunning: this.isRunning });
    }

    changeTimeScale(direction) {
        const index = this.timeScales.indexOf(this.currentTimeScale);
        let newIndex = Math.max(0, Math.min(this.timeScales.length-1, index + direction));
        this.currentTimeScale = this.timeScales[newIndex];
        console.log(`Game Speed: x${this.currentTimeScale}`);
    }

    tick(currentTime) {
        if (!this.isRunning) return;
        
        const delta = (currentTime - this.lastTime) * this.currentTimeScale;
        this.lastTime = currentTime;

        // Update engine stats
        this.totalEngineTime += delta;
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
        this.eventBus.emit('tick:start', { timestamp: currentTime, delta });
        
        Object.values(this.systems).forEach(sys => {
            if (sys.update) sys.update(delta, this);
        });
        
        // After processing systems, emit tick complete event
        this.eventBus.emit('tick:complete', { timestamp: currentTime });
        
        requestAnimationFrame(this.tick.bind(this));
    }
}