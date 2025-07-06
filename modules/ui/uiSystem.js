import ModalService from '/ui/services/modalService.js';
import NotificationService from '/ui/services/notificationService.js';
import DialogueService from '/ui/services/dialogueService.js';
import SettingsService from '/ui/services/settingsService.js';
import { createSettingsMenuHTML } from '/ui/components/settingsMenu.js';

export default class UISystem {
    init(context) {
        this.engine = context.engine;
        
        // Initialize UI services and attach them to this system
        // for easy access from other parts of the engine.
        this.modalService = new ModalService(
            document.getElementById('modal-container')
        );
        this.notificationService = new NotificationService(
            document.getElementById('notification-container')
        );
        this.dialogueService = new DialogueService(
            document.getElementById('dialogue-container'),
            this.engine.eventBus,
            this.engine.systems.input
        );
        this.settingsService = new SettingsService(this.engine.eventBus);
    }

    showSettingsMenu() {
        if (this.modalService.isOpen() && document.querySelector('.settings-modal')) {
            this.modalService.hide();
            return;
        }

        const settingsDef = this.settingsService.getSettingsDefinition();
        const content = createSettingsMenuHTML(settingsDef, this.settingsService);
        
        this.modalService.show('Settings', content, 'settings-modal');
    }

    update(delta) {
        // The UI system's update loop can be used for animations or
        // other time-based UI logic in the future.
        // For now, our UI is primarily event-driven.
    }
}