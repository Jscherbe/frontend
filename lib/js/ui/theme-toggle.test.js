import { describe, it, expect, vi, beforeEach } from "vitest";
import { setupToggle } from "./theme-toggle.js";

describe("ThemeToggle", () => {
  let toggle;
  let target;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="target-element">
        <button id="theme-btn">
          <span data-ulu-theme-toggle-label>Theme</span>
          <span data-ulu-theme-toggle-icon></span>
        </button>
      </div>
    `;

    toggle = document.getElementById("theme-btn");
    target = document.getElementById("target-element");
  });

  it("should initialize target element with initial theme class and state", () => {
    setupToggle(toggle, {
      target: "#target-element",
      initialState: "light",
      savePreference: false
    });

    expect(target.classList.contains("theme-light")).toBe(true);
    expect(target.dataset.uluThemeToggleState).toBe("light");
  });

  it("should cycle through themes on click and call onChange", () => {
    const onChange = vi.fn();
    setupToggle(toggle, {
      target: "#target-element",
      initialState: "light",
      savePreference: false,
      onChange
    });

    // First click switches to dark
    toggle.click();
    expect(target.classList.contains("theme-dark")).toBe(true);
    expect(target.classList.contains("theme-light")).toBe(false);
    expect(target.dataset.uluThemeToggleState).toBe("dark");
    expect(onChange).toHaveBeenCalledTimes(2); // 1 initial + 1 toggle

    // Second click switches back to light
    toggle.click();
    expect(target.classList.contains("theme-light")).toBe(true);
    expect(target.classList.contains("theme-dark")).toBe(false);
    expect(target.dataset.uluThemeToggleState).toBe("light");
  });
});

