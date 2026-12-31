# Muhammad Talha — Motion portfolio

Open index.html in a modern browser or deploy this directory as a static site. Keep the assets directory beside index.html. No build step or remote dependencies are required.

Scroll through the first section to control the sequence. Drag the orange timeline or focus it and press the arrow keys to move one frame at a time. Home and End jump to the endpoints. Scroll or play also runs the sequence on click, and Full tour continues through the project rooms. With reduced motion enabled, the page skips the pinned intro until you choose playback or drag the timeline.

## Editing

- assets/portrait.js maps scroll distance to 240 camera and layout frames. 113 arm frames are arranged in four local WebP sheets. Each sheet has eight columns of 384 × 384 tiles. The final sheet has 17 used tiles. The face, neck and collar use assets/talha.webp throughout.
- film.css controls the introduction, timeline and responsive layout.
- projects.js contains project data. main.js controls navigation and the walkthrough.
- workshop.js uses the local Three.js build for the doors, with HTML controls as a fallback.

Playback on the website uses canvas and the local image assets, so video autoplay permissions and buffering are unnecessary.
