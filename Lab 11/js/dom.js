export function requireElement(selector, parent = document) {
    const element = parent.querySelector(selector);
    if (element === null) {
        throw new Error(`Required element not found: ${selector}`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map