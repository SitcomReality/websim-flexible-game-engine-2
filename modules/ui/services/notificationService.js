import NotificationStack from '/ui/components/notificationStack.js';

export default class NotificationService {
    constructor(container) {
        this.stack = new NotificationStack(container);
    }

    show(message, duration = 3000) {
        this.stack.add(message, duration);
    }
}

