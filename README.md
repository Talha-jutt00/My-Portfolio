# Muhammad Talha — Motion portfolio

Open index.html in a modern browser or deploy this directory as a static site. Keep the assets directory beside index.html. No build step or remote dependencies are required.

Scroll down to fold the arms and scroll up to reverse. No click is required. The portrait travels across the desktop layout as the DEVELOPER lettering passes behind it. The mobile layout keeps the portrait in view. Full tour is an optional walkthrough.

## Editing

- assets/portrait.js maps scroll distance to 240 camera and layout frames. 113 arm frames are arranged in four local WebP sheets. Each sheet has eight columns of 384 × 384 tiles. The final sheet has 17 used tiles. The face, neck and collar use assets/talha.webp throughout.
- film.css controls the introduction, timeline and responsive layout.
- projects.js contains project data. main.js controls navigation and the walkthrough.
- workshop.js uses the local Three.js build for the doors, with HTML controls as a fallback.

Playback on the website uses canvas and the local image assets, so video autoplay permissions and buffering are unnecessary.
