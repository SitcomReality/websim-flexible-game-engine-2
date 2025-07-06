export default class Notification {
    constructor(message, duration, onRemove) {
        this.message = message;
        this.duration = duration;
        this.onRemove = onRemove;
        this.count = 1;
        this.element = this.createElement();
        this.timer = null;
        this.isShown = false;
    }

    createElement() {
        const item = document.createElement('div');
        item.className = 'notification-item';

        const text = document.createElement('span');
        text.textContent = this.message;

        const stack = document.createElement('span');
        stack.className = 'notification-stack-count';
        stack.style.display = 'none'; // Hide by default

        item.appendChild(text);
        item.appendChild(stack);

        return item;
    }

    show(container) {
        container.appendChild(this.element);
        // Use a short timeout to allow the element to be in the DOM before adding the 'show' class for the transition.
        requestAnimationFrame(() => {
            setTimeout(() => {
                this.element.classList.add('show');
                this.isShown = true;
                this.startTimer();
            }, 10);
        });
    }

    stack() {
        this.count++;
        const stackEl = this.element.querySelector('.notification-stack-count');
        stackEl.textContent = `x${this.count}`;
        stackEl.style.display = 'flex';
        this.resetTimer();
    }

    startTimer() {
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => this.remove(), this.duration);
    }
    
    resetTimer() {
        this.startTimer();
    }

    remove() {
        if (this.timer) clearTimeout(this.timer);
        this.element.classList.remove('show');
        
        // Listen for the transition to end before removing the element from the DOM.
        this.element.addEventListener('transitionend', () => {
             if (this.element.parentElement) {
                this.element.parentElement.removeChild(this.element);
            }
            this.onRemove(this);
        }, { once: true });

        // Failsafe in case transitionend doesn't fire
        setTimeout(() => {
            if (this.element.parentElement) {
                this.element.parentElement.removeChild(this.element);
            }
            if (this.isShown) { // only call onRemove if it hasn't been called
                 this.onRemove(this);
            }
            this.isShown = false;
        }, 500); // Should match CSS transition duration
    }
}