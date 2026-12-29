// api.js — talks to the GitHub API and brings back issues for us.

// The GitHub search endpoint. We just add ?q=... at the end with our search terms.
const SEARCH_URL = "https://api.github.com/search/issues";

// How many issues to ask for in one request (GitHub allows up to 100).
const RESULTS_PER_PAGE = 20;

// Search GitHub for open issues that match our filters.
// Returns an array of issue objects (or throws an error the UI can show).
export async function searchIssues({
  keyword = "", // free text like "docs" or "button"
  label = "good first issue", // e.g. "good first issue", "help wanted"
  language = "", // e.g. "python", "javascript"
  sort = "created", // "created" | "comments" | "reactions"
} = {}) {
  // Build the search query one piece at a time.
  // is:issue  → only real issues (never pull requests)
  // state:open → only issues that are still open
  const queryParts = ["is:issue", "state:open"];

  if (label) {
    // Labels can contain spaces, so wrap them in quotes: label:"good first issue"
    queryParts.push(`label:"${label}"`);
  }

  if (language) {
    // language:python → only issues from repos written in Python
    queryParts.push(`language:${language}`);
  }

  if (keyword.trim()) {
    // Whatever the user typed becomes free-text search terms
    queryParts.push(keyword.trim());
  }

  // URLSearchParams safely turns our object into ?q=...&sort=...&order=...
  // (It handles spaces and special characters for us.)
  const params = new URLSearchParams({
    q: queryParts.join(" "), // join pieces with spaces: 'is:issue state:open label:"good first issue"'
    sort,
    order: "desc", // descending = newest / highest count first
    per_page: String(RESULTS_PER_PAGE),
    page: "1",
  });

  let response;

  try {
    // Ask GitHub for the data. fetch() returns a promise, so we "await" it.
    response = await fetch(`${SEARCH_URL}?${params}`);
  } catch (networkError) {
    // fetch() only fails here if there is no internet connection
    const error = new Error("Could not reach GitHub. Check your internet connection.");
    error.type = "network";
    throw error;
  }

  // Handle "bad" responses from GitHub
  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      // 403/429 usually means: too many requests. Guests get 10 searches per minute.
      const error = new Error(
        "GitHub is limiting requests right now (about 10 searches per minute for guests). Wait a minute and try again."
      );
      error.type = "rate-limit";
      throw error;
    }

    // Anything else (e.g. a bad query) lands here
    const error = new Error("GitHub returned an error. Please try again.");
    error.type = "api";
    throw error;
  }

  // response.json() also returns a promise → await it.
  // The result looks like: { total_count: 1234, items: [issue1, issue2, ...] }
  const data = await response.json();

  // Safety net: GitHub occasionally sneaks pull requests into results,
  // so we keep only real issues (objects without a "pull_request" key).
  return data.items.filter((issue) => !issue.pull_request);
}

// The API gives us the repo as an URL like:
//   https://api.github.com/repos/facebook/react
// We just want the friendly name: facebook/react
export function getRepoName(issue) {
  return issue.repository_url.replace("https://api.github.com/repos/", "");
}

// Turn the API's repo URL (api.github.com/...) into the page humans visit (github.com/...)
export function getRepoUrl(issue) {
  return issue.repository_url.replace("https://api.github.com/", "https://github.com/");
}
