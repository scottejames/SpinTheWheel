// Tests for the pure logic block in index.html. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const block = html.split("/* LOGIC START")[1].split("/* LOGIC END */")[0].replace(/^[^\n]*\n/, "");
const Logic = new Function(block + "\nreturn Logic;")();

// Deterministic 32-bit random source for repeatable tests.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; return (s >>>= 0); };
}

test("parseNames trims, drops blanks and keeps duplicates", () => {
  assert.deepEqual(Logic.parseNames(" Amara \n\nBen\r\nChloe\nChloe\n   \nMary  Jane"),
    ["Amara", "Ben", "Chloe", "Chloe", "Mary Jane"]);
});

test("parseNames shortens very long names", () => {
  assert.equal(Logic.parseNames("x".repeat(60))[0].length, Logic.MAX_NAME);
});

test("buildSeats gives one seat per entry, duplicates included", () => {
  const seats = Logic.buildSeats(["A", "B", "B"], ["🐶", "🐱", "🐰"], seeded(1));
  assert.deepEqual(seats.map(s => s.name), ["A", "B", "B"]);
  assert.equal(new Set(seats.map(s => s.animal)).size, 3, "neighbours get different animals");
});

test("buildSeats reuses animals when there are more names than animals", () => {
  const seats = Logic.buildSeats(["A", "B", "C", "D", "E"], ["🐶", "🐱"], seeded(2));
  assert.equal(seats.length, 5);
  assert.ok(seats.every(s => s.animal === "🐶" || s.animal === "🐱"));
});

test("the wheel always stops on the chosen seat", () => {
  const rand = seeded(3);
  for (const n of [1, 2, 3, 5, 7, 30, 61]) {
    let current = 0;
    for (let k = 0; k < 200; k++) {
      const index = Logic.randomInt(n, rand);
      const offset = Logic.randomInt(1000, rand) / 1000 - 0.5;
      const to = Logic.targetRotation(current, index, n, 5, offset);
      assert.ok(to >= current + 5 * 360, "spins forward at least the full turns");
      assert.ok(to < current + 6 * 360, "and no more than one extra turn");
      assert.equal(Logic.seatAtPointer(to, n), index, `n=${n} index=${index}`);
      current = ((to % 360) + 360) % 360;
    }
  }
});

test("randomInt is fair: every seat gets picked about equally", () => {
  const rand = seeded(4), n = 7, draws = 70000, counts = Array(n).fill(0);
  for (let i = 0; i < draws; i++) counts[Logic.randomInt(n, rand)]++;
  for (const c of counts) assert.ok(Math.abs(c - draws / n) < draws / n * 0.05, `count ${c}`);
});

test("removing the winner takes off only that seat, not other seats with the same name", () => {
  const seats = [{ name: "Ben" }, { name: "Chloe" }, { name: "Ben" }];
  assert.deepEqual(Logic.removeSeat(seats, 0).map(s => s.name), ["Chloe", "Ben"]);
});
