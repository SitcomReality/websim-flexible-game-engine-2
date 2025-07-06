export default class DialogueService {
    constructor(container, eventBus, input) {
        this.container = container;
        this.eventBus = eventBus;
        this.input = input;

        this.script = null;
        this.currentIndex = -1;
        this.active = false;

        this.dialogueBox = null;
        this.speakerEl = null;
        this.textEl = null;

        this._boundHandleInput = this.handleInput.bind(this);
    }

    isActive() {
        return this.active;
    }

    startDialogue(script) {
        if (this.active || !script || script.length === 0) return;
        
        this.script = script;
        this.currentIndex = 0;
        this.active = true;
        
        this.createDialogueBox();
        this.updateDialogue();
        
        // Listen for next input
        window.addEventListener('keydown', this._boundHandleInput);
        this.eventBus.emit('dialogue:started');
    }

    endDialogue() {
        if (!this.active) return;

        this.active = false;
        this.container.innerHTML = '';
        this.dialogueBox = null;
        
        window.removeEventListener('keydown', this._boundHandleInput);
        this.eventBus.emit('dialogue:ended');
    }

    nextLine() {
        if (!this.active) return;

        this.currentIndex++;
        if (this.currentIndex >= this.script.length) {
            this.endDialogue();
        } else {
            this.updateDialogue();
        }
    }

    updateDialogue() {
        const currentLine = this.script[this.currentIndex];
        this.speakerEl.textContent = currentLine.speaker;
        this.textEl.textContent = currentLine.text;
    }
    
    handleInput(e) {
        if (e.key.toLowerCase() === 'e' || e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.nextLine();
        }
    }

    createDialogueBox() {
        this.container.innerHTML = `
            <div class="dialogue-box">
                <div class="dialogue-speaker"></div>
                <div class="dialogue-text"></div>
                <div class="dialogue-prompt">Press [E] to continue...</div>
            </div>
        `;
        this.dialogueBox = this.container.querySelector('.dialogue-box');
        this.speakerEl = this.dialogueBox.querySelector('.dialogue-speaker');
        this.textEl = this.dialogueBox.querySelector('.dialogue-text');
        
        // Add a click listener to the box itself to advance dialogue
        this.dialogueBox.addEventListener('click', () => this.nextLine());
    }
}