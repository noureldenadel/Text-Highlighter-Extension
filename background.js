const colorMap = {
  "highlight-yellow": "yellow"
};

chrome.commands.onCommand.addListener((command) => {
  const color = colorMap[command];
  if (color) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "highlight", color });
      }
    });
  }
});
