export default class EventBus {
    constructor() {
        this.listeners = {};
    }

    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    off(event, callback) {
        if (this.listeners[event]) {
            const index = this.listeners[event].indexOf(callback);
            if (index !== -1) {
                this.listeners[event].splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.listeners[event]) {
            // Make a shallow copy of the callbacks to avoid issues if they are removed during invocation.
            const callbacks = [...this.listeners[event]];
            for (const callback of callbacks) {
                callback(data);
            }
        }
    }
}