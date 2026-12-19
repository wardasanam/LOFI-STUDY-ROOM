# Lo-Fi Study Room

An immersive browser-based study sanctuary with 13 core animated environments and 2 unlockable bonus scenes, procedural lo-fi music, a 15-channel ambient sound mixer, Pomodoro and stopwatch modes, tasks, room customization, virtual companions, focus rewards, statistics, planning, journaling and Zen mode.

**Live demo:** https://wardasanam.github.io/LOFI-STUDY-ROOM/

## Run locally

Open `index.html` from a local static server (for example `python -m http.server 8000`). The HTML and locally compiled `study-tailwind.css` contain the current app. The prior React implementation remains in commit history and legacy source files.

## Cloud features

All core study tools and preferences are available locally in the browser. Account login, cloud sync and shared study rooms require an independently configured Firebase application and appropriate Firestore security rules. No Firebase credentials or backend configuration are shipped.

## Styling

The Tailwind source configuration and input are included. Rebuild the CSS with `npx tailwindcss@3.4.19 -c tailwind.config.cjs -i tailwind.input.css -o study-tailwind.css --minify`.
