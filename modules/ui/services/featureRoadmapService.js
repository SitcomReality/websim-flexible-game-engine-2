export default class FeatureRoadmapService {
    constructor() {
        this.readOnlyContent = `Mark the items you've implemented:`;
    }
    
    async getRoadmapHtml() {
        try {
            const response = await fetch('what_now.md');
            const markdown = await response.text();
            return this.formatMarkdownPreview(markdown);
        } catch (error) {
            return `<h2>Roadmap Preview</h2><p>${this.readOnlyContent}</p>
                    <div class="error">⚠️ Unable to load what_now.md</div>
                    <p>Create <code>what_now.md</code> at root</p>`;
        }
    }

    formatMarkdownPreview(md) {
        // Simple markdown-to-HTML conversion
        return md
            .replace(/^# (.+)$/gm, '<h2>$1</h2>')
            .replace(/^## (.+)$/gm, '<h3>$1</h3>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/^- (.+)$/gm, '<li class="roadmap-item">$1</li>')
            .replace(/(<li class="roadmap-item">.+\n)+/g, match => `<ul>${match}</ul>`)
            .replace(/\n/g, '');
    }
}