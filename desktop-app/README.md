# DASSL Desktop Hub

The Windows desktop client uses Electron and reuses photos from the existing
website gallery; it does not add or generate pictures. Dashboard previews and
the full bundled photo and album library work offline. Website, social, and
video destinations open in a separate window inside the app.

## Run locally

```powershell
npm install
npm start
```

## Build the Windows installer

```powershell
npm run dist:win
```

The NSIS installer is written to `dist/`. The Gallery page lists individual
photos with per-photo downloads and all available albums with album downloads.
Album downloads create a named folder inside the destination folder selected
by the user; video thumbnails are excluded from photo downloads.
