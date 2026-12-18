# Transformer Lab

An interactive, illustrated guide to how large language models work. Start with a cat on a mat and follow a next-word prediction from tokenization and embeddings through attention and modern optimizations such as KV caching and FlashAttention.

The ten chapters offer two reading modes: **Plain English** for everyday examples and visual walkthroughs, and **With the math** for equations and step-by-step calculations. Both modes include hands-on experiments and knowledge checks. Progress and bookmarks stay in your browser; no account or model API is required.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [http://localhost:8080](http://localhost:8080). The site is plain HTML, CSS, and JavaScript; it doesn't need a build step or package installation.

## Publish on GitHub Pages

Push the repository to GitHub. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save. GitHub Pages serves the source site directly. The generated downloads are not required.

## Build the downloadable editions

```sh
python3 build.py
```

- `dist/Transformer Lab.html` — self-contained edition. Open this file directly in a browser to use it offline.
- `dist/transformer-lab.pyz` — Orion deployment package. Check its contents with `python3 dist/transformer-lab.pyz --check`. The installer runs on the target container and is for **new installations only**; it will not overwrite an existing site or service. Orion uses port `8001`.

Both are generated from the source files and excluded from Git. Attach them to a GitHub Release if you want to offer downloads.

## Where to make changes

| Area | Files |
| --- | --- |
| Plain-English lessons | [plain.js](plain.js) |
| Technical lessons and worked calculations | [lessons.js](lessons.js), [workings.js](workings.js) |
| Diagrams and experiments | [figures.js](figures.js), [experiments.js](experiments.js) |
| Site layout and behavior | [index.html](index.html), [styles.css](styles.css), [app.js](app.js) |
| Optional Orion deployment | [Installer](deploy/install-orion.py), [systemd service](deploy/transformer-lab.service) |

Lessons link to their sources and further reading. The bundled typefaces are covered by their SIL Open Font Licenses: [DM Sans](fonts/dmsans-OFL.txt), [DM Mono](fonts/dmmono-OFL.txt), and [Source Serif 4](fonts/sourceserif4-OFL.txt).
