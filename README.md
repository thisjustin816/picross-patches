# Picross patches

Patches for Mario's Picross, Picross 2, and Pokémon Picross. On a Game Boy Color, Mario's
Picross and Picross 2 use Nintendo's Super Game Boy colors. The Pokémon Picross addendum
revises the English text.

| Patch | What it adds | ROMs it needs |
| --- | --- | --- |
| [Mario's Picross v2.0](https://github.com/thisjustin816/picross-patches/releases/tag/marios-picross-v2.0) | a Time Trial grid, Super Game Boy colors, and corrected English texts | the US and Europe game |
| [Mario's Picross Restoration v2.0](https://github.com/thisjustin816/picross-patches/releases/tag/marios-picross-restoration-v2.0) | all of that, and the 12 puzzles that only Japan had | the US and Europe game, and the Japanese one |
| [Picross 2 v1.3](https://github.com/thisjustin816/picross-patches/releases/tag/picross2-v1.3) | Super Game Boy colors, corrected English texts, and the Japanese Quick Picross puzzles | the Japanese game with Zed's English translation |
| [Pokémon Picross English Translation Addendum v1.0](https://github.com/thisjustin816/picross-patches/releases/tag/pokemon-picross-addendum-v1.0) | revised dialogue, tutorial instructions, printer messages, and four Safari Album captions | the game with LeonarthCG's English translation v1.2.1 |

No ROMs are included. See each release for instructions and test notes.

> The patches and the page were developed with Claude.

## Mario's Picross

Use one of the two patches. For the US game alone, apply `Marios-Picross-US.bps` with
[Rom Patcher JS](https://www.marcrobledo.com/RomPatcher.js/) or Floating IPS. The IPS beside it
is for patchers that can't read BPS.

Restoration has no patch file. This page makes the game in the browser from the two ROMs, checks
it, and saves it. Nothing is uploaded:

**<https://thisjustin816.github.io/picross-patches/>**

Easy, Kinoko, and Star each get a Level 9, with two, six, and one of the restored puzzles. The
other three are in Time Trial.

## Picross 2

Apply [Zed's translation v1.0](https://www.romhacking.net/translations/2303/) to the Japanese ROM,
then `Picross2-English-addendum.ips` to the result. The addendum is a separate add-on, and Zed was
not involved in it. It carries 52 small letter puzzles from the original game, because the
translation replaced them.

Every text it changes is listed, with the Japanese beside it, in the
[notes for v1.2](https://github.com/thisjustin816/gameboy-homebrew-patches/blob/main/picross2/NOTES.md).

## Pokémon Picross

Apply [LeonarthCG's English translation v1.2.1](https://github.com/LeonarthCG/POKEPICROSS_Translation/releases/tag/1.2.1)
first, then apply the BPS from `Pokemon-Picross-English-Addendum.zip` to the translated game.
The translated game's CRC32 is `28D15A83`. After the addendum, it is `AFE84766`.
The ZIP includes instructions and emulator test notes.

## ROMs

| ROM | SHA-1 |
| --- | --- |
| Mario's Picross (USA, Europe) (SGB Enhanced) | `9712f37171b8a0cdc99a60170ea7b2aed161195e` |
| Mario no Picross (Japan) (SGB Enhanced) | `6b72cbff3e224299eff6f79e0110a477b8f840c2` |
| Picross 2 (Japan) (SGB Enhanced) | `57788519111cbe9e20b43d1935e9f52ae165e858` |
| Picross 2 with Zed's translation | `c91397fbfbd5760f69da3bcd1c0f066e711bf69c` |
| Picross 2 with Zed's translation, checksum repaired | `46d283768ec50fc5e354bfd8600eb60301ac5adc` |

| Finished game | SHA-1 |
| --- | --- |
| Mario's Picross v2.0 | `80e35b8daa48cb5de77b14843df24029c93c644d` |
| Mario's Picross Restoration v2.0 | `5b9796fb97446f6a108af0aaa9c0d43bd0743534` |
| Picross 2 v1.3 | `2efd133b1f470f9ec609534c56fa603f718254bc` |

## Files

[`patches/`](patches/) has the patch files for Mario's Picross and Picross 2. The Pokémon
Picross ZIP is attached to its release. [`docs/`](docs/) is the Restoration's
page. It takes the puzzles from the Japanese ROM, and makes the new screens and the logo from the
pictures in the US one, so it holds none of them.

| File in `docs/` | What it does |
| --- | --- |
| `patch.json` | the new code, already assembled, the corrected names, and the finished game's SHA-1 |
| `restoration.js` | puts the game together and checks it |
| `art.js`, `logo.js`, `picture.js` | make the new screens, the color layouts, and the title's logo |
| `puzzles.js` | finds the puzzles, and writes the names and the line in How to Play |
| `convert.js`, `page.js`, `page.css` | copies from [gb-patch-tools](https://github.com/thisjustin816/gb-patch-tools). Change them there |

To run the page on a computer, start `python3 -m http.server -d docs` and open
<http://localhost:8000>.

The tests apply the patches in `patches/` and make the Restoration with the page's code, then compare the
SHA-1s. They need Node.js 22 and the ROMs, and skip what has no ROM:

```bash
US=us.gb JAPAN=japan.gb PICROSS2=translated.gb node --test tests/*.test.mjs
```

## Older versions

They stay in gameboy-homebrew-patches:
[English text corrections v1.0](https://github.com/thisjustin816/gameboy-homebrew-patches/releases/tag/marios-picross-english-text-corrections-v1.0),
[Restoration v1.0](https://github.com/thisjustin816/gameboy-homebrew-patches/releases/tag/marios-picross-restoration-v1.0),
and [Picross 2 v1.2](https://github.com/thisjustin816/gameboy-homebrew-patches/releases/tag/picross2-v1.2).

## Credits

- Patches by thisjustin816, with code written by Claude.
- Pokémon Picross was translated into English by LeonarthCG.
- The English translation of Picross 2 is hacking by Zed, and translating by Google and Bing
  Translate with help from Seihen, with a Quick Picross suggestion from KingMike.
- Mario's Picross (1995) and Picross 2 (1996) were made by Jupiter and Ape, and published by
  Nintendo.

This is a fan project, not affiliated with or endorsed by any of them.
