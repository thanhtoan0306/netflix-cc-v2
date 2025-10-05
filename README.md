## Netflix CC Overlay (Chrome Extension)

A minimal Chrome MV3 extension that mirrors Netflix subtitles into a customizable overlay.

### Install (Developer Mode)
1. Open Chrome → `chrome://extensions`.
2. Enable Developer mode (top-right).
3. Click "Load unpacked" and select this folder.
4. Open a Netflix video. You should see the overlay and controls.

### Usage
- Click "Hide/Show" to toggle overlay.
- Adjust Font size and Opacity sliders.
- Keep Netflix built-in subtitles ON for best results (the extension mirrors them).

### Notes
- This uses a `MutationObserver` and periodic polling to read subtitle text from Netflix DOM and render it in `#ncc-overlay`.
- Works best on the standard web player UI at `https://www.netflix.com/*`.



