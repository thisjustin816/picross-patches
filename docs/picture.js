// Small pictures with one number for each pixel, and the Game Boy tiles they are cut into.
export class Picture {
  constructor(width, height, pixels = new Uint8Array(width * height)) {
    Object.assign(this, { width, height, pixels });
  }
  get(x, y) { return this.pixels[this.width * y + x]; }
  set(x, y, color) { this.pixels[this.width * y + x] = color; }
  copy() { return new Picture(this.width, this.height, this.pixels.slice()); }
  crop(left, top, right, bottom) {
    const part = new Picture(right - left, bottom - top);
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) part.set(x - left, y - top, this.get(x, y));
    return part;
  }
  paste(other, left, top) {
    for (let y = 0; y < other.height; y++) for (let x = 0; x < other.width; x++) this.set(left + x, top + y, other.get(x, y));
  }
  fill(left, top, right, bottom, color) {
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) this.set(x, y, color);
  }
  // Upside down, turned around its middle.
  turned() { return new Picture(this.width, this.height, this.pixels.slice().reverse()); }
}

// The 16 bytes of a tile from its 64 pixels.
export function pack(pixels) {
  const data = new Uint8Array(16);
  for (let i = 0; i < 64; i++) {
    data[2 * (i >> 3)] |= (pixels[i] & 1) << (7 - i % 8);
    data[2 * (i >> 3) + 1] |= (pixels[i] >> 1) << (7 - i % 8);
  }
  return data;
}

export function unpack(data) {
  return Uint8Array.from({ length: 64 }, (_, i) => {
    const row = 2 * (i >> 3), bit = 7 - i % 8;
    return (data[row] >> bit & 1) | (data[row + 1] >> bit & 1) << 1;
  });
}
