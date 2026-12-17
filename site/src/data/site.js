import fs from "fs";
import path from "path";

const pkgPath = path.resolve("./package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

export const meta = {
  title: "Ulu",
  subtitle: "Frontend",
  version: pkg.version,
  url: "https://jscherbe.github.io/frontend/",
  description: "Modular Sass Theming Library",
  author: {
    name: "Joseph Scherben (Informatics Studio)",
    email: "jscherbe@gmail.com",
    url: "https://github.com/Jscherbe"
  }
};

export const moduleStatus = {
  // Show badges for current minor + N previous minor versions (derived from package.json version)
  // e.g. on 0.8.x: minorRange 2 => >= 0.6.0, minorRange 1 => >= 0.7.0, minorRange 0 => >= 0.8.0
  new: {
    minorRange: 2,
    minVersion: null // Optional explicit override (e.g. "0.6.0")
  },
  updated: {
    minorRange: 1,
    minVersion: null // Optional explicit override
  }
};