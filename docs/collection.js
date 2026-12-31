// The two games that the page needs, and the ROM that it makes.
export const COLLECTION = {
  name: "Mario's Picross Restoration",
  title: "MARIO'S PICROSS",
  output: "Mario's Picross (USA, Europe) (SGB Enhanced) [Restoration by thisJUSTin816 v2.0].gb",
  patch: "patch.json",
  make: "./restoration.js",
  games: [
    { id: "us", name: "Mario's Picross", release: "Game Boy, USA and Europe", title: "MARIO'S PICROSS", sha1: "9712f37171b8a0cdc99a60170ea7b2aed161195e" },
    { id: "japan", name: "Mario no Picross", release: "Game Boy, Japan", sha1: "6b72cbff3e224299eff6f79e0110a477b8f840c2" },
  ],
};
