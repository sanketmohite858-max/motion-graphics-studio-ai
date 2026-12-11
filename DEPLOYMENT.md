BUILD 0.25 — DEPLOYMENT
=======================

1. Back up the currently working project before replacing files.
2. Extract this ZIP and open the mgs24 folder (folder name is retained from the previous source package; package version and API report Build 0.25).
3. Upload the folder contents to the repository root, preserving the existing repository structure.
4. Redeploy the Node.js backend. Ensure FFmpeg is installed and generated/ is writable and persistent.
5. Keep all API keys in backend environment variables. Do not upload .env.
6. Refresh the GitHub Pages frontend and verify the backend URL/configuration.
7. Check /api/health and /api/render/capabilities. They should report build 0.25 and FFmpeg availability.
8. Upload two test images and one short audio file. Enter two per-scene camera moves, e.g. slow-zoom-in then pan-left, and render a short final MP4.
9. Confirm playback, audio, 1080x1920 dimensions and 30 FPS before using longer projects.

ANDROID NOTE
-------------
On Android, download and extract the ZIP using a file manager, then upload the extracted files through GitHub's repository interface or your preferred Git client. Avoid editing server.js inside the browser editor unless necessary; replacing the full project files is safer after taking a backup.

ROLLBACK
--------
If deployment fails, restore the backup of the previous working Build 0.24 files and redeploy the backend.
