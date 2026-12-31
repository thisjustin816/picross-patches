// The screens for Level 9 and the Time Trial grid, put together from the US ROM's own screens.
// The new tiles are cut from those: the scenery under Level 9, the 9 as the 6 turned around,
// and Time Trial's own scenery behind a grid. No art of the game is kept here.
import { Picture, pack, unpack } from "./picture.js";

const WHITE = 1, DARK = 2, BLACK = 3; // what the grids' palette makes of each color
const BOX = 0x54, DASH = [0x52, 0x53];
const FIRST_FREE = 0x90, SPARE = 0xf8; // tiles 90 to FF are free on every grid
const TRIAL_FREE = 0x56; // and from 56 on where Kinoko's scenery isn't shown
const NAME_LETTERS = " LV-RNOMABCDEFGH123456789"; // what the top panel can spell
const COURSES = { easy: 2, kinoko: 6, star: 1 }; // and how many puzzles are in Level 9
const TRIAL_ROWS = 9;
const TIME = ["###.###.#...#.####", ".#...#..##.##.#...", ".#...#..#.#.#.###.", ".#...#..#...#.#...", ".#..###.#...#.####"];
const TRIAL = ["###.###..###..##..#...", ".#..#..#..#..#..#.#...", ".#..###...#..####.#...", ".#..#..#..#..#..#.#...", ".#..#..#.###.#..#.####"];
const PARTS = { // bank, address, place in video memory, size
  continue: [[0x0b, 0x4000, 0x8800, 0x1000], [0x0c, 0x7c00, 0x9800, 0x400]], // the ranking's scenery without its words
  easy: [[0x0c, 0x6c00, 0x9800, 0x400]],
  kinoko: [[0x0a, 0x7000, 0x9300, 0x500], [0x0a, 0x7500, 0x8800, 0x100], [0x0c, 0x7000, 0x9800, 0x400]],
  star: [[0x0a, 0x7600, 0x9300, 0x500], [0x0a, 0x7b00, 0x8800, 0x100], [0x0c, 0x7400, 0x9800, 0x400]],
};

const bank = (rom, number, address, size) => rom.subarray(number * 0x4000 + address - 0x4000, number * 0x4000 + address - 0x4000 + size);

// Video memory as the game fills it for one screen.
function video(rom, screen) {
  const memory = new Uint8Array(0x2000);
  const parts = [[0x0b, 0x5000, 0x8000, 0x300]];
  if (screen !== "continue") parts.push([7, 0x7b00, 0x8300, 0x200], [0x0a, 0x6000, 0x8800, 0x1000]);
  for (const [number, source, target, size] of [...parts, ...PARTS[screen]]) memory.set(bank(rom, number, source, size), target - 0x8000);
  return memory;
}

function tileAt(memory, number) {
  const start = number < 0x80 ? 0x1000 + 16 * number : 16 * number;
  return memory.slice(start, start + 16);
}

const drawTile = (data) => new Picture(8, 8, unpack(data));
const cutTile = (image, column, row) => pack(image.crop(8 * column, 8 * row, 8 * column + 8, 8 * row + 8).pixels);

function render(memory) {
  const image = new Picture(160, 144);
  for (let row = 0; row < 18; row++) for (let column = 0; column < 20; column++) {
    image.paste(drawTile(tileAt(memory, memory[0x1800 + 32 * row + column])), 8 * column, 8 * row);
  }
  return image;
}

function glyph(rom, letter) {
  const number = /[A-Z]/.test(letter) ? letter.charCodeAt(0) - 65 : letter === "-" ? 28 : 32 + Number(letter);
  return drawTile(bank(rom, 0x0b, 0x5000 + 16 * number, 16));
}

