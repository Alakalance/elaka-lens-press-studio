const EXP = new Array<number>(512);
const LOG = new Array<number>(256);

for (let i = 0, x = 1; i < 256; i++) {
  EXP[i] = x;
  EXP[i + 255] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d;
}

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsPoly(deg: number): number[] {
  let p = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array<number>(p.length + 1).fill(0);
    for (let j = 0; j < p.length; j++) {
      next[j] ^= p[j];
      next[j + 1] ^= gfMul(p[j], EXP[i]);
    }
    p = next;
  }
  return p;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsPoly(ecLen);
  const res = data.concat(new Array<number>(ecLen).fill(0));
  for (let i = 0; i < data.length; i++) {
    const f = res[i];
    if (f !== 0) {
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], f);
    }
  }
  return res.slice(data.length);
}

const SPECS: Array<[number, number, number, number, number[]]> = [
  [1, 21, 19, 7, []],
  [2, 25, 34, 10, [6, 18]],
  [3, 29, 55, 15, [6, 22]],
  [4, 33, 80, 20, [6, 26]],
  [5, 37, 108, 26, [6, 30]],
];

export const PureQR = {
  encode(text: string): { size: number; matrix: number[][] } {
    const str = (text || 'https://elakalens.com').slice(0, 95);
    const bytes = Array.from(new TextEncoder().encode(str));
    let spec = SPECS[SPECS.length - 1];
    for (const s of SPECS) {
      if (bytes.length + 3 <= s[2]) {
        spec = s;
        break;
      }
    }
    const [, size, dataCap, ecLen, align] = spec;
    const safeBytes = bytes.slice(0, dataCap - 3);
    const bits: number[] = [];
    const pushBits = (val: number, len: number) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(safeBytes.length, 8);
    safeBytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const cw: number[] = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      cw.push(b);
    }
    const padBytes = [0xec, 0x11];
    for (let i = 0; cw.length < dataCap; i++) cw.push(padBytes[i % 2]);
    const fullCw = cw.concat(rsRemainder(cw, ecLen));
    const allBits: number[] = [];
    fullCw.forEach((b) => {
      for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
    });

    const mat: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
    const isFunc: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
    const setMod = (r: number, c: number, v: boolean | number) => {
      if (r >= 0 && c >= 0 && r < size && c < size) {
        mat[r][c] = v ? 1 : 0;
        isFunc[r][c] = true;
      }
    };
    const drawFinder = (r0: number, c0: number) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(r0 + r, c0 + c, inBox && (border || core));
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    if (align.length === 2) {
      const [, b] = align;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          setMod(b + r, b + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
    const fmt = 0x77c4;
    for (let i = 0; i <= 5; i++) setMod(8, i, (fmt >> (14 - i)) & 1);
    setMod(8, 7, (fmt >> 8) & 1);
    setMod(8, 8, (fmt >> 7) & 1);
    setMod(7, 8, (fmt >> 6) & 1);
    for (let i = 0; i <= 5; i++) setMod(5 - i, 8, (fmt >> (5 - i)) & 1);
    for (let i = 0; i < 8; i++) setMod(8, size - 1 - i, (fmt >> i) & 1);
    for (let i = 0; i < 7; i++) setMod(size - 7 + i, 8, (fmt >> (14 - i)) & 1);
    setMod(size - 8, 8, 1);

    let bitIdx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            const b = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            mat[r][c] = b ^ ((r + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
    }
    return { size, matrix: mat };
  },
};
