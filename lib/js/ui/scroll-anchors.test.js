import { describe, it, expect, vi, beforeEach } from "vitest";
import { ScrollAnchors } from "./scroll-anchors.js";

describe("ScrollAnchors", () => {
  let root;
  let targets;
  let remotes;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="demo-scroll-anchors">
        <nav id="remotes-nav">
          <a id="remote-1" href="#section-intro" data-ulu-scroll-anchors-remote>Intro</a>
          <a id="remote-2" href="#section-features" data-ulu-scroll-anchors-remote>Features</a>
          <a id="remote-3" href="#section-conclusion" data-ulu-scroll-anchors-remote>Conclusion</a>
        </nav>
        <div id="viewport">
          <section id="section-intro" data-ulu-scroll-anchors-target>Intro Section</section>
          <section id="section-features" data-ulu-scroll-anchors-target>Features Section</section>
          <section id="section-conclusion" data-ulu-scroll-anchors-target>Conclusion Section</section>
        </div>
      </div>
    `;

    root = document.getElementById("demo-scroll-anchors");
    targets = [
      document.getElementById("section-intro"),
      document.getElementById("section-features"),
      document.getElementById("section-conclusion")
    ];
    remotes = [
      document.getElementById("remote-1"),
      document.getElementById("remote-2"),
      document.getElementById("remote-3")
    ];
  });

  it("should discover sections and remotes correctly", () => {
    const anchors = new ScrollAnchors(root);

    expect(anchors.sections.length).toBe(3);
    expect(anchors.sections[0].id).toBe("section-intro");
    expect(anchors.sections[1].id).toBe("section-features");
    expect(anchors.sections[2].id).toBe("section-conclusion");

    const discoveredRemotes = anchors.getRemotes();
    expect(discoveredRemotes.length).toBe(3);

    anchors.destroy();
  });

  it("should resolve remote target IDs via href or data attributes", () => {
    const anchors = new ScrollAnchors(root);

    expect(anchors.getRemoteTargetId(remotes[0])).toBe("section-intro");
    expect(anchors.getRemoteTargetId(remotes[1])).toBe("section-features");
    expect(anchors.getRemoteTargetId(remotes[2])).toBe("section-conclusion");

    anchors.destroy();
  });

  it("should update active state on remotes when a section is activated", () => {
    const onChange = vi.fn();
    const anchors = new ScrollAnchors(root, { onChange });

    // Activate Section 2
    anchors.setSectionActive(anchors.sections[1]);

    expect(anchors.sections[1].active).toBe(true);
    expect(anchors.sections[0].active).toBe(false);

    expect(remotes[1].classList.contains("is-active")).toBe(true);
    expect(remotes[0].classList.contains("is-active")).toBe(false);
    expect(remotes[2].classList.contains("is-active")).toBe(false);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].section.id).toBe("section-features");

    anchors.destroy();
  });

  it("should deactivate all sections and remotes on deactivateAll", () => {
    const anchors = new ScrollAnchors(root);

    anchors.setSectionActive(anchors.sections[0]);
    expect(remotes[0].classList.contains("is-active")).toBe(true);

    anchors.deactivateAll();
    expect(anchors.sections.some(s => s.active)).toBe(false);
    expect(remotes[0].classList.contains("is-active")).toBe(false);

    anchors.destroy();
  });

  it("should clean up event listeners and state on destroy", () => {
    const anchors = new ScrollAnchors(root);
    anchors.setSectionActive(anchors.sections[0]);

    anchors.destroy();

    expect(remotes[0].classList.contains("is-active")).toBe(false);
    expect(anchors.observer).toBeNull();
  });
});

