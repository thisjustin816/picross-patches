// US=us.gb PICROSS2=translated.gb JAPAN=japan.gb node --test tests/*.test.mjs
// Applies each patch to its ROM, and makes the Restoration with the page's own code.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join as path } from "node:path";
import { test } from "node:test";
import { COLLECTION } from "../docs/collection.js";
import { applyBps, build, identify } from "../docs/convert.js";
import { assemble } from "../docs/restoration.js";

const { US, JAPAN, PICROSS2 } = process.env;
const here = (...parts) => path(import.meta.dirname, "..", ...parts);
const read = (file) => new Uint8Array(readFileSync(file));
const sha1 = (bytes) => createHash("sha1").update(bytes).digest("hex");
const restoration = read(here("docs", COLLECTION.patch));

function applyIps(patch, rom) {
  const out = Uint8Array.from(rom), view = new DataView(patch.buffer, patch.byteOffset);
  let at = 5;
  while (at < patch.length - 3) {
    const offset = (patch[at] << 16) | view.getUint16(at + 1), size = view.getUint16(at + 3);
    at += 5;
    if (size) {
      out.set(patch.subarray(at, at + size), offset);
      at += size;
    } else {
      out.fill(patch[at + 2], offset, offset + view.getUint16(at));
      at += 3;
    }
  }
  return out;
}

test("the US patches give the documented game", { skip: !US }, () => {
  const rom = read(US), expected = "80e35b8daa48cb5de77b14843df24029c93c644d";
  assert.equal(sha1(applyBps(read(here("patches/Marios-Picross-US.bps")), rom)), expected);
  assert.equal(sha1(applyIps(read(here("patches/Marios-Picross-US.ips")), rom)), expected);
});

test("the Picross 2 patch gives the documented game", { skip: !PICROSS2 }, () => {
  const rom = applyIps(read(here("patches/Picross2-English-addendum.ips")), read(PICROSS2));
  assert.equal(sha1(rom), "2efd133b1f470f9ec609534c56fa603f718254bc");
});

test("the page makes the documented Restoration", { skip: !(US && JAPAN) }, async () => {
  const roms = {};
  for (const bytes of [read(US), read(JAPAN)]) roms[(await identify(bytes, COLLECTION)).game.id] = bytes;
  assert.equal(sha1(await build(restoration, COLLECTION, roms)), "5b9796fb97446f6a108af0aaa9c0d43bd0743534");
});

test("the page's code fits the US game with blank puzzles", { skip: !US }, () => {
  const patch = JSON.parse(new TextDecoder().decode(restoration)), blank = new Uint8Array(32).fill(15, 30);
  assert.equal(assemble(patch, read(US), patch.puzzles.map(() => blank)).length, 0x40000);
});
