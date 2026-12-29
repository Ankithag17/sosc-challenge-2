# Issue Finder – Find Your First Open Source Contribution

A clean, beginner-friendly website that helps new developers discover **good first issue** and **help wanted** issues on GitHub — so making your first open-source contribution becomes easy instead of overwhelming.

---

## Problem Statement

Open-source projects always need help, but beginners struggle to find issues that are actually suitable for them:

- **Too much noise:** GitHub search returns thousands of results, most of which are too advanced for a first-time contributor.
- **Hard to filter:** Beginners don't know how to use GitHub's search qualifiers like `label:"good first issue"` or `language:python`.
- **No guidance:** Even when they find an issue, beginners don't know what to do next — fork? clone? pull request?
- **Fear of starting:** Without a friendly entry point, many students and new developers never make their first contribution at all.

The people who face this problem are **students, beginners in programming, and anyone who wants to make their first open-source contribution.**

---

## About the Project

**Issue Finder** is a single-page website that brings beginner-friendly GitHub issues into one simple place.

You pick a label, language and sort order (or type a keyword), and the site instantly shows a grid of open issues pulled live from the **GitHub REST API**. Each issue can be opened in a detail view with a one-click link straight to GitHub — and a 7-step guide on the page explains exactly how to turn any issue into your first pull request.

No account, no payment, no setup — just open the page and start exploring.

---

## Features

All features below are fully implemented in this project:

### 1. Keyword Search
- Search bar to find issues by keyword (e.g. `docs`, `python`, `button`)
- Press **Enter** or click the **Search** button

### 2. Filters
- **Label** filter: `good first issue`, `help wanted`, `hacktoberfest`, `documentation`, `bug`, or *Any label*
- **Language** filter: 15 languages including JavaScript, Python, Java, C++, Go, Rust and more
- **Sort** by: *Newest*, *Most commented*, or *Most reactions*
- Filters apply immediately when changed

### 3. Issue Cards
Each result card shows:
- Repository name (`owner/repo`)
- Issue title
- Colored label badges (with automatic text-color contrast)
- Short description preview (cleaned of markdown symbols)
- Comment count and creation date
- A **Details →** button

### 4. Issue Details & GitHub Links
Clicking **Details** opens a popup with:
- Full issue description
- All labels, author, date, comment and reaction counts
- **Open issue on GitHub** button — goes straight to the original issue
- **View repository** button — goes to the project's homepage
- Closable with the ✕ button, by clicking the background, or pressing `Esc`

### 5. Loading, Empty & Error States
- Spinner while GitHub is being contacted
- Friendly "No issues found" message with tips
- Clear error messages, including a specific one for GitHub's rate limit (guests get about 10 searches per minute) with a **Try again** button

### 6. How to Contribute Guide
A 7-step section on the page: pick an issue → read it → fork → clone → branch → commit → open a pull request.

### 7. Responsive Design
Works on desktop, tablet and mobile phones.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Page structure and content |
| **CSS3** | Styling — CSS variables, Flexbox, Grid, media queries |
| **Vanilla JavaScript (ES Modules)** | App logic — `fetch`, `async/await`, DOM manipulation |
| **GitHub REST API** | Live issue data (`/search/issues` endpoint, no authentication needed) |
| **VS Code Live Server** | Runs the website locally during development |

**No frameworks, no build tools, no npm install, no backend — 100% free.**

---

## How to Run the Project

Follow these steps exactly:

### Step 1 — Install the prerequisites
1. Install **[Git](https://git-scm.com/downloads)** (choose the default options during setup)
2. Install **[Visual Studio Code](https://code.visualstudio.com/)**

### Step 2 — Clone the repository
1. Open **Command Prompt** (or Terminal)
2. Run this command:

   ```bash
   git clone https://github.com/Ankithag17/sosc-challenge-2.git
   ```

3. Then open the folder in VS Code:

   ```bash
   code sosc-challenge-2
   ```

### Step 3 — Install the Live Server extension
1. In VS Code, click the **Extensions** icon in the left sidebar (or press `Ctrl + Shift + X`)
2. Search for **Live Server** (by Ritwick Dey)
3. Click **Install**

### Step 4 — Run the website
1. In VS Code, open the file **`index.html`**
2. Right-click anywhere inside the file and choose **Open with Live Server**
   - *Or* click **Go Live** in the bottom-right status bar
3. Your browser will open automatically at an address like `http://127.0.0.1:5500`
4. Wait a moment for the first search to load — you should see issue cards appear

> **Tip:** Keep the Live Server running while you edit files — the page refreshes automatically.

---

## Project Structure

```
sosc-challenge-2/
│
├── index.html          # Page structure: search bar, filters, results, guide, modal
│
├── css/
│   └── styles.css      # All styling: colors, layout, cards, popup, responsive rules
│
├── js/
│   ├── api.js          # Talks to the GitHub API and fetches issues
│   ├── ui.js           # Draws issue cards, states and the detail popup
│   └── app.js          # Entry point — connects api.js and ui.js
│
└── README.md           # This file
```

**How the files work together:**

```
index.html
    └── loads js/app.js  (entry point)
            ├── imports js/api.js  → fetches data from GitHub
            └── imports js/ui.js   → displays the data on screen
```

---

## Notes

- Issue data comes from the public GitHub API. Unauthenticated users are limited to about **10 searches per minute** — the site shows a clear message if you hit the limit; just wait a minute and try again.
- This project is not affiliated with GitHub.
