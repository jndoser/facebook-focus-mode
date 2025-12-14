# Facebook Focus Mode Extension

## Setup Instructions

1.  **Install Dependencies**: 
    Open your terminal in this folder and run:
    ```bash
    npm install
    ```

2.  **Build the Extension**:
    Run the build script to generate the extension files:
    ```bash
    npm run build
    ```
    This will create a `dist` folder containing `index.html`, `content.js`, `manifest.json`, and the bundled assets.

3.  **Load into Chrome**:
    *   Open Chrome and go to `chrome://extensions`.
    *   Enable **Developer mode** (toggle in the top right).
    *   Click **Load unpacked**.
    *   Select the **`dist`** folder that was created in step 2.

## Development

*   If you make changes to the code, run `npm run build` again and then click the refresh icon on the extension card in `chrome://extensions` to see your changes.
