import Notification from '/ui/components/notification.js';

export default class NotificationStack {
    constructor(container) {
        this.container = container;
        this.activeNotifications = new Map(); // Map<message, Notification>
    }

    add(message, duration) {
        // If a notification with the same message already exists, stack it.
        if (this.activeNotifications.has(message)) {
            const existingNotification = this.activeNotifications.get(message);
            existingNotification.stack();
        } else {
            // Otherwise, create and show a new one.
            const notification = new Notification(
                message, 
                duration, 
                () => this.onNotificationRemoved(message)
            );
            this.activeNotifications.set(message, notification);
            notification.show(this.container);
        }
    }

    onNotificationRemoved(message) {
        this.activeNotifications.delete(message);
    }
}