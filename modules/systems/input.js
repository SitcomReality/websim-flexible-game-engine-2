export default class InputHandler {
    constructor() {
        this.keys = new Set();
        this.initEvents();
    }
    
    init(context) {
        this.eventBus = context.eventBus;
    }
    
    initEvents() {
        window.addEventListener('keydown', (e) => {
            // Prevent default browser action for keys used in the game
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
            const lowerKey = e.key.toLowerCase();
            if (!this.keys.has(lowerKey)) {
                 this.eventBus.emit(`input:keydown:${lowerKey}`, { key: e.key });
            }
            this.keys.add(lowerKey);
        });
        window.addEventListener('keyup', (e) => {
            const lowerKey = e.key.toLowerCase();
            this.keys.delete(lowerKey);
            this.eventBus.emit(`input:keyup:${lowerKey}`, { key: e.key });
        });
    }
    
    isPressed(key) {
        return this.keys.has(key.toLowerCase());
    }
    
    update() {
        // The core input handling is now event-driven.
        // This update loop can be used for polling-based checks if needed in the future.
    }
}