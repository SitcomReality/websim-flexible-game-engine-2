import PlayerControllable from '/components/playerControllable.js';
import Collectible from '/components/collectible.js';
import ResourceWallet from '/components/resourceWallet.js';
import Position from '/components/position.js';
import Dialogue from '/components/dialogue.js';
import Text from '/components/text.js';

export default class InteractionSystem {
    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
        this.notificationService = this.engine.systems.ui.notificationService;
        this.dialogueService = this.engine.systems.ui.dialogueService;
        this.input = this.engine.systems.input;

        this.interactionKey = 'e';
        this.lastInteractionKeyState = false;
        this.promptTextComponent = new Text('[E] Talk', '14px Arial', 'yellow', {x: 0, y: -45});

        // Listen for collision events
        this.engine.eventBus.on('collision:detected', this.handleCollision.bind(this));
    }

    handleCollision(collisionData) {
        const { entityId1, entityId2 } = collisionData;

        // Check for Player <-> Collectible interaction
        this.checkCollection(entityId1, entityId2);
        this.checkCollection(entityId2, entityId1); // Check the other way around
    }

    checkCollection(idA, idB) {
        const isAPlayer = this.entityManager.getComponent(idA, PlayerControllable);
        const isBCollectible = this.entityManager.getComponent(idB, Collectible);

        if (isAPlayer && isBCollectible) {
            this.collect(idA, idB);
        }
    }

    collect(playerId, collectibleId) {
        const collectible = this.entityManager.getComponent(collectibleId, Collectible);
        
        if (collectible.type === 'resource') {
            const playerWallet = this.entityManager.getComponent(playerId, ResourceWallet);
            if (playerWallet) {
                if (!playerWallet.resources[collectible.resource]) {
                    playerWallet.resources[collectible.resource] = 0;
                }
                playerWallet.resources[collectible.resource] += collectible.amount;
                
                this.notificationService.show(`+${collectible.amount} ${collectible.resource}`);
                
                // Fire event for UI to update
                this.engine.eventBus.emit('wallet:updated', { entityId: playerId, wallet: playerWallet });

                // Destroy the collected entity
                this.entityManager.destroyEntity(collectibleId);
            }
        }
        // Could add logic for 'item' type here to add to Inventory component
    }

    update(delta) {
        // This system is now also poll-driven for interactions.
        this.handleDialogueInteractions();
    }
    
    handleDialogueInteractions() {
        if (this.dialogueService.isActive()) return; // Don't check for new interactions if one is active

        const playerEntities = this.entityManager.getEntitiesWithComponents(PlayerControllable, Position);
        if (playerEntities.length === 0) return;
        const playerId = playerEntities[0];
        const playerPos = this.entityManager.getComponent(playerId, Position);

        const dialogueEntities = this.entityManager.getEntitiesWithComponents(Dialogue, Position);
        let canInteractWith = null;

        for (const npcId of dialogueEntities) {
            const dialogue = this.entityManager.getComponent(npcId, Dialogue);
            const npcPos = this.entityManager.getComponent(npcId, Position);
            const distance = Math.hypot(playerPos.x - npcPos.x, playerPos.y - npcPos.y);

            const hasPrompt = !!this.entityManager.getComponent(npcId, Text)?.isInteractionPrompt;

            if (distance <= dialogue.interactionRadius) {
                canInteractWith = npcId; // Mark this as the current interactable entity
                if (!hasPrompt) {
                     this.promptTextComponent.isInteractionPrompt = true; // Mark our component
                     this.entityManager.addComponent(npcId, this.promptTextComponent);
                }
                break; // Interact with the first one in range
            } else {
                 if (hasPrompt) {
                     this.entityManager.getComponent(npcId, Text).isInteractionPrompt = false; // Unmark
                     // This is tricky; we need a way to remove just one specific text component.
                     // For now, let's assume removing Text component is okay if it was just for the prompt.
                     // A more robust system would tag components.
                     // Let's assume Text component with isInteractionPrompt can be removed.
                     const textComp = this.entityManager.getComponent(npcId, Text);
                     if (textComp && textComp.isInteractionPrompt) {
                         // This would require a removeComponent method. For now, let's clear the text.
                         textComp.text = '';
                     }
                 }
            }
        }

        const interactionKeyPressed = this.input.isPressed(this.interactionKey);
        if (canInteractWith && interactionKeyPressed && !this.lastInteractionKeyState) {
            const dialogue = this.entityManager.getComponent(canInteractWith, Dialogue);
            this.dialogueService.startDialogue(dialogue.script);
            
            const textComp = this.entityManager.getComponent(canInteractWith, Text);
            if (textComp && textComp.isInteractionPrompt) {
                textComp.text = ''; // Hide prompt during dialogue
            }
        }
        
        this.lastInteractionKeyState = interactionKeyPressed;
    }
}