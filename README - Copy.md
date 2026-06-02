# Swiggy Expense Tracker Chrome Extension

> **Track your Swiggy spending with a beautiful, Swiggy‑themed dashboard**

## ✨ Overview
This Chrome extension automatically scrapes your order history from the Swiggy website (when you visit your **Orders** page) and visualises the data locally using beautiful charts:
- **Bar chart** – monthly expenses
- **Pie chart** – top 5 restaurants (hotels)
- **Line chart** – daily spending trend

All UI follows Swiggy's signature orange (`#fc8019`) with clean typography and subtle micro‑animations. Data is stored **only** in `chrome.storage.local`; nothing is sent to any server.

## 📦 Features
- **Automatic data capture** – injects a tiny content script into `*.swiggy.com` to read each order (restaurant name, date, amount).
- **Time filters** – All time, This month, Last month, This week.
- **Customisable options** – clear all synced data, set a monthly budget (future work).
- **Responsive popup UI** – works on any screen size, includes hover effects.
- **Offline‑first** – ships a local copy of Chart.js (`lib/chart.umd.js`).

## 🛠️ Tech Stack
- **Manifest V3** (service worker, content scripts)
- **HTML / CSS** – vanilla, Swiggy colour palette
- **JavaScript** – ES6 modules, Chrome Extension APIs
- **Chart.js** – charts and graphs (bundled locally)

## 📂 Project Structure
```
Swigg/
│   manifest.json          # extension manifest
│   popup.html              # UI displayed when clicking the icon
│   popup.js                # dashboard logic & chart rendering
│   popup.css               # Swiggy‑themed styling
│   background.js           # service worker handling messages
│   content.js              # injected script that extracts order data
│   inject.js               # tiny injector loaded via web_accessible_resources
│   options.html            # settings page (clear data)
│   options.js              # clear‑data handler
│   lib/
│       chart.umd.js       # Chart.js library
│   icons/
│       icon16.png
│       icon48.png
│       icon128.png
└── README.md               # you are reading it now!
```

## 🚀 Installation
1. Open Chrome and go to `chrome://extensions/`.
2. Turn **Developer mode** on (top‑right toggle).
3. Click **Load unpacked** and select the `Swigg` folder:
   `D:\2026\AI Projects\Chrome Extensions using AI\Swigg`.
4. Pin the extension to the toolbar for easy access.

## 🧩 How It Works
1. **Login to Swiggy** and navigate to your **Orders** page (`https://www.swiggy.com/my-account/orders`).
2. The `content.js` script runs on every Swiggy page, extracts order entries from the DOM and sends them to the background script.
3. The background script saves the array of orders to `chrome.storage.local` under the key `swiggyOrders`.
4. Opening the extension popup reads that storage, applies the selected time filter, calculates totals, and renders the charts using Chart.js.
5. If no data is available, a friendly empty‑state message is shown.

## 🔧 Development / Debugging
- **Reload extension** after any code change via the Extensions page.
- Open the popup and press **F12** to view console logs (useful for debugging the chart rendering).
- The content script logs extracted orders to the console – you can inspect them in the page’s DevTools.

## 🗑️ Data Management
- Open the extension’s **Options** page (right‑click the icon → *Options*) and click **Clear All Data** to wipe stored orders.
- All data is kept locally; there is no remote sync.

## 📚 Future Enhancements (Ideas)
- Budget alerts (notify when monthly spend exceeds a threshold).
- Export data as CSV.
- Support for multiple food‑delivery platforms.
- Dark‑mode UI variant.

## 📜 License
This project is provided **as‑is** for personal use. Feel free to fork, modify, and share.

---
*Happy budgeting!*
"# swiggy-expense--tracker" 
