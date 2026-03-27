// Listen for the highlight command from background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "highlight") {
    highlightSelection(message.color || "yellow");
  }
});

function highlightSelection(color) {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return;
  }

  const range = selection.getRangeAt(0);

  try {
    const fragment = range.cloneContents();
    const text = fragment.textContent.trim();
    if (!text) return;

    wrapTextNodes(range, color);
    selection.removeAllRanges();
  } catch (e) {
    console.warn("Highlighter: Could not highlight selection.", e);
  }
}

function wrapTextNodes(range, color) {
  const textNodes = getTextNodesInRange(range);
  if (textNodes.length === 0) return;

  textNodes.forEach((node) => {
    let start = 0;
    let end = node.textContent.length;

    if (node === range.startContainer) start = range.startOffset;
    if (node === range.endContainer) end = range.endOffset;

    if (start === end) return;

    const selectedText = node.textContent.slice(start, end);
    if (!selectedText.trim()) return;

    const before = node.textContent.slice(0, start);
    const after = node.textContent.slice(end);

    const mark = document.createElement("mark");
    mark.className = `alt-s-highlight alt-s-highlight--${color}`;
    mark.title = "Click to remove highlight";
    mark.textContent = selectedText;

    // Click to remove highlight
    mark.addEventListener("click", (e) => {
      e.stopPropagation();
      const parent = mark.parentNode;
      if (!parent) return;
      const replacement = document.createTextNode(mark.textContent);
      parent.replaceChild(replacement, mark);
      parent.normalize();
    });

    const parent = node.parentNode;
    if (!parent) return;

    // Don't double-wrap
    if (parent.classList && parent.classList.contains("alt-s-highlight")) return;

    const fragment = document.createDocumentFragment();
    if (before) fragment.appendChild(document.createTextNode(before));
    fragment.appendChild(mark);
    if (after) fragment.appendChild(document.createTextNode(after));

    parent.replaceChild(fragment, node);
  });
}

function getTextNodesInRange(range) {
  const root = range.commonAncestorContainer;

  if (root.nodeType === Node.TEXT_NODE) {
    return [root];
  }

  const textNodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let node;
  while ((node = walker.nextNode())) {
    textNodes.push(node);
  }

  return textNodes;
}
