# PNY Studio

Private phone-based body scans for garment fitting. The web app saves photos as you move around a person. The Modal worker builds a draft mesh from selected views and saves it with the scan. The viewer exports a static, Y-up OBJ in centimeters.

## Scan

1. Select **New scan**, enter barefoot height in centimeters, and add waist and hip measurements for a closer fit. Use fitted clothes and keep hair off the neck.
2. Have a partner hold the phone upright. Keep the whole body visible with arms slightly out and feet apart.
3. Tap **Start scan** and walk one slow circle. Aim for 150 frames. Tap **Finish scan** once you return to the starting point.
4. Keep the page open until sync finishes and the job is queued. Automatic builds require 100 or more frames. Return to **My scans** to check progress or open the saved model.

The live preview estimates framing. Clothing, subject movement and missed camera angles affect the reconstruction. Height alone does not establish reliable circumferences. Fitted measurements are inputs to the model. Check the OBJ scale and fit in CLO before using it for a garment.

## Run tests

With Node 22, run `npm test`. The tests simulate storage, job ownership, progress, retry and reopening saved models. No cloud account or personal photos are needed.

## Deploy privately

1. Create a private site with a storage bucket bound as `BUCKET`. Copy `.openai/hosting.example.json` to `.openai/hosting.json` and fill in the project ID. Run `npm run build` in Bash to stage and validate the server artifact. Deploy the contents of `dist` using the site's private publishing workflow. Access control is supplied by the private site host. Do not expose the worker on a public origin.
2. In `reconstruction`, use Python 3.12 in a virtual environment. Run `python -m pip install -r requirements.txt`, `python fetch_models.py` and `python -m modal setup`. The downloader verifies both MediaPipe models by SHA-256.
3. In Modal, create a secret named `pny-private-studio` containing `PNY_STUDIO_URL` (the private HTTPS origin) and `PNY_API_TOKEN` (the site's server-to-server bypass token). This token can access the full studio.
4. Derive `PNY_WAKE` as the lowercase hex HMAC-SHA256 of the UTF-8 string `PNY-wake-v1`, keyed by the UTF-8 bytes of `PNY_API_TOKEN`. Store it as a Modal secret named `pny-wake` and as a private site secret with the same variable name. Never send either value to the browser.
5. Run `python -m modal deploy cloud_fit.py` from `reconstruction`. Save the deployed wake URL as the site secret `PNY_ENDPOINT`. Publish with the updated environment and verify a test scan reaches the saved viewer. Reconstruction consumes Modal credits.
6. To rotate the site token, update the Modal studio secret and both copies of the derived wake value together.

## Source layout

- `worker/index.js` serves the phone interface, private storage API, queue and 3D viewer.
- `reconstruction/cloud_fit.py` defines the Modal functions. The CPU worker runs MediaPipe segmentation, COLMAP camera alignment, silhouette reconstruction and optional tape fitting.
- `tests/` contains isolated web and queue regression checks.

The repository excludes credentials, raw scans, personal models, downloaded weights and local troubleshooting scripts.
