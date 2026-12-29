// ui.js — everything that puts content ON the screen.
//
// This file never talks to GitHub itself. It receives data (from app.js,
// which uses api.js) and paints the page: cards, states, and the modal.

import { getRepoName, getRepoUrl } from "./api.js";

// ---------------------------------------------------------------------------
// Grab the page elements we need (all defined in index.html)
// ---------------------------------------------------------------------------
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const labelSelect = document.getElementById("label-select");
const languageSelect = document.getElementById("language-select");
const sortSelect = document.getElementById("sort-select");

const resultsStatus = document.getElementById("results-status");
const resultsGrid = document.getElementById("results-grid");
const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorTitle = document.getElementById("error-title");
const errorMessage = document.getElementById("error-message");
const retryButton = document.getElementById("retry-button");
const emptyState = document.getElementById("empty-state");

const modal = document.getElementById("issue-modal");
const modalClose = document.getElementById("modal-close");
const modalRepo = document.getElementById("modal-repo");
const modalTitle = document.getElementById("modal-title");
const modalLabels = document.getElementById("modal-labels");
const modalMeta = document.getElementById("modal-meta");
const modalBody = document.getElementById("modal-body");
const modalIssueLink = document.getElementById("modal-issue-link");
const modalRepoLink = document.getElementById("modal-repo-link");

// The issues currently shown on screen — needed so the "Details" button
// knows which issue to open in the modal.
let currentIssues = [];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

// Turns text into safe HTML. Without this, text from GitHub like
// "<script>alert('hi')</script>" could break (or attack) our page.
function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// GitHub labels come with a background color (hex, no #) and a name.
// Dark backgrounds need white text, light backgrounds need dark text.
function labelPill(label) {
  const color = /^[0-9a-fA-F]{3,8}$/.test(label.color || "") ? label.color : "e4e6eb";
  const brightness =
    parseInt(color.slice(0, 2), 16) * 0.299 +
    parseInt(color.slice(2, 4), 16) * 0.587 +
    parseInt(color.slice(4, 6), 16) * 0.114;
  const textColor = brightness > 150 ? "#1f2328" : "#ffffff";

  return `<span class="label-pill" style="background:#${color};color:${textColor}">${escapeHtml(label.name)}</span>`;
}

