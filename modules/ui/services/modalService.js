import { createModalElement } from '/ui/components/modal.js';

export default class ModalService {
    constructor(container) {
        this.container = container;
        this.currentModal = null;
    }

    show(title, content, modalClass = '') {
        if (this.currentModal) {
            this.hide();
        }

        const modalElement = createModalElement(
            title, 
            content, 
            () => this.hide(),
            modalClass  // Pass additional class
        );
        this.container.appendChild(modalElement);
        this.container.style.display = 'flex';
        this.currentModal = modalElement;
    }

    hide() {
        if (this.currentModal) {
            this.container.innerHTML = '';
            this.container.style.display = 'none';
            this.currentModal = null;
        }
    }

    isOpen() {
        return !!this.currentModal;
    }
}