const EDIT = {
  // Level 9 has two boxes here, so only the pyramid and the palms under them change.
  easy(old, image) {
    image.fill(0, 112, 60, 136, WHITE);
    image.paste(old.crop(0, 112, 24, 128), 0, 120); // pyramid
    image.paste(old.crop(8, 128, 24, 136), 8, 128); // hut
    const rows = [117, 118, 119, 121, 124, 125, 126, 127, 128, 129, 130, 131, 132, 132, 131, 132];
    rows.forEach((source, i) => image.paste(old.crop(31, source, 57, source + 1), 31, 120 + i)); // palms, with their leaves in one tile row
  },
  // Level 9 has six boxes here, so the sign goes under them.
  kinoko(old, image) {
    image.fill(96, 112, 160, 136, WHITE);
    image.paste(old.crop(96, 120, 103, 136), 96, 120);
    for (let column = 0; column < 20; column++) image.paste(old.crop(0, 136, 8, 144), 8 * column, 136); // ground
    // Super Game Boy colors the ground's tile row for grass. With one row less in the
    // mushroom and one less under the words, only the sign's frame reaches it.
    for (let source = 114; source < 133; source++) for (const [left, right, skipped] of [[104, 121, 128], [121, 156, 130]]) {
      image.paste(old.crop(left, source, right, source + 1), left, source + 6 - (source > skipped ? 1 : 0));
    }
  },
  // Level 9 has one box here, so only the palm under the 9 changes.
  star(old, image) {
    image.fill(0, 112, 16, 136, BLACK);
    image.paste(old.crop(0, 118, 16, 134), 0, 120);
  },
};

// A course's grid with Level 9 on tile row 14.
function level9(rom, course) {
  const memory = video(rom, course), old = render(memory), image = old.copy();
  EDIT[course](old, image);
  image.paste(old.crop(8, 88, 16, 96).turned(), 8, 112);
  return new Screen(memory, image, [13, 14, 15, 16, 17], COURSES[course]);
}

// The Time Trial grid, on Kinoko's, with 67 puzzles in front of the ranking's scenery.
function trial(rom) {
  const memory = video(rom, "kinoko"), old = render(memory), image = old.copy();
  image.fill(0, 112, 160, 144, WHITE);
  image.paste(old.crop(8, 88, 16, 96).turned(), 8, 112);
  image.paste(old.crop(16, 104, 72, 112), 16, 112); // the line and three boxes
  randomBox(image);
  const front = new Uint8Array(160 * 144), mark = (x, y) => { front[160 * y + x] = 1; };
  for (let y = 88; y < 120; y++) for (let x = 0; x < 160; x++) if (image.get(x, y) !== WHITE) mark(x, y);
  for (let row = 5; row < TRIAL_ROWS; row++) for (let column = 0; column < (row < 8 ? 8 : 3); column++) {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) if (x % 7 || y % 6) mark(32 + 16 * column + x, 49 + 8 * row + y);
  }
  const scenery = render(video(rom, "continue"));
  scenery.fill(0, 88, 152, 96, WHITE); // the 4 and its line in the ranking
  const grid = image.copy();
  image.paste(scenery.crop(0, 88, 160, 144), 0, 88);
  const eachFront = (act) => front.forEach((set, at) => set && act(at % 160, Math.floor(at / 160)));
  eachFront((x, y) => { // a white edge, as the ranking's own words have here
    for (let beside = Math.max(x - 1, 0); beside < Math.min(x + 2, 160); beside++) for (let near = Math.max(y - 1, 88); near < y + 2; near++) {
      image.set(beside, near, WHITE);
    }
  });
  eachFront((x, y) => image.set(x, y, grid.get(x, y)));
  const sign = old.crop(104, 114, 156, 133);
  sign.fill(1, 1, 51, 18, WHITE);
  for (const [word, top] of [[TIME, 3], [TRIAL, 10]]) stamp(sign, word, 16, top, BLACK);
  image.paste(sign, 104, 122);
  // The left half of the top panel, with no labels and no colon.
  const column = old.crop(55, 16, 56, 24);
  for (let x = 5; x < 93; x++) image.paste(column, x, 16);
  image.fill(5, 24, 93, 32, DARK);
  return new Screen(memory, image, [2, 3, 4, 11, 12, 13, 14, 15, 16, 17], 0, nameTiles(rom, image), TRIAL_FREE);
}

function stamp(image, rows, left, top, color) {
  rows.forEach((row, y) => [...row].forEach((mark, x) => mark === "#" && image.set(left + x, top + y, color)));
}

// RANDOM is a box of the same size, filled, with a ? as thick as the game's lettering.
function randomBox(image) {
  image.fill(144, 113, 152, 120, BLACK);
  for (const [x, y] of [[144, 113], [151, 113], [144, 119], [151, 119]]) image.set(x, y, WHITE);
  stamp(image, [".####.", "##..##", "...##.", "......", "..##.."], 145, 114, WHITE);
}

