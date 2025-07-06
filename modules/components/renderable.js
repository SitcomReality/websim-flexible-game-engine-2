// Renderable component. Defines visual properties.
export default class Renderable {
    constructor(color = 'red', size = 10, sprite = null, width = null, height = null) {
        this.color = color;
        this.size = size; // Used for circles and as a fallback
        this.sprite = sprite; // Key for the asset in AssetManager
        this.width = width || size * 2;   // Width for sprite drawing
        this.height = height || size * 2;  // Height for sprite drawing
        this.visible = true; // New property to toggle rendering
    }
}