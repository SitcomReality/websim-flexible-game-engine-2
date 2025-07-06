// Defines the collision properties for an entity.
export default class Collidable {
    constructor(width = 0, height = 0) {
        this.width = width;
        this.height = height;
        this.isColliding = false; // A flag to see if currently colliding
    }
}