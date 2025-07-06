// Represents a building in the city, linked to a Websim project.
export default class Building {
    constructor(projectId, title, siteId, likes = 0, commentsCount = 0) {
        this.projectId = projectId;
        this.title = title;
        this.siteId = siteId;
        this.likes = likes;
        this.commentsCount = commentsCount; // Represents 'population'

        // Grid position for layout
        this.gridX = 0;
        this.gridY = 0;

        // Visual properties derived from stats
        this.baseHeight = 20;
        this.heightFactor = 0.5;
    }

    get totalHeight() {
        return this.baseHeight + (this.likes * this.heightFactor);
    }
}