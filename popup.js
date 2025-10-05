async function getActiveTabId() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.id;
}

async function sendToContent(message) {
  const tabId = await getActiveTabId();
  if (!tabId) return;
  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch (e) {
    // content script not present on this page
  }
}

function restoreUIFromStorage() {
  chrome.storage.sync.get(['nccHidden', 'nccFontSize', 'nccOpacity'], (res) => {
    const toggle = document.getElementById('toggle');
    const fontSize = document.getElementById('fontSize');
    const opacity = document.getElementById('opacity');
    const hidden = Boolean(res.nccHidden);
    toggle.textContent = hidden ? 'Show' : 'Hide';
    if (typeof res.nccFontSize === 'number') fontSize.value = String(res.nccFontSize);
    if (typeof res.nccOpacity === 'number') opacity.value = String(res.nccOpacity);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  restoreUIFromStorage();

  document.getElementById('toggle').addEventListener('click', async (e) => {
    const button = e.currentTarget;
    const willHide = button.textContent !== 'Hide' ? false : true; // if showing, next is hide
    // flip state
    const hidden = button.textContent === 'Hide';
    const nextHidden = !hidden;
    button.textContent = nextHidden ? 'Show' : 'Hide';
    chrome.storage.sync.set({ nccHidden: nextHidden });
    sendToContent({ type: 'NCC_TOGGLE', hidden: nextHidden });
  });

  document.getElementById('fontSize').addEventListener('input', (e) => {
    const value = Number(e.currentTarget.value);
    chrome.storage.sync.set({ nccFontSize: value });
    sendToContent({ type: 'NCC_FONT_SIZE', value });
  });

  document.getElementById('opacity').addEventListener('input', (e) => {
    const value = Number(e.currentTarget.value);
    chrome.storage.sync.set({ nccOpacity: value });
    sendToContent({ type: 'NCC_OPACITY', value });
  });
});



