export default class SettingsService {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.storageKey = 'engine_settings';
        this.settings = {
            'audio.masterVolume': {
                label: 'Master Volume',
                type: 'range',
                min: 0,
                max: 1,
                step: 0.01,
                value: 0.8,
            },
            'simulation.populationFactor': {
                label: 'Population Density',
                type: 'range',
                min: 0,
                max: 2,
                step: 0.05,
                value: 0.25
            },
            // Example of another setting type
            'graphics.showFps': {
                label: 'Show FPS Counter',
                type: 'toggle',
                value: true
            }
        };

        this.loadSettings();
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem(this.storageKey);
            if (savedSettings) {
                const parsed = JSON.parse(savedSettings);
                // Merge saved settings into the defaults, ensuring we don't crash if new settings are added.
                for (const key in this.settings) {
                    if (parsed.hasOwnProperty(key) && typeof parsed[key] !== 'undefined') {
                        this.settings[key].value = parsed[key];
                    }
                }
            }
        } catch (error) {
            console.error("Failed to load settings from localStorage", error);
        }
    }

    saveSettings() {
        try {
            // Store only the key-value pairs, not the full definition.
            const valuesToSave = {};
            for (const key in this.settings) {
                valuesToSave[key] = this.settings[key].value;
            }
            localStorage.setItem(this.storageKey, JSON.stringify(valuesToSave));
        } catch (error) {
            console.error("Failed to save settings to localStorage", error);
        }
    }

    get(key) {
        return this.settings[key] ? this.settings[key].value : undefined;
    }

    set(key, value) {
        if (this.settings[key]) {
            const setting = this.settings[key];
            let parsedValue = value;

            // Coerce value to the correct type
            if (setting.type === 'range') {
                parsedValue = parseFloat(value);
            } else if (setting.type === 'toggle') {
                parsedValue = !!value;
            }
            
            setting.value = parsedValue;
            this.eventBus.emit('setting:changed', { key, value: parsedValue });
            this.saveSettings();
        }
    }

    getSettingsDefinition() {
        // Return a deep copy to prevent direct mutation
        return JSON.parse(JSON.stringify(this.settings));
    }
}