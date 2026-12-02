/**
 * Lightweight client-side documentation search inside the Ulu search modal.
 * Loads /search-index.json lazily on first open and supports Cmd/Ctrl+K.
 */

let cachedItems = null;
let loadPromise = null;

/**
 * Escapes HTML special characters for safe rendering
 * @param {String} str
 * @returns {String}
 */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Resolves a root-relative item URL against the site's base URL (e.g. "/" or "/frontend/")
 * @param {String} baseUrl
 * @param {String} itemUrl
 * @returns {String}
 */
function resolveUrl(baseUrl, itemUrl) {
  const cleanBase = (baseUrl || "/").replace(/\/+$/, "");
  const cleanItem = (itemUrl || "/").replace(/^\/+/, "");
  return `${ cleanBase }/${ cleanItem }`;
}

/**
 * Scores a search index item against query tokens
 * @param {Object} item
 * @param {String} rawQuery
 * @param {Array<String>} tokens
 * @returns {Number}
 */
function scoreItem(item, rawQuery, tokens) {
  const title = (item.title || "").toLowerCase();
  const code = (item.code || "").toLowerCase();
  const keywords = (item.keywords || "").toLowerCase();
  const desc = (item.description || "").toLowerCase();
  const group = (item.group || "").toLowerCase();
  const haystack = `${ title } ${ code } ${ keywords } ${ desc } ${ group }`;

  for (const token of tokens) {
    if (!haystack.includes(token)) {
      return 0;
    }
  }

  let score = 10;
  if (title === rawQuery || code === rawQuery) {
    score += 100;
  } else if (title.startsWith(rawQuery) || code.startsWith(rawQuery)) {
    score += 60;
  } else if (title.includes(rawQuery) || code.includes(rawQuery)) {
    score += 40;
  } else if (keywords.includes(rawQuery)) {
    score += 20;
  }

  for (const token of tokens) {
    if (title.includes(token)) score += 12;
    if (code.includes(token)) score += 10;
    if (keywords.includes(token)) score += 5;
  }

  return score;
}

/**
 * Initializes the header search modal and Cmd/Ctrl+K shortcut
 */
export function init() {
  const container = document.querySelector("[data-site-search]");
  if (!container) return;

  const input = container.querySelector("[data-site-search-input]");
  const resultsEl = container.querySelector("[data-site-search-results]");
  const statusEl = container.querySelector("[data-site-search-status]");
  const indexUrl = container.dataset.searchIndex || "/search-index.json";
  const baseUrl = container.dataset.baseUrl || "/";

  if (!input || !resultsEl || !statusEl) return;

  let activeIndex = -1;

  const loadIndex = async () => {
    if (cachedItems) return cachedItems;
    if (!loadPromise) {
      statusEl.textContent = "Loading search index...";
      loadPromise = fetch(indexUrl)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${ res.status }`);
          return res.json();
        })
        .then(data => {
          cachedItems = Array.isArray(data) ? data : [];
          return cachedItems;
        })
        .catch(() => {
          loadPromise = null;
          statusEl.textContent = "Unable to load search index.";
          return [];
        });
    }
    return loadPromise;
  };

  const updateActiveSelection = (nextIndex) => {
    const links = resultsEl.querySelectorAll("a.site-search__result-link");
    if (links.length === 0) {
      activeIndex = -1;
      return;
    }
    activeIndex = (nextIndex + links.length) % links.length;
    links.forEach((link, idx) => {
      link.classList.toggle("is-active", idx === activeIndex);
      if (idx === activeIndex) {
        link.scrollIntoView({ block: "nearest" });
      }
    });
  };

  const renderResults = (query) => {
    if (!cachedItems) return;
    const raw = query.trim().toLowerCase();
    activeIndex = -1;

    if (!raw) {
      resultsEl.innerHTML = "";
      statusEl.textContent = "Type to search components, Sass modules (e.g. ulu.component-modal-set), JS exports, or guides.";
      return;
    }

    const tokens = raw.split(/\s+/).filter(Boolean);
    const matches = cachedItems
      .map(item => ({ item, score: scoreItem(item, raw, tokens) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
      .slice(0, 15);

    if (matches.length === 0) {
      resultsEl.innerHTML = "";
      statusEl.textContent = `No results for "${ query.trim() }".`;
      return;
    }

    statusEl.textContent = `Showing ${ matches.length } result${ matches.length === 1 ? "" : "s" }`;
    resultsEl.innerHTML = matches.map(({ item }) => {
      const href = resolveUrl(baseUrl, item.url);
      const codeTag = item.code
        ? `<code class="site-search__result-code">${ escapeHtml(item.code) }</code>`
        : "";
      const desc = item.description
        ? `<span class="site-search__result-desc type-small type-light">${ escapeHtml(item.description) }</span>`
        : "";
      return [
        `<li class="site-search__result" role="option">`,
        `<a class="site-search__result-link" href="${ escapeHtml(href) }">`,
        `<span class="site-search__result-top">`,
        `<strong class="site-search__result-title">${ escapeHtml(item.title) }</strong>`,
        codeTag,
        `<span class="tag tag--small tag--subtle site-search__result-group">${ escapeHtml(item.group) }</span>`,
        `</span>`,
        desc,
        `</a>`,
        `</li>`
      ].join("");
    }).join("");
  };

  const openSearchModal = () => {
    const trigger = document.querySelector("[data-ulu-dialog-trigger=\"site-search-modal\"]");
    if (trigger) {
      trigger.click();
    } else {
      const dialog = document.querySelector("dialog#site-search-modal");
      if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
        dialog.showModal();
      }
    }
    loadIndex().then(() => renderResults(input.value));
    setTimeout(() => {
      input.focus();
      input.select();
    }, 30);
  };

  // Trigger click loads index and focuses input
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-ulu-dialog-trigger=\"site-search-modal\"]")) {
      loadIndex().then(() => renderResults(input.value));
      setTimeout(() => {
        input.focus();
      }, 40);
    }
    if (event.target.closest(".site-search__result-link")) {
      const dialog = document.querySelector("dialog#site-search-modal[open]");
      if (dialog && typeof dialog.close === "function") {
        dialog.close();
      }
    }
  });

  // Cmd+K / Ctrl+K shortcut
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      const dialog = document.querySelector("dialog#site-search-modal[open]");
      if (dialog && typeof dialog.close === "function") {
        dialog.close();
      } else {
        openSearchModal();
      }
    }
  });

  input.addEventListener("input", () => {
    if (!cachedItems) {
      loadIndex().then(() => renderResults(input.value));
    } else {
      renderResults(input.value);
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      updateActiveSelection(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      updateActiveSelection(activeIndex <= 0 ? -1 : activeIndex - 1);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      const activeLink = resultsEl.querySelectorAll("a.site-search__result-link")[activeIndex];
      if (activeLink) {
        event.preventDefault();
        activeLink.click();
      }
    }
  });
}
