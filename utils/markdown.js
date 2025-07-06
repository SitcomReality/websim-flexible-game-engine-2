export function markdownToHTML(md) {
    if (!md) return '';
    // Convert headers
    let html = md.replace(/^# (.*$)/gim, '<h1>$1</h1>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
                .replace(/^##### (.*$)/gim, '<h5>$1</h5>')
                .replace(/^###### (.*$)/gim, '<h6>$1</h6>');
    // Convert unordered lists
    html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
    html = html.replace(/<li>(.*)/g, '<ul><li>$1</li></ul>'); // Very naive: one level and no nested
    // Convert newlines to <br> for non-header and non-list lines?
    // Alternatively, wrap in paragraphs?
    // But for now, we'll replace newlines with <br>
    html = html.replace(/\n/g, '<br>');
    return html;
}