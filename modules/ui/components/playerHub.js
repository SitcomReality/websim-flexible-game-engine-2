import PlayerControllable from '/components/playerControllable.js';
import ResourceWallet from '/components/resourceWallet.js';
import Inventory from '/components/inventory.js';

export default class PlayerHub {
    constructor(container) {
        this.container = container;
        this.playerEntityId = null;
    }

    init(context) {
        this.engine = context.engine;
        this.entityManager = this.engine.systems.entityManager;
        
        // Listen for scene changes to find the player
        this.engine.eventBus.on('scene:loaded', this.findPlayer.bind(this));
        
        // Listen for resource changes to update the UI
        this.engine.eventBus.on('wallet:updated', (e) => this.eventUpdate(e.wallet, null));
        this.engine.eventBus.on('inventory:updated', (e) => this.eventUpdate(null, e.inventory));
    }
    
    findPlayer() {
        const playerEntities = this.entityManager.getEntitiesWithComponents(PlayerControllable);
        if (playerEntities.length > 0) {
            this.playerEntityId = playerEntities[0];
            // Initial render
            this.render();
        } else {
            this.playerEntityId = null;
            if (this.container) {
                this.container.innerHTML = ''; // Clear hub if no player
            }
        }
    }

    // This method is now called by event listeners with specific data
    eventUpdate(wallet = null, inventory = null) {
        if (this.playerEntityId === null) return;
        
        // This check ensures that we only re-render if the updated component
        // belongs to the player we are tracking.
        if (wallet && this.entityManager.getComponent(this.playerEntityId, ResourceWallet)) {
             this.render();
        }
        if (inventory && this.entityManager.getComponent(this.playerEntityId, Inventory)) {
             this.render();
        }
    }

    // The main render method, which always gets the latest data from the entity manager.
    render() {
        if (this.playerEntityId === null || !this.container) return;
        
        const playerWallet = this.entityManager.getComponent(this.playerEntityId, ResourceWallet);
        const playerInventory = this.entityManager.getComponent(this.playerEntityId, Inventory);
        
        if (!playerWallet && !playerInventory) {
            this.container.innerHTML = '';
            return;
        }

        let html = '';
        if (playerWallet) {
            html += this.renderWallet(playerWallet);
        }
        if (playerInventory) {
            html += this.renderInventory(playerInventory);
        }
        this.container.innerHTML = html;
    }
    
    renderWallet(wallet) {
        if (!wallet || !wallet.resources) return ''; // Guard against missing data

        const resourcesHtml = Object.entries(wallet.resources)
            .map(([name, amount]) => `
                <div class="resource-item">
                    <span>${name.charAt(0).toUpperCase() + name.slice(1)}:</span>
                    <span>${amount}</span>
                </div>
            `).join('');
            
        return `
            <div id="player-resources">
                <h3>Resources</h3>
                ${resourcesHtml}
            </div>
        `;
    }
    
    renderInventory(inventory) {
         const itemsHtml = inventory.items.length > 0
            ? inventory.items.map(item => `<li>${item.name}</li>`).join('')
            : '<li>Empty</li>';
            
        return `
            <div id="player-inventory">
                <h3>Inventory</h3>
                <ul>${itemsHtml}</ul>
                <div class="inventory-status">${inventory.items.length} / ${inventory.capacity}</div>
            </div>
        `;
    }
}