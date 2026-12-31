// Makes the logo of the title from the US ROM.
//
// On a Super Game Boy the logo is part of the border, over the game's own picture. This
// reads the border, the title, and their colors from the ROM, and fits the cells with the
// logo to four background palettes and five sprites. Nothing of the logo is kept here.
import { pack, unpack } from "./picture.js";

const BORDER = 0x10010; // tiles, 4096 bytes, a packet of 16, and 4096 more
const MAP = 0x12030; // the border's map, and its palettes 2048 bytes later
const TILES = 0x22800; // the title's tiles from $80, then from $00
const TITLE = 0x2e800; // its map, 32 cells to a line
const COLORS = 0xc740 + 8 * 0xb0; // five steps of its four palettes
const FILE = 0xc040 + 90 * 16; // the palette of each cell
const SPRITES = ["7,2", "8,2", "9,2", "10,2", "6,7"]; // cells where the logo touches Mario's nose
const EYE = ["6,8", "6,9", "6,10"]; // cells the winking eye passes behind
// The colors of the four palettes and of the sprites: their places in the border's first
// palette, or 16 more in its second. -2 is the third color of the title's first palette.
const PALETTES = [[12, 2, 15, 0], [24, 21, 22, 23], [12, -2, 11, 0], [2, 15, 22, 23]];
const SPRITE = [0, 15, 2, 23];
const FOUR = [0, 1, 2, 3], SHIFTS = [0, 5, 10];

const sum = (values) => values.reduce((total, value) => total + value, 0);
// The first of the items with the lowest score.
const best = (items, score) => {
  const scores = items.map(score);
  return items[scores.indexOf(Math.min(...scores))];
};
const rgb = (color) => SHIFTS.map((s) => (color >> s & 31) << 3 | (color >> s & 31) >> 2);
function apart(a, b) {
  const [first, second] = [rgb(a), rgb(b)];
  return sum([6, 12, 3].map((weight, i) => weight * (first[i] - second[i]) ** 2));
}
const near = (color, colors) => best([...colors.keys()], (i) => apart(color, colors[i]));
const far = (cell, colors) => sum(Array.from(cell, (color) => Math.min(...colors.map((one) => apart(color, one)))));

export function makeLogo(rom) {
  const word = (at) => rom[at] | rom[at + 1] << 8;
  const color = (n) => word(n < 0 ? COLORS + 8 * 16 - 2 * n : MAP + 0x800 + 2 * n);

  function border(y, x) { // the color of each pixel over a cell of the screen, or null
    const value = word(MAP + 2 * (32 * (y + 5) + x + 6));
    let at = BORDER + 32 * (value & 255);
    if (at >= BORDER + 0x1000) at += 16;
    return Array.from({ length: 64 }, (_, i) => {
      const row = 2 * ((i >> 3) ^ 7 * (value >> 15)), bit = 7 - (i % 8 ^ 7 * (value >> 14 & 1));
      const n = sum([0, 1, 16, 17].map((offset, plane) => (rom[at + row + offset] >> bit & 1) << plane));
      return n ? word(MAP + 0x800 + 32 * (value >> 10 & 3) + 2 * n) : null;
    });
  }
  function screen(y, x) { // the title's own tile, and the shades of its pixels
    const number = rom[TITLE + 32 * y + x], at = TILES + 16 * (number ^ 0x80);
    return [number, [...unpack(rom.subarray(at, at + 16))]];
  }

  const own = FOUR.map((k) => FOUR.map((n) => word(COLORS + 8 * (16 + (n ? k : 0)) + 2 * n)));
  const game = new Map(FOUR.flatMap((k) => FOUR.map((n) => [own[k][n], [k, n]])));
  function step(value, i) { // a color in a step of the fade: the game's own, or one made the same way
    if (i && game.has(value)) {
      const [k, n] = game.get(value);
      return word(COLORS + 8 * (4 * i + (n ? k : 0)) + 2 * n);
    }
    return sum(SHIFTS.map((s) => 31 - Math.floor((31 - (value >> s & 31)) * i / 4) << s));
  }

  const palettes = PALETTES.map((palette) => palette.map(color)), sprite = SPRITE.map(color), skin = own[0][0];
  const tiles = new Map(), sprites = {}, cells = [];
  for (let y = 6; y < 12; y++) for (let x = 2; x < 18; x++) {
    const place = `${y},${x}`, eye = EYE.includes(place);
    const [number, shades] = screen(y, x), at = rom[FILE + (20 * y + x >> 2)] >> (6 - 2 * (x % 4)) & 3;
    const over = border(y, x), cell = over.map((value, i) => value ?? own[at][shades[i]]);
    if (SPRITES.includes(place)) {
      sprites[place] = over.map((value) => value === null ? 0 : near(value, sprite.slice(1)) + 1);
      cells.push(at);
      continue;
    }
    const k = best(FOUR, (one) => !eye || palettes[one].includes(skin) ? far(cell, palettes[one]) : 1e12);
    const j = best(FOUR, (one) => far(cell, own[one]));
    let drawn;
    if (!eye && far(cell, own[j]) <= far(cell, palettes[k])) {
      drawn = cell.map((value) => near(value, own[j]));
      if (drawn.every((shade, i) => shade === shades[i])) {
        cells.push(j);
        continue;
      }
      cells.push(j | 8);
    } else {
      drawn = cell.map((value) => near(value, palettes[k]));
      cells.push(4 + k | 8);
    }
    if (eye) drawn = cell.map((value) => value === skin ? 0 : near(value, palettes[k].slice(1)) + 1);
    if (!tiles.has(number)) tiles.set(number, drawn);
  }
  const fades = [palettes, [sprite]].flatMap((set) => [0, 1, 2, 3, 4].flatMap((i) => set.flat().flatMap((value) => {
    const faded = step(value, i);
    return [faded & 255, faded >> 8];
  })));
  const numbers = [];
  for (const [first, end] of [[0x25, 0x6c], [0x85, 0x8b]]) for (let n = first; n < end; n++) numbers.push(n);
  const order = [...numbers.map((n) => tiles.get(n) ?? new Array(64).fill(0)), ...SPRITES.map((place) => sprites[place])];
  return Uint8Array.from([...fades, ...cells, ...order.flatMap((pixels) => [...pack(pixels)])]);
}
