export function createModalElement(title, content, onClose, modalClass = '') {
    const modalDiv = document.createElement('div');
    modalDiv.className = `modal-content ${modalClass}`;

    modalDiv.innerHTML = `
        <div class="modal-header">
            <h2>${title}</h2>
            <button class="modal-close-btn">&times;</button>
        </div>
        <div class="modal-body">
            ${content}
        </div>
    `;

    const closeButton = modalDiv.querySelector('.modal-close-btn');
    closeButton.addEventListener('click', onClose);

    return modalDiv;
}