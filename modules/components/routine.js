// Holds state for an entity's AI routine, like a city resident.
export default class Routine {
    constructor(homeBuildingId, wanderRadius = 150) {
        this.homeBuildingId = homeBuildingId;
        this.wanderRadius = wanderRadius;
        this.state = 'inBuilding'; // 'inBuilding', 'wandering', 'returning'
        this.timer = Math.random() * 10; // Timer in seconds until next state change
        this.speed = 40 + Math.random() * 20; // Each resident has a slightly different speed
    }
}