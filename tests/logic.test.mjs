// Tests for the pure logic block in public/index.html. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const block = html.split("/* LOGIC START")[1].split("/* LOGIC END */")[0].replace(/^[^\n]*\n/, "");
const Logic = new Function(block + "\nreturn Logic;")();

// Deterministic 32-bit random source for repeatable tests.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; return (s >>>= 0); };
}
const plain = list => list.map(e => `${e.name}:${e.count}`);

test("a number after a name gives that many entries, in all the ways a teacher might type it", () => {
  const got = Logic.parseEntries("Amara 20\nBen x3\nChloe ×4\nDev*2\nEsme X 5\nFinn\n\n  Grace   7  ");
  assert.deepEqual(plain(got), ["Amara:20", "Ben:3", "Chloe:4", "Dev:2", "Esme:5", "Finn:1", "Grace:7"]);
});

test("names ending in x are not mistaken for counts", () => {
  assert.deepEqual(plain(Logic.parseEntries("Max 3\nAlex\nRex x2\nFelix")), ["Max:3", "Alex:1", "Rex:2", "Felix:1"]);
});

test("a name on several lines adds up, whatever the capitals", () => {
  assert.deepEqual(plain(Logic.parseEntries("Chloe\nBen 2\nchloe\nCHLOE 3")), ["Chloe:5", "Ben:2"]);
});

test("zero entries leaves a student off; long names and huge counts are capped", () => {
  const got = Logic.parseEntries("Ben 0\n" + "y".repeat(60) + " 5000");
  assert.equal(got.length, 1);
  assert.equal(got[0].name.length, Logic.MAX_NAME);
  assert.equal(got[0].count, Logic.MAX_COUNT);
});

test("buildRiders gives one rider per student with different animals for neighbours", () => {
  const riders = Logic.buildRiders([{ name: "A", count: 20 }, { name: "B", count: 1 }, { name: "C", count: 2 }], ["🐶", "🐱", "🐰"], seeded(1));
  assert.deepEqual(riders.map(r => r.count), [20, 1, 2]);
  assert.equal(new Set(riders.map(r => r.animal)).size, 3);
});

test("saved data from the first version turns into riders with counts", () => {
  const old = [{ name: "Chloe", animal: "🐸" }, { name: "Ben", animal: "🐶" }, { name: "Chloe", animal: "🐱" }];
  assert.deepEqual(Logic.ridersFromOldSeats(old), [{ name: "Chloe", count: 2, animal: "🐸" }, { name: "Ben", count: 1, animal: "🐶" }]);
  assert.deepEqual(Logic.ridersFromOldSeats(null), []);
});

test("seat sizes grow with entries, add up to a full circle and never drop below the minimum", () => {
  const counts = [20, 1, 1, 1, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const sizes = Logic.seatSizes(counts, 8);
  assert.ok(Math.abs(sizes.reduce((t, s) => t + s, 0) - 360) < 1e-9);
  assert.ok(sizes.every(s => s >= 8 - 1e-9));
  assert.ok(sizes[0] > sizes[4] && sizes[4] > sizes[1], "more entries, bigger seat");
  assert.ok(Math.abs(sizes[0] / sizes[4] - 4) < 1e-9, "unclamped seats keep their proportions");
  assert.deepEqual(Logic.seatSizes([3, 3, 3], 8), [120, 120, 120]);
  assert.deepEqual(Logic.seatSizes([1, 1000], 400), [180, 180], "minimum never exceeds an equal share");
});

test("the wheel always stops inside the chosen seat", () => {
  const rand = seeded(3);
  for (const counts of [[1], [1, 1], [20, 1, 1], [1, 2, 3, 4, 5, 6, 7], Array.from({ length: 30 }, (_, i) => (i % 5 === 0 ? 20 : 1))]) {
    const sizes = Logic.seatSizes(counts, 8);
    let current = 0;
    for (let k = 0; k < 200; k++) {
      const index = Logic.randomInt(counts.length, rand);
      const offset = Logic.randomInt(1000, rand) / 1000 - 0.5;
      const to = Logic.targetRotation(current, index, sizes, 5, offset);
      assert.ok(to >= current + 5 * 360 && to < current + 6 * 360, "five full turns plus less than one");
      assert.equal(Logic.seatAtPointer(to, sizes), index, `counts=${counts} index=${index}`);
      current = ((to % 360) + 360) % 360;
    }
  }
});

test("the pick is weighted exactly by entries: 20 entries is 20 times as likely as 1", () => {
  const rand = seeded(4), counts = [20, 1, 4], total = 25, draws = 250000, hits = [0, 0, 0];
  for (let i = 0; i < draws; i++) hits[Logic.pickWeighted(counts, rand)]++;
  counts.forEach((c, i) => {
    const expected = draws * c / total;
    assert.ok(Math.abs(hits[i] - expected) < expected * 0.05, `seat ${i}: ${hits[i]} vs ${expected}`);
  });
});

test("randomInt is fair", () => {
  const rand = seeded(5), n = 7, draws = 70000, counts = Array(n).fill(0);
  for (let i = 0; i < draws; i++) counts[Logic.randomInt(n, rand)]++;
  for (const c of counts) assert.ok(Math.abs(c - draws / n) < draws / n * 0.05, `count ${c}`);
});

const riders = [{ name: "Amara", count: 20 }, { name: "Ben", count: 1 }, { name: "Chloe", count: 2 }];

test("'Use up one entry': the badge goes from ×20 to ×19 and they stay on", () => {
  assert.deepEqual(plain(Logic.afterPick(riders, 0, "use")), ["Amara:19", "Ben:1", "Chloe:2"]);
});

test("'Use up one entry': someone on ×1 leaves", () => {
  assert.deepEqual(plain(Logic.afterPick(riders, 1, "use")), ["Amara:20", "Chloe:2"]);
});

test("'Get off': the student leaves with all their entries", () => {
  assert.deepEqual(plain(Logic.afterPick(riders, 0, "off")), ["Ben:1", "Chloe:2"]);
});

test("'Do nothing': nobody changes", () => {
  assert.deepEqual(plain(Logic.afterPick(riders, 0, "none")), ["Amara:20", "Ben:1", "Chloe:2"]);
  assert.equal(riders[0].count, 20, "the original list is never changed in place");
});
