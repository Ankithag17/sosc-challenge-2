// app.js — the conductor of the whole app.
//
// It is the file the browser loads first (see <script type="module"> in index.html).
// Its job: connect api.js (data) with ui.js (screen) and decide WHAT happens
// and WHEN it happens.

import { searchIssues } from "./api.js";
import {
  bindUi,
  getSearchOptions,
  showLoading,
  showError,
  showEmpty,
  renderIssues,
} from "./ui.js";

// ---------------------------------------------------------------------------
// Request bookkeeping — prevents duplicate and out-of-date API calls
// ---------------------------------------------------------------------------

// Increments with every search. If a number here no longer matches,
// it means the user has already started a NEWER search, so we can
// safely ignore this older result (avoids old data overwriting new data).
let requestCounter = 0;

// A tiny "fingerprint" of the search that is currently running,
// e.g. '{"keyword":"docs","label":"good first issue",...}'.
// Used to skip a search if the exact same one is already in flight.
let inFlightKey = null;

// ---------------------------------------------------------------------------
// Build a friendly status line like:
//   Showing 20 issues matching "docs" labeled "good first issue" in python
// ---------------------------------------------------------------------------
function buildStatusText(options, issueCount) {
  const parts = [`Showing ${issueCount} ${issueCount === 1 ? "issue" : "issues"}`];

  if (options.keyword.trim()) {
    parts.push(`matching "${options.keyword.trim()}"`);
  }
  if (options.label) {
    parts.push(`labeled "${options.label}"`);
  }
  if (options.language) {
    parts.push(`in ${options.language}`);
  }

  return parts.join(" ");
}

// ---------------------------------------------------------------------------
// The one function that runs a search, start to finish
// ---------------------------------------------------------------------------
async function runSearch(options) {
  const key = JSON.stringify(options); // same options = same search

  // 1) DUPLICATE GUARD — if this exact search is already running,
  //    don't fire the same request to GitHub a second time.
  if (key === inFlightKey) return;

  const requestId = ++requestCounter; // remember which request this is
  inFlightKey = key;

  // 2) Show the spinner right away so the user gets instant feedback
  showLoading();

  try {
    // 3) Ask GitHub (api.js does the actual fetch and error checks)
    const issues = await searchIssues(options);

    // 4) FRESHNESS GUARD — while we were waiting, did the user start
    //    a newer search? If yes, throw this old result away.
    if (requestId !== requestCounter) return;

    // 5) Hand the data to the UI: cards, or the "empty" box
    if (issues.length === 0) {
      showEmpty();
    } else {
      renderIssues(issues, buildStatusText(options, issues.length));
    }
  } catch (error) {
    // Same freshness guard for errors: don't show an old error
    // if a newer search already finished successfully.
    if (requestId !== requestCounter) return;

    // api.js throws friendly Error objects (rate-limit, network, api…)
    // and ui.js knows how to display them.
    showError(error);
  } finally {
    // Clear the "in flight" mark only if WE are still the newest request
    if (requestId === requestCounter) {
      inFlightKey = null;
    }
  }
}

// ---------------------------------------------------------------------------
// Start the application
// ---------------------------------------------------------------------------
function init() {
  // Connect every button, box and dropdown to its handler.
  // bindUi attaches listeners EXACTLY ONCE — calling init() twice
  // would double them, which is why we only call it a single time here.
  bindUi({
    onSearch: runSearch, // Enter key, Search button, any dropdown change
    onRetry: () => runSearch(getSearchOptions()), // "Try again" in the error box
  });

  // First load: run the default search (label = "good first issue")
  // so the page shows real issues immediately.
  runSearch(getSearchOptions());
}

// Modules run AFTER the HTML is parsed (scripts with type="module"
// are deferred), so the elements already exist — no DOMContentLoaded needed.
init();
