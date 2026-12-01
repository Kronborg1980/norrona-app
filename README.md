# Norröna Onboard

Guest app for MS Norröna — live voyage, outlets, entertainment — hosted on GitHub Pages.

| File | What it is |
|---|---|
| `index.html` | The guest app (installable PWA, works offline on patchy ship Wi-Fi) |
| `admin.html` | Content manager. Log in with a fine-grained GitHub token (Contents: read & write, this repo only) |
| `data.json` | All content. Edited by `admin.html`; translations live in `i18n` objects |
| `sw.js` | Service worker. Bump `VERSION` when `index.html` changes |
| `images/` | Images uploaded from the admin (auto-resized to WebP) |

No Firebase, no server, no secrets in the code.
