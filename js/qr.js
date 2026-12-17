/* Grass British Pub – tiny QR code generator (byte mode, versions 1–10, ECC L/M/Q/H).
 * Original implementation of ISO/IEC 18004, no dependencies. Exposes window.GrassQR.encode(text, ecl)
 * which returns { size, modules } (modules[y][x] === true means dark). Loaded on demand by js/extras.js. */
(function () {
  'use strict';

  // Per version: [ecc codewords per block, [[blocks, data codewords per block], ...]] for L, M, Q, H
  var ECC = {
    L: [[7, [[1, 19]]], [10, [[1, 34]]], [15, [[1, 55]]], [20, [[1, 80]]], [26, [[1, 108]]],
        [18, [[2, 68]]], [20, [[2, 78]]], [24, [[2, 97]]], [30, [[2, 116]]], [18, [[2, 68], [2, 69]]]],
    M: [[10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]],
        [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]],
    Q: [[13, [[1, 13]]], [22, [[1, 22]]], [18, [[2, 17]]], [26, [[2, 24]]], [18, [[2, 15], [2, 16]]],
        [24, [[4, 19]]], [18, [[2, 14], [4, 15]]], [22, [[4, 18], [2, 19]]], [20, [[4, 16], [4, 17]]], [24, [[6, 19], [2, 20]]]],
    H: [[17, [[1, 9]]], [28, [[1, 16]]], [22, [[2, 13]]], [16, [[4, 9]]], [22, [[2, 11], [2, 12]]],
        [28, [[4, 15]]], [26, [[4, 13], [1, 14]]], [26, [[4, 14], [2, 15]]], [24, [[4, 12], [4, 13]]], [28, [[6, 15], [2, 16]]]]
  };
  var ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var ECL_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  // GF(256) arithmetic, primitive polynomial 0x11D
  var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }

  function rsGenerator(n) {
    var g = [1];
    for (var i = 0; i < n; i++) {
      var ng = new Array(g.length + 1).fill(0);
      for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); }
      g = ng;
    }
    return g;
  }
  function rsEncode(data, n) {
    var g = rsGenerator(n), res = new Array(n).fill(0);
    for (var i = 0; i < data.length; i++) {
      var f = data[i] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (var j = 0; j < n; j++) res[j] ^= mul(g[j + 1], f);
    }
    return res;
  }

  function utf8(str) {
    var out = [], s = unescape(encodeURIComponent(str));
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function dataCodewords(version, ecl) {
    var t = ECC[ecl][version - 1], n = 0;
    t[1].forEach(function (b) { n += b[0] * b[1]; });
    return n;
  }

  function encode(text, ecl) {
    ecl = ECC[ecl] ? ecl : 'M';
    var bytes = utf8(String(text)), version = 0;
    for (var v = 1; v <= 10; v++) {
      var countBits = v < 10 ? 8 : 16;
      if (4 + countBits + bytes.length * 8 <= dataCodewords(v, ecl) * 8) { version = v; break; }
    }
    if (!version) throw new Error('QR: text too long');

    // bit stream
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    var cap = dataCodewords(version, ecl) * 8;
    put(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
    for (var p = 0; data.length < cap / 8; p++) data.push(p % 2 ? 0x11 : 0xec);

    // split into blocks, add ECC, interleave
    var spec = ECC[ecl][version - 1], ecLen = spec[0], blocks = [], ecBlocks = [], pos = 0;
    spec[1].forEach(function (grp) {
      for (var n = 0; n < grp[0]; n++) { var blk = data.slice(pos, pos + grp[1]); pos += grp[1]; blocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen)); }
    });
    var final = [], maxLen = Math.max.apply(null, blocks.map(function (b) { return b.length; }));
    for (var c = 0; c < maxLen; c++) blocks.forEach(function (b) { if (c < b.length) final.push(b[c]); });
    for (var e = 0; e < ecLen; e++) ecBlocks.forEach(function (b) { final.push(b[e]); });

    return draw(version, ecl, final);
  }

  function draw(version, ecl, codewords) {
    var size = 17 + 4 * version;
    var m = [], fn = [];
    for (var y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function setF(x, y, dark) { if (x < 0 || y < 0 || x >= size || y >= size) return; m[y][x] = dark; fn[y][x] = true; }

    // timing
    for (var i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    // finders + separators
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy));
        setF(c[0] + dx, c[1] + dy, d !== 2 && d !== 4);
      }
    });
    // alignment
    var ap = ALIGN[version - 1];
    for (var a = 0; a < ap.length; a++) for (var b = 0; b < ap.length; b++) {
      var corner = (a === 0 && b === 0) || (a === 0 && b === ap.length - 1) || (a === ap.length - 1 && b === 0);
      if (corner) continue;
      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) {
        setF(ap[b] + dx2, ap[a] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
    }
    // reserve format areas
    for (var f = 0; f <= 8; f++) { if (f !== 6) { setF(8, f, false); setF(f, 8, false); } }
    for (var f2 = 0; f2 < 8; f2++) { setF(size - 1 - f2, 8, false); setF(8, size - 1 - f2, false); }
    setF(8, size - 8, true); // dark module

    // version info (v >= 7)
    if (version >= 7) {
      var rem = version;
      for (var q = 0; q < 12; q++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var vbits = (version << 12) | rem;
      for (var vi = 0; vi < 18; vi++) {
        var bit = ((vbits >>> vi) & 1) === 1, aa = size - 11 + (vi % 3), bb = Math.floor(vi / 3);
        setF(aa, bb, bit); setF(bb, aa, bit);
      }
    }

    // data placement
    var bitIdx = 0, totalBits = codewords.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var jj = 0; jj < 2; jj++) {
          var x = right - jj, upward = ((right + 1) & 2) === 0, yy = upward ? size - 1 - vert : vert;
          if (!fn[yy][x] && bitIdx < totalBits) {
            m[yy][x] = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
        }
      }
    }

    function maskFn(k, x, y) {
      switch (k) {
        case 0: return (x + y) % 2 === 0;
        case 1: return y % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
        case 5: return (x * y) % 2 + (x * y) % 3 === 0;
        case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
        default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
      }
    }
    function applyMask(k) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fn[y][x] && maskFn(k, x, y)) m[y][x] = !m[y][x]; }
    function drawFormat(k) {
      var d = (ECL_BITS[ecl] << 3) | k, r = d;
      for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bitsF = ((d << 10) | r) ^ 0x5412;
      function gb(i) { return ((bitsF >>> i) & 1) === 1; }
      for (var i2 = 0; i2 <= 5; i2++) setF(8, i2, gb(i2));
      setF(8, 7, gb(6)); setF(8, 8, gb(7)); setF(7, 8, gb(8));
      for (var i3 = 9; i3 < 15; i3++) setF(14 - i3, 8, gb(i3));
      for (var i4 = 0; i4 < 8; i4++) setF(size - 1 - i4, 8, gb(i4));
      for (var i5 = 8; i5 < 15; i5++) setF(8, size - 15 + i5, gb(i5));
      setF(8, size - 8, true);
    }
    function penalty() {
      var p = 0, x, y, run;
      // N1: runs of 5+
      for (y = 0; y < size; y++) { run = 1; for (x = 1; x < size; x++) { if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (x = 0; x < size; x++) { run = 1; for (y = 1; y < size; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      // N2: 2x2 blocks
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      // N3: finder-like patterns 1011101 with 4 light modules on either side
      var pat = [true, false, true, true, true, false, true];
      function check(get, n) {
        for (var s = 0; s + 7 <= n; s++) {
          var ok = true;
          for (var t = 0; t < 7; t++) if (get(s + t) !== pat[t]) { ok = false; break; }
          if (!ok) continue;
          var before = true, after = true;
          for (var u = 1; u <= 4; u++) { if (s - u >= 0 && get(s - u)) before = false; if (s + 6 + u < n && get(s + 6 + u)) after = false; }
          if ((s - 4 >= 0 ? before : false) || (s + 10 < n ? after : false) || (s < 4 && before && s + 10 >= n) ) { /* handled below */ }
          var leftClear = s >= 4 ? before : false, rightClear = s + 10 < n ? after : false;
          if (s < 4) { leftClear = before || true; leftClear = (function () { for (var z = 0; z < s; z++) if (get(z)) return false; return s + 10 < n ? false || rightClear : false; })(); }
          if (leftClear || rightClear) p += 40;
        }
      }
      for (y = 0; y < size; y++) (function (yy) { check(function (i) { return m[yy][i]; }, size); })(y);
      for (x = 0; x < size; x++) (function (xx) { check(function (i) { return m[i][xx]; }, size); })(x);
      // N4: dark proportion
      var dark = 0; for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (m[y][x]) dark++;
      var pct = dark * 100 / (size * size);
      p += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return p;
    }

    var best = 0, bestScore = Infinity;
    for (var k = 0; k < 8; k++) {
      applyMask(k); drawFormat(k);
      var sc = penalty();
      if (sc < bestScore) { bestScore = sc; best = k; }
      applyMask(k); // undo
    }
    applyMask(best); drawFormat(best);
    return { size: size, modules: m, version: version };
  }

  window.GrassQR = { encode: encode };
})();
