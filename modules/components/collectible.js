// Marks an entity as collectible and defines what it gives.
export default class Collectible {
    constructor(type = 'resource', resource = 'scrap', amount = 1) {
        this.type = type; // 'resource' or 'item'
        this.resource = resource; // name of the resource
        this.amount = amount;
        // 'itemKey' would be used for items, e.g., this.itemKey = 'health_potion'
    }
}