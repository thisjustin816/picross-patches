// Makes Mario's Picross Restoration from the US and Japanese ROMs and patch.json.
//
// The 12 puzzles come from the Japanese ROM, and the scenery and the logo from the US one,
// so the page has none of them.
import { colorLayouts, screens } from "./art.js";
import { makeLogo } from "./logo.js";
import { captions, restoredBoards, textFixes } from "./puzzles.js";

const CHECKSUM = 0x14e;

export function assemble(patch, us, boards) {
  const { symbols } = patch, rom = us.slice(), { trial, ...courses } = screens(us);
  const room = (name, end, size) => {
    if (size > symbols[end] - symbols[name]) throw new Error(`${name} does not fit.`);
  };
  const put = (at, data) => rom.set(data, at);

  for (const [at, data] of textFixes(us, patch.renamed)) put(at, data);
  for (const { offset, data } of patch.code) put(offset, Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0)));

  put(symbols.SgbLayouts, colorLayouts(us));
  put(symbols.TrialMap, trial.map);
  put(symbols.Names, trial.names);
  put(symbols.NoFrame, trial.frames[0]);
  put(symbols.Frame, trial.frames[1]);
  for (const [name, screen] of Object.entries({ Trial: trial, ...courses })) {
    const tiles = screen.tiles.flatMap((tile) => [...tile]);
    room(`${name}Tiles`, `${name}TilesEnd`, tiles.length);
    put(symbols[`${name}Tiles`], tiles);
    put(symbols[`${name}Map`], screen.map);
  }

  const { texts, pointers } = captions(us, patch.puzzles, boards, symbols.CaptionText);
  room("CaptionText", "CaptionTextEnd", texts.length);
  put(symbols.Captions, pointers);
  put(symbols.CaptionText, texts);
  put(symbols.Boards, boards.flatMap((board) => [...board]));

  const logo = makeLogo(us);
  for (const [name, [start, size]] of Object.entries(patch.logo)) put(symbols[name], logo.subarray(start, start + size));

  put(CHECKSUM, [0, 0]);
  const sum = rom.reduce((total, value) => total + value, 0);
  put(CHECKSUM, [sum >> 8 & 255, sum & 255]);
  return rom;
}

export async function make(file, { us, japan }) {
  const patch = JSON.parse(new TextDecoder().decode(file));
  const rom = assemble(patch, us, restoredBoards(us, japan, patch.puzzles));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", rom));
  if (Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("") !== patch.sha1) {
    throw new Error("The result is not right, so it was not saved.");
  }
  return rom;
}