// GitHub returns issue descriptions as raw markdown, e.g. "### Description".
// Shown as-is, those symbols look ugly — so we convert markdown to plain text.
function markdownToText(markdown) {
  if (!markdown) return "";
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images → alt text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)") // links → text (url)
    .replace(/^#{1,6}\s*/gm, "") // ### Heading → Heading
    .replace(/^\s*>\s?/gm, "") // remove > quote markers
    .replace(/\*\*([^*]+)\*\*/g, "$1") // **bold** → bold
    .replace(/__([^_]+)__/g, "$1") // __bold__ → bold
    .replace(/~~([^~]+)~~/g, "$1") // ~~strike~~ → strike
    .replace(/`([^`]+)`/g, "$1") // `code` → code
    .replace(/\*([^*\n]+)\*/g, "$1") // *italic* → italic
    .replace(/^\s*([-*_])\s*(?:\1\s*)+$/gm, "") // --- rules → blank line
    .replace(/\n{3,}/g, "\n\n") // tidy up big gaps
    .trim();
}

// Short preview text for the card (the full text lives in the modal).
function makeSnippet(body) {
  const clean = markdownToText(body).replace(/\s+/g, " ").trim();
  if (!clean) return "No description provided.";
  return clean.length > 180 ? clean.slice(0, 180) + "…" : clean;
}

// "2026-03-05T10:00:00Z" → "Mar 5, 2026"
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Show exactly one of: loading / error / empty / results
function showOnly(section) {
  loadingState.hidden = section !== "loading";
  errorState.hidden = section !== "error";
  emptyState.hidden = section !== "empty";
  resultsGrid.hidden = section !== "results";
}

// ---------------------------------------------------------------------------
// Public functions called by app.js
// ---------------------------------------------------------------------------

// Reads whatever the user currently picked in the search bar and filters.
export function getSearchOptions() {
  return {
    keyword: searchInput.value,
    label: labelSelect.value,
    language: languageSelect.value,
    sort: sortSelect.value,
  };
}

// Attaches all event listeners in one call.
// app.js passes two callbacks: run a new search, or retry after an error.
export function bindUi({ onSearch, onRetry }) {
  // Pressing Enter or clicking "Search"
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading
    onSearch(getSearchOptions());
  });

  // Changing any dropdown immediately runs a new search
  for (const select of [labelSelect, languageSelect, sortSelect]) {
    select.addEventListener("change", () => onSearch(getSearchOptions()));
  }

  // "Try again" button inside the error box
  retryButton.addEventListener("click", () => onRetry());

  // One listener for the whole grid ("event delegation"):
  // cards are created and destroyed all the time, but this listener
  // on the parent keeps working. It checks WHAT was clicked.
  resultsGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".btn-details");
    if (!button) return;
    const index = Number(button.dataset.index);
    if (currentIssues[index]) openModal(currentIssues[index]);
  });

  // Close the modal: X button, clicking the dark background, or Escape key
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
}

// Spinner while GitHub is working
export function showLoading() {
  resultsStatus.textContent = "";
  showOnly("loading");
}

// Friendly error box (works with the Error objects thrown by api.js)
export function showError(error) {
  errorTitle.textContent =
    error && error.type === "rate-limit" ? "GitHub is limiting requests" : "Something went wrong";
  errorMessage.textContent =
    error && error.message ? error.message : "Check your connection and try again.";
  resultsStatus.textContent = "";
  showOnly("error");
}

// "No issues found" box
export function showEmpty() {
  resultsStatus.textContent = "";
  showOnly("empty");
}

// Draws one card per issue inside the results grid.
export function renderIssues(issues, statusText = "") {
  currentIssues = issues;

  resultsStatus.textContent =
    statusText || `Showing ${issues.length} ${issues.length === 1 ? "issue" : "issues"}`;

  if (issues.length === 0) {
    showEmpty();
    return;
  }

  resultsGrid.innerHTML = issues
    .map((issue, index) => {
      // Labels: show at most 4, so long label lists don't break the layout
      const labels = issue.labels.slice(0, 4).map(labelPill).join("");

      return `
        <article class="issue-card">
          <p class="issue-repo">${escapeHtml(getRepoName(issue))}</p>
          <h3 class="issue-title">${escapeHtml(issue.title)}</h3>
          <div class="issue-labels">${labels}</div>
          <p class="issue-snippet">${escapeHtml(makeSnippet(issue.body))}</p>
          <div class="issue-footer">
            <span class="issue-meta">💬 ${issue.comments} · ${formatDate(issue.created_at)}</span>
            <button class="btn-details" data-index="${index}" type="button">Details →</button>
          </div>
        </article>
      `;
    })
    .join(""); // join all card strings into one big HTML string

  showOnly("results");
}

// Fills and opens the popup with the full issue
function openModal(issue) {
  modalRepo.textContent = getRepoName(issue);
  modalTitle.textContent = issue.title;
  modalLabels.innerHTML = issue.labels.map(labelPill).join("");
  modalMeta.textContent =
    `Opened ${formatDate(issue.created_at)} by ${issue.user.login}` +
    ` · 💬 ${issue.comments} comments · 👍 ${issue.reactions.total_count} reactions`;
  modalBody.textContent = markdownToText(issue.body) || "No description provided.";

  // Real GitHub links (open in a new tab thanks to target="_blank" in HTML)
  modalIssueLink.href = issue.html_url;
  modalRepoLink.href = getRepoUrl(issue);

  modal.hidden = false;
  modalClose.focus(); // keyboard users land on the close button
}

function closeModal() {
  modal.hidden = true;
}
