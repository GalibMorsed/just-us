# Just Us

Static portrait and photo booth. No build step or package installation is needed.

## Run locally

From this folder run `python3 -m http.server 8000` (Windows users can use `py -m http.server 8000`). Open http://localhost:8000/ or use VS Code Live Server. Opening index.html with a double click can block JavaScript modules.

## Publish with GitHub Actions

1. Copy the contents of this folder into the root of your existing just-us repository. Replace index.html and .github/workflows/deploy.yml. Include the hidden .github folder.
2. In Settings → Pages choose GitHub Actions. Commit the files and push to main.
3. Check the Deploy Just Us run in Actions. The deployment step provides the live URL.

This repository contains four original photos and the existing text portrait source. A public deployment makes those images and any embedded metadata downloadable.

## Edit the site

- index.html contains the markup and controls.
- css/style.css contains layout, colors, responsive rules and animations.
- js/main.js handles navigation. js/shared.js holds common utilities.
- js/portrait.js draws the portrait and runs the zoom animation. Edit translations in js/phrases.js.
- js/booth.js handles strip drawing, captions, shuffle, full-screen viewing and PNG downloads.
- js/photos.js lists image paths relative to index.html. Add files to assets/images and update the list. Use at least three photos. Remove unused files from assets before publishing.
- js/export.js creates a downloadable site ZIP from locally selected photos. To publish it, replace the website folders and index.html while retaining the existing workflow. Local photo selections never update GitHub automatically.
- assets/fonts contains Caveat and its license. vendor contains fflate and its license for ZIP export.

Portrait concept inspired by Arpita Tech AI's Love Letter Portrait starter.
