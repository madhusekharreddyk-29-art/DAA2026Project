# SmartPack — Algorithm Explorer

A static website demonstrating four approaches to the 0/1 Knapsack Problem:
- Brute Force
- Greedy
- Dynamic Programming
- Backtracking

## Run locally
1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. Enter a backpack capacity and item names, weights, and values.
4. Click **Solve with all algorithms** and switch between the tabs.

No installation or backend is required. Internet access is only used for the optional Google Fonts import; the site works without it.

## Deploy with GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the published URL to appear in the Pages section.

## Notes
- The input validator allows 1–20 items, positive integer weights/values, unique item names, and capacity from 1 to 10,000.
- Brute force and backtracking are exponential; the 20-item limit keeps the demo manageable.
- Greedy is not guaranteed to be optimal for 0/1 Knapsack.
- The runtime is a browser measurement and can vary by device.
