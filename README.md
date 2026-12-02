# MEYFRAME

MEYFRAME is a browser-based photobooth. Camera photos are processed locally in the browser.

## Current features
- Choose 4, 6, or 8 camera shots.
- Retake individual shots.
- Select 2, 3, or 4 captured photos for one of the 10 custom MEYFRAME templates.
- Keep and download every captured photo, including photos not used in the selected strip.
- Choose a plain color template and customize its color.
- Apply photo filters and preview the final strip.
- Export the strip as PNG, individual photos, an animated GIF, and a WebM video.

## Publish
Keep `index.html`, `script.js`, `style.css`, `frames-config.json`, and the `assets` folder together in the repository. Netlify can publish the repository root as a static site.

GIF creation uses the gifshot CDN. WebM export uses the browser MediaRecorder API and is supported in current desktop Chrome/Edge and many modern browsers. The camera requires HTTPS and user permission.
