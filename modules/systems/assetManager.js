export default class AssetManager {
    constructor() {
        this.cache = new Map();
        this.loadingPromises = new Map();
    }

    init(context) {
        this.engine = context.engine;
    }

    get(key) {
        return this.cache.get(key);
    }

    load(assetsToLoad) {
        const promises = assetsToLoad.map(assetInfo => this.loadAsset(assetInfo));
        return Promise.all(promises);
    }

    loadAsset(assetInfo) {
        const { key, type, src } = assetInfo;

        if (this.cache.has(key)) {
            return Promise.resolve(this.cache.get(key));
        }

        if (this.loadingPromises.has(key)) {
            return this.loadingPromises.get(key);
        }

        let promise;
        switch (type) {
            case 'image':
                promise = this.loadImage(src);
                break;
            case 'audio':
                promise = this.loadAudio(src);
                break;
            case 'json':
                promise = this.loadJson(src);
                break;
            default:
                console.warn(`Asset type "${type}" not supported.`);
                return Promise.resolve();
        }

        this.loadingPromises.set(key, promise);

        promise.then(asset => {
            this.cache.set(key, asset);
            this.loadingPromises.delete(key);
        }).catch(error => {
            console.error(`Failed to load asset: ${key} from ${src}`, error);
            this.loadingPromises.delete(key);
        });

        return promise;
    }

    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Could not load image at ${src}`));
            img.src = src;
        });
    }

    async loadAudio(src) {
        // Implement audio loading using Web Audio API if needed
        console.warn('Audio loading not yet implemented.');
        return Promise.resolve();
    }

    async loadJson(src) {
        const response = await fetch(src);
        if (!response.ok) {
            throw new Error(`Could not load JSON at ${src}`);
        }
        return response.json();
    }
}