// Upper and lower tiles for each letter in the top panel, two pixels above the tile row.
function nameTiles(rom, screen) {
  return [...NAME_LETTERS].flatMap((letter) => {
    const cell = screen.crop(16, 16, 24, 32);
    if (letter !== " ") glyph(rom, letter).pixels.forEach((color, i) => {
      if (color === 1 || color === 3) cell.set(i % 8, 6 + (i >> 3), color === 1 ? WHITE : BLACK);
    });
    return [cutTile(cell, 0, 0), cutTile(cell, 0, 1)];
  });
}

// Map rows and new tiles that turn the game's own screen into the new one.
class Screen {
  constructor(memory, image, rows, boxes, extra = [], first = FIRST_FREE) {
    const known = new Map();
    const used = new Set();
    for (let row = 0; row < 18; row++) for (let column = 0; column < 20; column++) used.add(memory[0x1800 + 32 * row + column]);
    for (const number of [...used].filter((n) => n < first || n >= FIRST_FREE).sort((a, b) => a - b)) {
      const key = tileAt(memory, number).join();
      if (!known.has(key)) known.set(key, number);
    }
    this.tiles = [];
    const numberOf = (data) => {
      const key = data.join();
      if (!known.has(key)) {
        known.set(key, first + this.tiles.length);
        this.tiles.push(data);
      }
      return known.get(key);
    };
    const cells = (shown, row, from, to) => Array.from({ length: to - from }, (_, i) => numberOf(cutTile(shown, from + i, row)));
    this.map = rows.flatMap((row) => {
      const line = cells(image, row, 0, 20);
      if (row === 14 && boxes) {
        line.splice(2, 2, ...DASH);
        for (let box = 0; box < boxes; box++) line[4 + 2 * box] = BOX;
      }
      return line;
    });
    this.names = extra.map(numberOf);
    if (extra.length) {
      const framed = image.copy(); // the solved picture's place, columns 8 to 11
      framed.fill(71, 17, 88, 34, BLACK);
      framed.fill(72, 18, 87, 33, WHITE);
      this.frames = [image, framed].map((shown) => [2, 3, 4].flatMap((row) => cells(shown, row, 8, 12)));
    }
    if (first + this.tiles.length > SPARE) throw new Error("The new screens need too many tiles.");
  }
}

export function screens(rom) {
  return { trial: trial(rom), Easy: level9(rom, "easy"), Kinoko: level9(rom, "kinoko"), Star: level9(rom, "star") };
}

// Super Game Boy colors for Easy, Kinoko, Star, and Time Trial, one digit per square.
export function colorLayouts(rom) {
  const theirs = (number) => Array.from({ length: 18 }, (_, y) =>
    Array.from({ length: 20 }, (_, x) => rom[0xc040 + number * 90 + 5 * y + (x >> 2)] >> (6 - x % 4 * 2) & 3).join(""));
  const layouts = [8, 9, 10].map((number) => {
    const old = theirs(number), blank = old[12]; // a row with nothing but level numbers and boxes
    return [...old.slice(0, 13), blank, blank, ...old.slice(15)];
  });
  for (const [number, end] of [[0, 8], [2, 5]]) { // the sign keeps its own colors
    const old = theirs(8 + number);
    layouts[number].splice(13, 2, old[13], old[12].slice(0, end) + old[14].slice(end));
  }
  layouts[0][15] = "22233333" + layouts[0][15].slice(8); // Easy's palms, one tile row lower
  const ranking = theirs(14); // its scenery, with the grid's color where that has the sky's
  const last = [...theirs(9).slice(0, 11), ...ranking.slice(11).map((row) => row.replaceAll("1", "3"))];
  // Boxes and blank squares in front of the scenery take the grid's color too. RANDOM keeps
  // the scenery's, because its pencil stands half on it.
  last[12] = "3".repeat(19) + "2";
  last[13] = "33333333323332323232";
  last[14] = "22223333323322222222";
  return [...layouts, last].flat().flatMap((row) => row.match(/..../g).map((four) => parseInt(four, 4)));
}
