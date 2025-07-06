// Text component. Defines renderable text properties.
export default class Text {
    constructor(text = '', font = '16px Arial', color = 'white', offset = { x: 0, y: 0 }) {
        this.text = text;
        this.font = font;
        this.color = color;
        this.offset = offset; // {x, y} offset from the entity's position
    }
}