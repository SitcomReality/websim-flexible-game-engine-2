// Dialogue component. Holds a script for an entity to say.
export default class Dialogue {
    constructor() {
        // Example script: [{ speaker: 'NPC Name', text: 'Hello!' }, { speaker: 'Player', text: 'Hi.' }]
        this.script = [];
        this.interactionRadius = 50; // Distance in pixels to trigger interaction prompt
    }
}