export default class AudioService {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.soundBuffers = new Map();
        this.loadingPromises = new Map();
    }

    init(context) {
        this.engine = context.engine;
        this.eventBus = context.eventBus;
        this.settings = this.engine.systems.ui.settingsService;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            
            // Set initial volume from settings
            const initialVolume = this.settings.get('audio.masterVolume');
            this.masterGain.gain.setValueAtTime(initialVolume, this.audioContext.currentTime);

        } catch (error) {
            console.error('Web Audio API is not supported in this browser.', error);
        }

        // Listen for volume changes
        this.eventBus.on('setting:changed', this.handleSettingChange.bind(this));
    }

    handleSettingChange({ key, value }) {
        if (key === 'audio.masterVolume' && this.masterGain) {
            this.masterGain.gain.setValueAtTime(value, this.audioContext.currentTime);
        }
    }

    async loadSound(key, url) {
        if (!this.audioContext) return;
        if (this.soundBuffers.has(key)) return this.soundBuffers.get(key);
        if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

        const promise = new Promise(async (resolve, reject) => {
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Failed to fetch audio file: ${response.status} ${response.statusText}`);
                }
                const arrayBuffer = await response.arrayBuffer();
                const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
                this.soundBuffers.set(key, audioBuffer);
                this.loadingPromises.delete(key);
                resolve(audioBuffer);
            } catch (error) {
                console.error(`Failed to load sound: ${key} from ${url}`, error);
                this.loadingPromises.delete(key);
                reject(error);
            }
        });

        this.loadingPromises.set(key, promise);
        return promise;
    }

    playSound(key) {
        if (!this.audioContext || !this.masterGain || !this.soundBuffers.has(key)) {
            return;
        }

        // Resume context if it's suspended (e.g., due to browser policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = this.soundBuffers.get(key);
        source.connect(this.masterGain);
        source.start(0);
    }
}