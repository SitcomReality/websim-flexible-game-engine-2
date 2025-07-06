import { GameEngine } from '/engine/core.js';
import StateManager from '/engine/state.js';
import InputHandler from '/systems/input.js';
import RenderEngine from '/systems/render.js';
import EntityManager from '/entities/entityManager.js';
import MovementSystem from '/systems/movement.js';
import PlayerControlSystem from '/systems/playerControl.js';
import AutomationSystem from '/systems/automation.js';
import UISystem from '/ui/uiSystem.js';
import FeatureRoadmapService from '/ui/services/featureRoadmapService.js';
import SaveLoadService from '/systems/saveLoad.js';
import AssetManager from '/systems/assetManager.js';
import SceneManager from '/systems/sceneManager.js';
import CollisionSystem from '/systems/collision.js';
import InteractionSystem from '/systems/interaction.js';
import PlayerHub from '/ui/components/playerHub.js';
import AudioService from '/systems/audioService.js';
import CameraSystem from '/systems/camera.js';
import CityBuilderSystem from '/systems/cityBuilder.js';
import RoutineSystem from '/systems/routineSystem.js';

// Components
import Position from '/components/position.js';
import Velocity from '/components/velocity.js';
import Renderable from '/components/renderable.js';
import PlayerControllable from '/components/playerControllable.js';
import Automated from '/components/automated.js';
import ResourceWallet from '/components/resourceWallet.js';
import Inventory from '/components/inventory.js';
import Collidable from '/components/collidable.js';
import Collectible from '/components/collectible.js';
import Text from '/components/text.js';
import Dialogue from '/components/dialogue.js';
import Building from '/components/building.js';
import Routine from '/components/routine.js';

const canvas = document.getElementById('gameCanvas');
let engine; // Declare engine in a scope accessible to resizeCanvas

// --- Fullscreen Canvas Logic ---
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Inform the render system of the new size
    if (engine && engine.systems.render) {
        engine.systems.render.resize(canvas.width, canvas.height);
    }
}

function main() {
    window.addEventListener('resize', resizeCanvas);
    
    const state = new StateManager();
    const input = new InputHandler();
    const render = new RenderEngine(canvas);
    engine = new GameEngine();
    const entityManager = new EntityManager();
    const movementSystem = new MovementSystem();
    const playerControlSystem = new PlayerControlSystem();
    const automationSystem = new AutomationSystem();
    const uiSystem = new UISystem();
    const saveLoadService = new SaveLoadService();
    const assetManager = new AssetManager();
    const sceneManager = new SceneManager();
    const collisionSystem = new CollisionSystem();
    const interactionSystem = new InteractionSystem();
    const playerHub = new PlayerHub(document.getElementById('player-hub-container'));
    const audioService = new AudioService();
    const cameraSystem = new CameraSystem();
    const cityBuilderSystem = new CityBuilderSystem();
    const routineSystem = new RoutineSystem();

    // Register core systems
    engine.registerSystem('input', input);
    engine.registerSystem('state', state);
    engine.registerSystem('entityManager', entityManager);
    engine.registerSystem('assetManager', assetManager);
    engine.registerSystem('camera', cameraSystem);
    
    // UI and Audio must be registered before systems that use them.
    engine.registerSystem('ui', uiSystem);
    engine.registerSystem('audio', audioService);
    
    // saveLoad must be registered before systems that depend on it, like sceneManager.
    engine.registerSystem('saveLoad', saveLoadService);
    engine.registerSystem('sceneManager', sceneManager);
    engine.registerSystem('playerHub', playerHub);

    // Register game logic systems
    engine.registerSystem('playerControl', playerControlSystem);
    engine.registerSystem('automation', automationSystem);
    engine.registerSystem('routine', routineSystem);
    engine.registerSystem('movement', movementSystem);
    engine.registerSystem('collision', collisionSystem);
    engine.registerSystem('interaction', interactionSystem);
    engine.registerSystem('cityBuilder', cityBuilderSystem);
    
    // Render system should be last to draw the final state
    engine.registerSystem('render', render);

    // Initial resize after all systems are registered
    resizeCanvas();

    // --- Component Registration for Save/Load ---
    saveLoadService.registerComponent('Position', Position);
    saveLoadService.registerComponent('Velocity', Velocity);
    saveLoadService.registerComponent('Renderable', Renderable);
    saveLoadService.registerComponent('PlayerControllable', PlayerControllable);
    saveLoadService.registerComponent('Automated', Automated);
    saveLoadService.registerComponent('ResourceWallet', ResourceWallet);
    saveLoadService.registerComponent('Inventory', Inventory);
    saveLoadService.registerComponent('Collidable', Collidable);
    saveLoadService.registerComponent('Collectible', Collectible);
    saveLoadService.registerComponent('Text', Text);
    saveLoadService.registerComponent('Dialogue', Dialogue);
    saveLoadService.registerComponent('Building', Building);
    saveLoadService.registerComponent('Routine', Routine);

    // --- Initial Scene Load ---
    sceneManager.loadScene('/scenes/empty.json');
    
    engine.start();
    engine.togglePause(); // Start the simulation in a paused state.

    // --- UI and Engine Control Listeners ---
    const playPauseButton = document.getElementById('play-pause-button');

    // Handle button click to toggle pause
    playPauseButton.addEventListener('click', () => {
        engine.togglePause();
    });

    // Update button appearance based on engine state
    engine.eventBus.on('engine:pauseToggled', ({ isRunning }) => {
        if (isRunning) {
            playPauseButton.classList.remove('paused');
        } else {
            playPauseButton.classList.add('paused');
        }
    });
    
    // Set initial state of the button
    playPauseButton.classList.add('paused');

    // --- Control Mode UI Update ---
    const controlModeDisplay = document.getElementById('control-mode-display');
    engine.eventBus.on('control:changed', ({ mode, entityId }) => {
        if (mode === 'player') {
            controlModeDisplay.textContent = `Controlling Resident #${entityId}`;
        } else {
            controlModeDisplay.textContent = 'Free Camera';
        }
    });

    // --- Event Listeners & Example UI ---
    const modalService = engine.systems.ui.modalService;
    const notificationService = engine.systems.ui.notificationService;
    
    engine.eventBus.on('input:keydown:m', () => {
         if (modalService.isOpen()) {
            modalService.hide();
        } else {
            modalService.show('Modal Opened!', 'You pressed the "M" key.');
        }
    });

    engine.eventBus.on('input:keydown:n', () => {
        const messages = ["A new item was found!", "Quest updated.", "You have leveled up!"];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        notificationService.show(randomMessage);
    });

    engine.eventBus.on('input:keydown:s', () => {
         saveLoadService.showSaveLoadUI();
    });

    engine.eventBus.on('input:keydown:o', () => {
        engine.systems.ui.showSettingsMenu();
    });

    const roadmapService = new FeatureRoadmapService();

    engine.eventBus.on('input:keydown:r', async () => {
        const content = await roadmapService.getRoadmapHtml();
        modalService.show('Development Roadmap', content, 'feature-roadmap-modal');
    });

    const showWhatsNextButton = document.getElementById('whats-next-button');
    if (showWhatsNextButton) {
        showWhatsNextButton.addEventListener('click', async () => {
            try {
                const response = await fetch('what_now.md');
                const markdown = await response.text();
                const html = markdownToHTML(markdown); // Assuming markdownToHTML is available
                modalService.show("What's Next?", html);
            } catch (error) {
                modalService.show("Failed to load the note", `Error: ${error.message}`);
            }
        });
    }
}

// Start the application
main();