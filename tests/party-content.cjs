const assert = require("node:assert/strict");
const { buildSync } = require("esbuild");
const data = {};
const code = buildSync({
  entryPoints: ["party/data.ts"],
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
new Function("module", code)(data);
const { people, movies, bank } = data.exports;
function check(items) {
  const keys = items.map((x) => x.toLowerCase().replace(/[^a-z0-9]/g, ""));
  assert(keys.every(Boolean));
  assert.equal(new Set(keys).size, items.length, "Duplicate entry");
}
check(people);
assert.equal(people.length, 1000);
check(movies.flat());
assert.equal(movies.length, 6);
const packs = Object.values(bank);
assert.equal(packs.length, 6);
for (const pack of packs) {
  assert(pack.length >= 30 && pack.length % 3 === 0);
  assert(pack.every((entry) => /^[^|<>]+\|[^|<>]+$/.test(entry)));
}
check(packs.flat().map((s) => s.split("|")[0]));
console.log(
  people.length,
  "people,",
  movies.flat().length,
  "movies,",
  packs.flat().length,
  "questions",
);
