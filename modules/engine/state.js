export default class StateManager {
    constructor() {
        this.state = new Map();
    }
    
    init(context) {
        this.eventBus = context.eventBus;
    }
    
    set(key, value) {
        this.state.set(key, value);
        // Emit state change events
        this.eventBus.emit(`state:${key}:changed`, { key, value });
    }
    
    get(key) {
        return this.state.get(key);
    }
    
    update(delta) {
        // State update logic when called each frame
    }
}