export default class SaveLoadService {
    constructor() {
        this.localStorageKey = 'engine_saves';
        this.componentRegistry = new Map();
    }

    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
        this.modalService = this.engine.systems.ui.modalService;
        this.notificationService = this.engine.systems.ui.notificationService;
        this.audioService = this.engine.systems.audio;
        // Pre-load sounds this system will use
        // this.audioService.loadSound('saveSuccess', '/save-success.mp3'); // Temporarily commented out to avoid 404 errors
    }
    
    registerComponent(name, constructor) {
        this.componentRegistry.set(name, constructor);
    }

    // --- Core Logic ---

    serializeState() {
        const entitiesData = [];
        for (const entityId of this.entityManager.entities.keys()) {
            const components = this.entityManager.getAllComponentsForEntity(entityId);
            const serializedComponents = components.map(comp => ({
                type: comp.constructor.name,
                data: { ...comp } // Shallow copy of component properties
            }));
            entitiesData.push({ id: entityId, components: serializedComponents });
        }

        return {
            timestamp: new Date().toISOString(),
            engineState: {
                totalEngineTime: this.engine.totalEngineTime,
            },
            entities: entitiesData
        };
    }

    deserializeAndLoadState(saveData) {
        try {
            // Clear existing state
            this.entityManager.clearAll();

            // Load entities and components
            for (const entityData of saveData.entities) {
                const entityId = this.entityManager.createEntityWithId(entityData.id);
                for (const compData of entityData.components) {
                    const CompConstructor = this.componentRegistry.get(compData.type);
                    if (CompConstructor) {
                        // Create component instance from data
                        // This assumes component constructors can handle being passed their own data properties
                        const newComp = new CompConstructor();
                        Object.assign(newComp, compData.data);
                        this.entityManager.addComponent(entityId, newComp);
                    } else {
                        console.warn(`Component type "${compData.type}" not registered. Skipping.`);
                    }
                }
            }

            // Load engine state
            if (saveData.engineState) {
                this.engine.totalEngineTime = saveData.engineState.totalEngineTime || 0;
            }
            
            this.notificationService.show('Game state loaded successfully.');
            if(this.modalService.isOpen()) this.modalService.hide();

        } catch (error) {
            console.error('Failed to load game state:', error);
            this.notificationService.show('Error: Could not load game state.', 5000);
        }
    }

    // --- Local Storage Interaction ---

    getSaves() {
        const savesJson = localStorage.getItem(this.localStorageKey);
        return savesJson ? JSON.parse(savesJson) : {};
    }

    saveToLocalStorage(name) {
        if (!name.trim()) {
            this.notificationService.show('Save name cannot be empty.', 3000);
            return;
        }
        const state = this.serializeState();
        const saves = this.getSaves();
        saves[name] = state;
        try {
            localStorage.setItem(this.localStorageKey, JSON.stringify(saves));
            // this.audioService.playSound('saveSuccess'); // Temporarily commented out to avoid 404 errors
            this.notificationService.show(`Game saved as "${name}".`);
            this.refreshUI(); // Refresh the UI if it's open
        } catch (e) {
            console.error('Failed to save to localStorage:', e);
            this.notificationService.show('Error: Could not save game. Storage might be full.', 5000);
        }
    }
    
    loadFromLocalStorage(name) {
        const saves = this.getSaves();
        if (saves[name]) {
            this.deserializeAndLoadState(saves[name]);
        } else {
            this.notificationService.show(`Save "${name}" not found.`, 3000);
        }
    }
    
    deleteFromLocalStorage(name) {
        const saves = this.getSaves();
        if (saves[name]) {
            delete saves[name];
            localStorage.setItem(this.localStorageKey, JSON.stringify(saves));
            this.notificationService.show(`Save "${name}" deleted.`);
            this.refreshUI();
        }
    }
    
    // --- Import / Export ---
    
    exportSave(name) {
        const saves = this.getSaves();
        if (saves[name]) {
            const dataStr = JSON.stringify(saves[name], null, 2);
            const blob = new Blob([dataStr], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${name.replace(/ /g, '_')}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }
    
    importSave(file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const saveData = JSON.parse(event.target.result);
                // Basic validation
                if (saveData.timestamp && saveData.entities) {
                    let name = file.name.replace(/\.json$/, '');
                    this.saveToLocalStorage(name); // Save imported file
                    const saves = this.getSaves();
                    saves[name] = saveData;
                    localStorage.setItem(this.localStorageKey, JSON.stringify(saves));
                    this.notificationService.show(`Imported and saved as "${name}".`);
                    this.refreshUI();
                } else {
                    throw new Error("Invalid save file format.");
                }
            } catch (error) {
                this.notificationService.show(`Import failed: ${error.message}`, 5000);
            }
        };
        reader.readAsText(file);
    }
    
    // --- UI ---
    
    showSaveLoadUI() {
        if (this.modalService.isOpen()) {
            this.modalService.hide();
            return;
        }
        
        const content = this.createUIContent();
        this.modalService.show('Save / Load Game', content, 'save-load-modal');
        this.attachUIListeners();
    }

    refreshUI() {
        if (this.modalService.isOpen()) {
            const modalBody = document.querySelector('.save-load-modal .modal-body');
            if (modalBody) {
                modalBody.innerHTML = this.createUIContent();
                this.attachUIListeners();
            }
        }
    }
    
    getStorageUsage() {
        const allSaves = localStorage.getItem(this.localStorageKey);
        const totalBytes = allSaves ? new Blob([allSaves]).size : 0;
        
        const saves = this.getSaves();
        const individualSizes = Object.keys(saves).map(name => {
            const size = new Blob([JSON.stringify(saves[name])]).size;
            return { name, size: (size / 1024).toFixed(2) };
        });

        return {
            total: (totalBytes / 1024).toFixed(2), // in KB
            individual: individualSizes
        };
    }
    
    createUIContent() {
        const usage = this.getStorageUsage();
        const saves = this.getSaves();
        const saveNames = Object.keys(saves);
        
        const savesListHtml = saveNames.length > 0 ? saveNames.map(name => {
            const saveDate = new Date(saves[name].timestamp);
            const formattedDate = saveDate.toLocaleString();
            const sizeInfo = usage.individual.find(s => s.name === name);

            return `
                <div class="save-slot">
                    <div class="save-info">
                        <strong>${name}</strong>
                        <small>Saved: ${formattedDate} | Size: ${sizeInfo.size} KB</small>
                    </div>
                    <div class="save-actions">
                        <button class="btn-load" data-savename="${name}">Load</button>
                        <button class="btn-export" data-savename="${name}">Export</button>
                        <button class="btn-delete" data-savename="${name}">Delete</button>
                    </div>
                </div>
            `;
        }).join('') : '<p>No saved games found.</p>';

        return `
            <div class="save-load-controls">
                <input type="text" id="save-name-input" placeholder="Enter new save name..." />
                <button id="btn-create-save">Save Current State</button>
            </div>
            <div class="save-load-controls">
                <label for="import-file-input" class="btn-import-label">Import from File</label>
                <input type="file" id="import-file-input" accept=".json" style="display:none;" />
            </div>
            <hr>
            <div class="storage-info">
                Total storage used: ${usage.total} KB
            </div>
            <div id="saves-list">${savesListHtml}</div>
        `;
    }
    
    attachUIListeners() {
        document.getElementById('btn-create-save')?.addEventListener('click', () => {
            const input = document.getElementById('save-name-input');
            this.saveToLocalStorage(input.value);
            input.value = '';
        });
        
        document.getElementById('import-file-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(file) this.importSave(file);
        });

        document.querySelectorAll('.btn-load').forEach(btn => btn.addEventListener('click', (e) => this.loadFromLocalStorage(e.target.dataset.savename)));
        document.querySelectorAll('.btn-export').forEach(btn => btn.addEventListener('click', (e) => this.exportSave(e.target.dataset.savename)));
        document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', (e) => this.deleteFromLocalStorage(e.target.dataset.savename)));
    }
}