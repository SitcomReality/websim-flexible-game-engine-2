// Stores a list of items for an entity.
export default class Inventory {
    constructor(capacity = 10) {
        this.capacity = capacity;
        this.items = []; // Array of item objects
    }
}

