// reads enums.json and writes index.js (cjs), index.mjs (esm), index.d.ts
const fs = require("fs");
const path = require("path");
const { enums, groups } = require("../enums.json");

const root = path.join(__dirname, "..");
const snake = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();
const pascal = (s) => s.toLowerCase().split("_").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
const q = (v) => JSON.stringify(v);
const header = "// AUTO-GENERATED from enums.json. Do not edit. Run: npm run build\n";

const objLiteral = (vals) => `{ ${vals.map((v) => `${/^[A-Za-z_]\w*$/.test(v) ? v : q(v)}: ${q(v)}`).join(", ")} }`;

let cjs = header + '"use strict";\n';
let esm = header;
let dts = header;
const names = [];

for (const [name, vals] of Object.entries(enums)) {
  const list = `${snake(name)}_LIST`;
  cjs += `const ${name} = Object.freeze(${objLiteral(vals)});\nconst ${list} = Object.freeze([${vals.map(q).join(", ")}]);\n`;
  esm += `export const ${name} = Object.freeze(${objLiteral(vals)});\nexport const ${list} = Object.freeze([${vals.map(q).join(", ")}]);\n`;
  dts += `export declare const ${name}: { readonly ${vals.map((v) => `${/^[A-Za-z_]\w*$/.test(v) ? v : q(v)}: ${q(v)}`).join("; readonly ")} };\n`;
  dts += `export type ${name} = (typeof ${name})[keyof typeof ${name}];\n`;
  dts += `export declare const ${list}: readonly [${vals.map(q).join(", ")}];\n`;
  names.push(name, list);
}
for (const [name, vals] of Object.entries(groups)) {
  cjs += `const ${name} = Object.freeze([${vals.map(q).join(", ")}]);\n`;
  esm += `export const ${name} = Object.freeze([${vals.map(q).join(", ")}]);\n`;
  dts += `export declare const ${name}: readonly [${vals.map(q).join(", ")}];\n`;
  dts += `export type ${pascal(name)} = (typeof ${name})[number];\n`;
  names.push(name);
}
cjs += `\nmodule.exports = { ${names.join(", ")} };\n`;

fs.writeFileSync(path.join(root, "index.js"), cjs);
fs.writeFileSync(path.join(root, "index.mjs"), esm);
fs.writeFileSync(path.join(root, "index.d.ts"), dts);
console.log("built:", Object.keys(enums).length, "enums,", Object.keys(groups).length, "groups");
