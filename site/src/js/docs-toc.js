/**
 * @module docs-toc
 * @description Dynamic client-side Table of Contents component for documentation pages.
 */

import { ComponentInitializer } from "@Lib/js/core/component.js";
import { Popover } from "@Lib/js/ui/popover.js";

/**
 * Docs TOC Component Initializer
 */
export const initializer = new ComponentInitializer({
  type: "DocsToc",
  baseAttribute: "data-docs-toc"
});

/**
 * Helper to slugify heading text for ID generation
 * @param {String} text
 * @returns {String}
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/**
 * Ensure heading has an ID
 * @param {HTMLElement} heading
 * @param {Number} index
 * @returns {String}
 */
function ensureHeadingId(heading, index) {
  if (!heading.id) {
    const slug = slugify(heading.textContent) || `section-${ index }`;
    heading.id = slug;
  }
  return heading.id;
}

/**
 * Get the currently active context element
 * @returns {HTMLElement|null}
 */
function getActiveContext() {
  const contextSelector = initializer.attributeSelector("context");
  const contexts = Array.from(document.querySelectorAll(contextSelector));

  if (contexts.length > 0) {
    // Find first visible / non-hidden context (for tabbed panels)
    const active = contexts.find(ctx => !ctx.hidden && ctx.offsetParent !== null && !ctx.hasAttribute("hidden"));
    return active || contexts[0];
  }

  return document.getElementById("main") || document.querySelector("main") || document.body;
}

/**
 * Setup a DocsToc instance on the component root element
 * @param {HTMLElement} root
 */
export function setup(root) {
  const trigger = root.querySelector(initializer.attributeSelector("trigger")) || root.querySelector("button");
  const popoverContent = root.querySelector(initializer.attributeSelector("popover")) || root.querySelector(".popover");
  const nav = root.querySelector(initializer.attributeSelector("nav")) || root.querySelector("nav");

  if (!trigger || !popoverContent || !nav) {
    initializer.warn("Missing required elements (trigger, popover, or nav) in DocsToc root.", root);
    return;
  }

  // Initialize popover programmatically
  const placement = root.dataset.docsTocPlacement || "bottom-end";
  const popover = new Popover(
    {
      trigger,
      content: popoverContent,
      anchor: trigger
    },
    {
      clickOutsideCloses: true,
      escapeCloses: true
    },
    {
      placement
    }
  );

  /**
   * Currently tracked headings in active context
   * @type {Array<HTMLElement>}
   */
  let currentHeadings = [];

  /**
   * Currently tracked anchor links in TOC
   * @type {Array<HTMLAnchorElement>}
   */
  let currentLinks = [];

  /**
   * Index of the currently active TOC link
   * @type {Number}
   */
  let currentActiveIndex = -1;

  /**
   * Sets the active TOC link index, ensuring exactly one link is active at all times
   * @param {Number} index
   */
  function setActiveIndex(index) {
    if (index < 0 || index >= currentLinks.length) {
      return;
    }
    if (currentActiveIndex === index) {
      return;
    }
    currentActiveIndex = index;
    currentLinks.forEach((link, i) => {
      link.classList.toggle("is-active", i === index);
    });
  }

  /**
   * Calculates the currently active heading based on viewport scroll position
   */
  function updateActiveSection() {
    if (currentHeadings.length === 0 || currentLinks.length === 0) {
      return;
    }

    const headerOffset = 110; // Sticky header height (~72px) + buffer
    const scrollY = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight;
    const clientHeight = window.innerHeight;
    const isBottom = scrollY + clientHeight >= scrollHeight - 30;

    // If scrolled to the bottom of the page, activate the last heading
    if (isBottom) {
      setActiveIndex(currentHeadings.length - 1);
      return;
    }

    // Find the last heading whose top has reached or passed the header offset
    let activeIndex = 0;
    for (let i = 0; i < currentHeadings.length; i++) {
      const top = currentHeadings[i].getBoundingClientRect().top;
      if (top <= headerOffset) {
        activeIndex = i;
      } else {
        break;
      }
    }

    setActiveIndex(activeIndex);
  }

  /**
   * Throttled scroll listener using requestAnimationFrame
   */
  let scrollTicking = false;
  function onScroll() {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateActiveSection();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /**
   * Rebuilds TOC list based on active context
   */
  function updateToc() {
    const context = getActiveContext();
    if (!context) {
      root.hidden = true;
      nav.innerHTML = "";
      currentHeadings = [];
      currentLinks = [];
      currentActiveIndex = -1;
      return;
    }

    // Query headings within context, excluding anything tagged with data-toc-exclude or inside demos
    const rawHeadings = Array.from(context.querySelectorAll("h2, h3"));
    const headings = rawHeadings.filter(h => {
      if (h.hasAttribute("data-toc-exclude") || h.closest("[data-toc-exclude]")) {
        return false;
      }
      if (h.closest(".live-demo__preview") || h.closest(".demo-preview__rendered")) {
        return false;
      }
      return h.textContent.trim().length > 0;
    });

    // If fewer than 2 headings, hide the TOC FAB button
    if (headings.length < 2) {
      root.hidden = true;
      nav.innerHTML = "";
      popover.close();
      currentHeadings = [];
      currentLinks = [];
      currentActiveIndex = -1;
      return;
    }

    root.hidden = false;
    currentHeadings = headings;
    currentLinks = [];
    currentActiveIndex = -1;

    const ol = document.createElement("ol");
    let currentH2Li = null;
    let currentH3Ol = null;

    headings.forEach((heading, index) => {
      ensureHeadingId(heading, index);

      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${ heading.id }`;
      link.textContent = heading.textContent.trim();

      // Close popover when user selects a link
      link.addEventListener("click", () => {
        setActiveIndex(index);
        popover.close();
      });

      currentLinks.push(link);

      const tagName = heading.tagName.toLowerCase();
      if (tagName === "h2") {
        li.appendChild(link);
        ol.appendChild(li);
        currentH2Li = li;
        currentH3Ol = null;
      } else if (tagName === "h3") {
        if (currentH2Li) {
          if (!currentH3Ol) {
            currentH3Ol = document.createElement("ol");
            currentH2Li.appendChild(currentH3Ol);
          }
          li.appendChild(link);
          currentH3Ol.appendChild(li);
        } else {
          li.appendChild(link);
          ol.appendChild(li);
        }
      }
    });

    nav.innerHTML = "";
    nav.appendChild(ol);

    // Immediately calculate and set the active section
    updateActiveSection();
  }

  // Initial build
  updateToc();

  // Listen for tab switching to rebuild TOC for active panel
  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[role=\"tab\"]");
    if (tab) {
      setTimeout(() => {
        updateToc();
      }, 50);
    }
  });

  // Watch for tab panel visibility changes (e.g. hidden attribute toggles)
  const panels = document.querySelectorAll("[role=\"tabpanel\"]");
  if (panels.length > 0) {
    const panelObserver = new MutationObserver(() => {
      updateToc();
    });
    panels.forEach(p => {
      panelObserver.observe(p, { attributes: true, attributeFilter: ["hidden"] });
    });
  }

  // Handle hash change / manual navigation
  window.addEventListener("hashchange", () => {
    setTimeout(() => {
      updateToc();
    }, 50);
  });
}

/**
 * Initialize DocsToc on the page
 */
export function init() {
  initializer.init({
    setup({ element, initialize }) {
      setup(element);
      initialize();
    }
  });
}
