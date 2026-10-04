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