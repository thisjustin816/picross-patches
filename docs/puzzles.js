// Finds the restored puzzles in the Japanese ROM, and writes the names and texts.
const BANK = 0x4000;
const BOARD_TABLE = 0xd52e, BOARD_BANK = 2, BOARD = 32; // US file offsets
const CAPTION_TABLE = 0xd730, NAME_PLACE = 0xfd00;
const WIDTHS = 0x2cb6, GLYPHS = "0123456789-ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz ";
// Where the game puts a caption: the middle, the widest line to allow, then the
// tops for one or two lines. A wider line rubs out the frame around it.
const PLACES = { 10: [89, 56, [[0x60], [0x5b, 0x64]]], 15: [104, 80, [[0x78], [0x73, 0x7c]]] };
// How to Play says "If you make mistake,". The corrected box goes in the empty
// space after the last one, and the code that opens the old box opens it instead.
const MISTAKE = 0x1709c, MISTAKE_END = 0x1711a, ADDED_AT = 0x170b2, ADDED = " a", MISTAKE_PLACE = 0x1744c, MISTAKE_OPENED = [0x282a, 0x282f];

const word = (rom, at) => rom[at] | rom[at + 1] << 8;
export const address = (offset) => [offset % BANK, (offset % BANK + BANK) >> 8].map((value) => value & 255);

function find(rom, bytes, from = 0) {
  for (let at = rom.indexOf(bytes[0], from); at >= 0; at = rom.indexOf(bytes[0], at + 1)) {
    if (bytes.every((value, i) => rom[at + i] === value)) return at;
  }
  return -1;
}
const same = (a, b) => a.every((value, i) => value === b[i]);

function usBoards(rom) {
  return Array.from({ length: 257 }, (_, number) => {
    const at = BOARD_BANK * BANK + word(rom, BOARD_TABLE + 2 * number) - BANK;
    return number ? rom.slice(at, at + BOARD) : null;
  });
}

function isBoard(board) {
  return board[30] === board[31] && [5, 10, 15].includes(board[30]);
}

// The Japanese game's boards, found by the boards that both games have.
function japanBoards(rom, known) {
  const places = {};
  for (let number = 1; number < 40; number++) {
    const at = find(rom, known[number]);
    if (at >= 0 && find(rom, known[number], at + 1) < 0) places[number] = at;
  }
  for (const number of Object.keys(places).map(Number)) {
    if (!(number + 1 in places && number + 2 in places)) continue;
    let table = find(rom, [0, 1, 2].flatMap((n) => address(places[number + n])));
    if (table < 0) continue;
    table -= 2 * number;
    const bank = Math.floor(places[number] / BANK), boards = [null];
    for (let n = 1; n < 257; n++) {
      const start = word(rom, table + 2 * n), at = bank * BANK + start - BANK;
      if (start < BANK || start > 2 * BANK - BOARD || !isBoard(rom.subarray(at, at + BOARD))) break;
      boards.push(rom.slice(at, at + BOARD));
    }
    if (boards.length === 257 && boards.filter((board, n) => n && same(board, known[n])).length > 200) return boards;
  }
  throw new Error("The puzzles were not found in the Japanese ROM.");
}

export function restoredBoards(us, japan, puzzles) {
  const theirs = japanBoards(japan, usBoards(us));
  return puzzles.map(({ number }) => theirs[number]);
}

function caption(rom, text, size) {
  const codes = (line) => [...line].map((letter) => ({ "'": 0xf1, "-": 0xf0 })[letter] ?? 0xa0 + GLYPHS.indexOf(letter));
  const width = (line) => codes(line).reduce((total, code) => total + rom[WIDTHS + code] + 1, -1);
  const [center, widest, tops] = PLACES[size];
  let lines = text.split("|");
  if (lines.length === 1 && width(text) > widest) lines = [text.slice(0, text.lastIndexOf(" ")), text.slice(text.lastIndexOf(" ") + 1)];
  if (lines.length > tops.length || lines.some((line) => width(line) > widest)) throw new Error(`The name "${text}" does not fit.`);
  const data = lines.flatMap((line, i) =>
    [center - Math.floor((width(line) + 1) / 2), tops[lines.length - 1][i], ...codes(line).flatMap((code) => [code, 0]), 0xff, 0xff]);
  return [...data, 0];
}

// The names of the restored puzzles, one after another from START, and the address of each.
export function captions(us, puzzles, boards, start) {
  const texts = [], pointers = [];
  puzzles.forEach(({ name }, i) => {
    pointers.push(...address(start + texts.length));
    texts.push(...caption(us, name, boards[i][30]));
  });
  return { texts, pointers };
}

// The corrected names and the line in How to Play, as [offset, bytes].
export function textFixes(us, renamed) {
  const boards = usBoards(us), writes = [], names = [];
  for (const { number, name } of renamed) {
    writes.push([CAPTION_TABLE + 2 * number, address(NAME_PLACE + names.length)]);
    names.push(...caption(us, name, boards[number][30]));
  }
  const added = [...ADDED].flatMap((letter) => [0xa0 + GLYPHS.indexOf(letter), 0]);
  const lesson = [...us.subarray(MISTAKE, ADDED_AT), ...added, ...us.subarray(ADDED_AT, MISTAKE_END)];
  const opened = address(MISTAKE_PLACE);
  return [...writes, [NAME_PLACE, names], [MISTAKE_PLACE, lesson], ...MISTAKE_OPENED.map((at, i) => [at, [opened[i]]])];
}
