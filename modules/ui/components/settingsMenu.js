function createRangeControl(key, definition, service) {
    const { label, min, max, step, value } = definition;
    const item = document.createElement('div');
    item.className = 'setting-item';

    const id = `setting-${key}`;
    item.innerHTML = `
        <label for="${id}" class="setting-label">
            <span>${label}</span>
            <span class="setting-value">${Math.round(value * 100)}%</span>
        </label>
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">
    `;

    const input = item.querySelector('input[type="range"]');
    const valueLabel = item.querySelector('.setting-value');

    input.addEventListener('input', (e) => {
        const newValue = parseFloat(e.target.value);
        service.set(key, newValue);
        valueLabel.textContent = `${Math.round(newValue * 100)}%`;
    });
    
    // Add a click sound to the control
    input.addEventListener('mousedown', () => {
       service.eventBus.emit('ui:click'); 
    });

    return item;
}

function createToggleControl(key, definition, service) {
    // This is a placeholder for a toggle switch. For now, a simple checkbox.
    const { label, value } = definition;
    const item = document.createElement('div');
    item.className = 'setting-item';

    const id = `setting-${key}`;
    item.innerHTML = `
        <label for="${id}" class="setting-label" style="flex-direction: row; justify-content: start; gap: 10px; cursor: pointer;">
            <input type="checkbox" id="${id}" ${value ? 'checked' : ''}>
            <span>${label}</span>
        </label>
    `;

    const input = item.querySelector('input[type="checkbox"]');
    input.addEventListener('change', (e) => {
        service.set(key, e.target.checked);
        service.eventBus.emit('ui:click');
    });

    return item;
}


export function createSettingsMenuHTML(settingsDefinition, service) {
    const container = document.createElement('div');
    container.className = 'settings-list';

    // Pre-load the click sound
    // if (service.engine.systems.audio) { // Temporarily commented out to avoid 404 errors
    //     service.engine.systems.audio.loadSound('uiClick', '/asset_click.mp3');
    // }

    // This event listener should only be set up once.
    // A better approach would be to have a central UI sound handler,
    // but for now we'll ensure it's idempotent.
    if (!service.eventBus.listeners['ui:click']) {
        service.eventBus.on('ui:click', () => {
            if (service.engine.systems.audio) {
                service.engine.systems.audio.playSound('uiClick');
            }
        });
    }

    for (const key in settingsDefinition) {
        const definition = settingsDefinition[key];
        let control = null;
        switch (definition.type) {
            case 'range':
                control = createRangeControl(key, definition, service);
                break;
            case 'toggle':
                control = createToggleControl(key, definition, service);
                break;
            // Add other control types here (e.g., 'select', 'text')
            default:
                console.warn(`Unknown setting type: ${definition.type}`);
        }
        if (control) {
            container.appendChild(control);
        }
    }

    return container.outerHTML;
}