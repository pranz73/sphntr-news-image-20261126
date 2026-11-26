// render.mjs — draws THE MORNING STANDARD front page, Thursday 26 November 2026.
// Pure code raster drawing: no network, no downloaded images or fonts,
// no randomness, no clock. The PNG bytes are identical on every run.

import zlib from "node:zlib";

const W = 1024;
const H = 1024;

// Palette: classic newsprint.
const PAPER = [247, 242, 231];
const INK = [26, 26, 26];
const SKY = [210, 226, 234];
const SEA = [31, 78, 121];
const FOAM = [247, 242, 231];
const SAND = [216, 195, 152];
const SUN = [212, 162, 64];

// 5x7 bitmap font: each glyph is 7 rows of 5 bits.
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  3: ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "%": ["11001", "00010", "00100", "01000", "10011", "00000", "00000"],
  $: ["00100", "01110", "10100", "01110", "00101", "01110", "00100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "|": ["00100", "00100", "00100", "00100", "00100", "00100", "00100"],
};

class Canvas {
  constructor(w, h, bg) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }
  set(x, y, c) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }
  rect(x, y, w, h, c) {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
    }
  }
  hline(x, y, len, c) {
    this.rect(x, y, len, 1, c);
  }
  disc(cx, cy, r, c) {
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r - dy * dy));
      this.hline(cx - dx, cy + dy, dx * 2 + 1, c);
    }
  }
  line(x0, y0, x1, y1, c) {
    // Bresenham.
    const dx = Math.abs(x1 - x0);
    const sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0);
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }
  textWidth(str, scale, adv) {
    if (str.length === 0) return 0;
    return (str.length - 1) * adv + 5 * scale;
  }
  text(str, x, y, scale, c, adv = 6 * scale) {
    let cx = x;
    for (const ch of str) {
      const g = FONT[ch];
      if (!g) throw new Error("missing glyph for " + JSON.stringify(ch));
      for (let r = 0; r < 7; r++) {
        const row = g[r];
        for (let col = 0; col < 5; col++) {
          if (row[col] === "1") {
            this.rect(cx + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      cx += adv;
    }
  }
  wrap(text, maxW, scale, adv) {
    const words = text.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (this.textWidth(t, scale, adv) <= maxW) {
        cur = t;
      } else {
        if (cur) lines.push(cur);
        cur = w;
        if (this.textWidth(cur, scale, adv) > maxW) {
          throw new Error("single word too wide: " + w);
        }
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  // Draw wrapped text; returns { lines, bottom }. Throws if it would pass limitY.
  paragraph(text, x, y, maxW, scale, adv, lineH, limitY) {
    const lines = this.wrap(text, maxW, scale, adv);
    lines.forEach((ln, i) => this.text(ln, x, y + i * lineH, scale, INK, adv));
    const bottom = y + (lines.length - 1) * lineH + 7 * scale;
    if (bottom > limitY) {
      throw new Error("text overflows its panel: " + JSON.stringify(text));
    }
    return { lines: lines.length, bottom };
  }
  panel(x, y, w, h) {
    this.rect(x, y, w, 2, INK);
    this.rect(x, y + h - 2, w, 2, INK);
    this.rect(x, y, 2, h, INK);
    this.rect(x + w - 2, y, 2, h, INK);
  }
}

// Lead illustration: a simple vector coastline — sky, low sun, sea with
// three wave crests, a sandy shore sweeping in from the left, two gulls.
function drawCoast(cv, x, y, w, h) {
  const horizon = y + Math.floor(h * 0.5);
  cv.rect(x, y, w, horizon - y, SKY);
  cv.rect(x, horizon, w, y + h - horizon, SEA);
  cv.disc(x + w - 76, y + 38, 24, SUN);
  cv.hline(x, horizon - 1, w, INK);
  const bases = [horizon + 16, horizon + 31, horizon + 46];
  for (const by of bases) {
    for (let xx = x; xx < x + w; xx++) {
      const yy = by + Math.round(4 * Math.sin(((xx - x) * 2 * Math.PI) / 110));
      cv.set(xx, yy, FOAM);
      cv.set(xx, yy + 1, FOAM);
    }
  }
  const shoreTop = horizon + 26;
  const shoreRight = x + Math.floor(w * 0.55);
  for (let yy = shoreTop; yy < y + h; yy++) {
    const edge =
      x + Math.floor(((yy - shoreTop) / (y + h - shoreTop)) * (shoreRight - x));
    cv.rect(x, yy, Math.max(0, edge - x), 1, SAND);
  }
  cv.line(x, shoreTop, shoreRight, y + h - 1, FOAM);
  cv.line(x + 150, y + 20, x + 158, y + 14, INK);
  cv.line(x + 158, y + 14, x + 166, y + 20, INK);
  cv.line(x + 250, y + 30, x + 256, y + 25, INK);
  cv.line(x + 256, y + 25, x + 262, y + 30, INK);
}

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePNG(canvas) {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(canvas.px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export function renderFrontPage() {
  const cv = new Canvas(W, H, PAPER);
  const MX = 28; // margin
  const RX = W - MX; // right edge, 996
  const CW = RX - MX; // content width, 968

  // ---- Masthead ----
  const mast = "THE MORNING STANDARD";
  const mastW = cv.textWidth(mast, 7, 42);
  cv.text(mast, MX + Math.floor((CW - mastW) / 2), 16, 7, INK, 42);
  cv.hline(MX, 74, CW, INK);
  cv.text("THURSDAY, 26 NOVEMBER 2026", MX, 82, 2, INK, 12);
  const ed = "WORLD EDITION";
  cv.text(ed, RX - cv.textWidth(ed, 2, 12), 82, 2, INK, 12);
  cv.rect(MX, 104, CW, 4, INK);
  cv.hline(MX, 112, CW, INK);

  // ---- Lead panel: king tides ----
  const lead = { x: MX, y: 122, w: CW, h: 300 };
  cv.panel(lead.x, lead.y, lead.w, lead.h);
  cv.text("LEAD | CALIFORNIA", lead.x + 20, lead.y + 14, 2, INK, 12);
  cv.paragraph(
    "KING TIDES FLOOD CALIFORNIA COAST AS THANKSGIVING TRAVEL PEAKS",
    lead.x + 20,
    lead.y + 40,
    lead.w - 40,
    4,
    24,
    36,
    lead.y + 118,
  );
  cv.hline(lead.x + 20, lead.y + 116, lead.w - 40, INK);
  drawCoast(cv, lead.x + 20, lead.y + 128, lead.w - 40, 110);
  cv.paragraph(
    "CALIFORNIA WARNS OF FLOODING AS KING TIDES PEAK OVER THE THANKSGIVING HOLIDAY, WITH COASTAL ROADS AND BEACHES AT RISK AS TRAVELLERS HEAD HOME.",
    lead.x + 20,
    lead.y + 250,
    lead.w - 40,
    2,
    11,
    19,
    lead.y + lead.h - 10,
  );

  // ---- Two rows of two panels ----
  const panels = [
    {
      x: MX,
      y: 434,
      w: 476,
      h: 208,
      kicker: "MISSISSIPPI | PLANE CRASH",
      head: "SIX DEAD, TWO OF THEM CHILDREN, AFTER PLANE CRASH OFF MISSISSIPPI COAST",
      body: "A SMALL PLANE CRASHED OFF THE MISSISSIPPI COAST, KILLING SIX PEOPLE, INCLUDING TWO CHILDREN.",
    },
    {
      x: MX + 476 + 16,
      y: 434,
      w: 476,
      h: 208,
      kicker: "SOUTH AFRICA | FARMGATE",
      head: "RAMAPHOSA WINS REPRIEVE AS FARMGATE IMPEACHMENT INQUIRY STALLS",
      body: "SOUTH AFRICA'S PRESIDENT WINS A REPRIEVE FROM THE FARMGATE IMPEACHMENT INVESTIGATION.",
    },
    {
      x: MX,
      y: 654,
      w: 476,
      h: 160,
      kicker: "TRADE | UNITED STATES",
      head: "WASHINGTON PROPOSES TARIFFS OF UP TO 25% ON INDIAN GOODS",
      body: "TARIFFS OF UP TO 25% ON INDIAN GOODS, REDUCIBLE IF A DEAL IS REACHED.",
    },
    {
      x: MX + 476 + 16,
      y: 654,
      w: 476,
      h: 160,
      kicker: "UKRAINE | AIRFIELD STRIKE",
      head: "KYIV SAYS FIVE RUSSIAN JETS HIT IN AIRFIELD STRIKE",
      body: "UKRAINE SAYS FIVE RUSSIAN MILITARY JETS WERE HIT IN AN AIRFIELD STRIKE.",
    },
  ];
  for (const p of panels) {
    cv.panel(p.x, p.y, p.w, p.h);
    cv.text(p.kicker, p.x + 20, p.y + 14, 2, INK, 12);
    const head = cv.paragraph(p.head, p.x + 20, p.y + 40, p.w - 40, 3, 18, 27, p.y + p.h - 45);
    cv.paragraph(p.body, p.x + 20, head.bottom + 8, p.w - 40, 2, 11, 18, p.y + p.h - 5);
  }

  // ---- ALSO TODAY strip: eight one-line items ----
  const stripY = 826;
  cv.text("ALSO TODAY", MX, stripY, 2, INK, 12);
  cv.hline(MX, stripY + 20, CW, INK);
  const items = [
    "SOLOMON ISLANDS SIGNS SECURITY TREATY WITH AUSTRALIA.",
    "COLOMBIAN POLICE FREE 20 HOSTAGES AFTER A 17-HOUR SUPERMARKET SIEGE.",
    "PAKISTAN'S FIRST ASTRONAUT JOINS CHINA'S SHENZHOU-24 MISSION.",
    "FUEL TANKER FIRE NEAR CAIRO KILLS AT LEAST 30.",
    "BEPICOLOMBO REACHES MERCURY ORBIT AFTER AN EIGHT-YEAR JOURNEY.",
    "WORLD CHESS CHAMPIONSHIP GAME 2 ENDS IN A 20-MOVE DRAW.",
    "DURAN DURAN GUITARIST ANDY TAYLOR DIES AT 65.",
    "INDIA MARKS CONSTITUTION DAY AS IITS ADD 6,000 SEATS IN ROBOTICS, AI AND SPACE TECH.",
  ];
  items.forEach((it, i) => {
    const y = stripY + 28 + i * 17;
    cv.rect(MX, y + 4, 6, 6, INK);
    const w = cv.textWidth(it, 2, 11);
    if (MX + 16 + w > RX) throw new Error("strip item too wide: " + it);
    cv.text(it, MX + 16, y, 2, INK, 11);
  });

  // ---- Footer ----
  const foot = "THURSDAY, 26 NOVEMBER 2026 | THE MORNING STANDARD | PRICE $1.00";
  const footW = cv.textWidth(foot, 2, 11);
  cv.text(foot, MX + Math.floor((CW - footW) / 2), 992, 2, INK, 11);

  return encodePNG(cv);
}
