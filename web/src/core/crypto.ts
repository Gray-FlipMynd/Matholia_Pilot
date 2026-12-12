import type { VaultEnvelope, VaultPayload } from '../types';

const K256 = new Uint32Array([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);

function sha256(msg: Uint8Array): Uint8Array {
  const len = msg.length;
  const padLen = (len + 9 + 63) & ~63;
  const buf = new Uint8Array(padLen);
  buf.set(msg);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  const bitHi = Math.floor(len / 0x20000000);
  const bitLo = (len << 3) >>> 0;
  dv.setUint32(padLen - 8, bitHi, false);
  dv.setUint32(padLen - 4, bitLo, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const od = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => od.setUint32(i * 4, v, false));
  return out;
}

function hmacSha256(key: Uint8Array, data: Uint8Array): Uint8Array {
  if (key.length > 64) key = sha256(key);
  const ipad = new Uint8Array(64 + data.length);
  const opad = new Uint8Array(96);
  ipad.fill(0x36, 0, 64);
  opad.fill(0x5c, 0, 64);
  for (let i = 0; i < key.length; i++) {
    ipad[i] ^= key[i];
    opad[i] ^= key[i];
  }
  ipad.set(data, 64);
  opad.set(sha256(ipad), 64);
  return sha256(opad);
}

function pbkdf2Sha256(passBytes: Uint8Array, salt: Uint8Array, rounds: number, dkLen: number): Uint8Array {
  const blocks = Math.ceil(dkLen / 32);
  const out = new Uint8Array(blocks * 32);
  const sb = new Uint8Array(salt.length + 4);
  sb.set(salt);
  const sdv = new DataView(sb.buffer);
  for (let b = 1; b <= blocks; b++) {
    sdv.setUint32(salt.length, b, false);
    let u = hmacSha256(passBytes, sb);
    const t = new Uint8Array(u);
    for (let r = 1; r < rounds; r++) {
      u = hmacSha256(passBytes, u);
      for (let i = 0; i < 32; i++) t[i] ^= u[i];
    }
    out.set(t, (b - 1) * 32);
  }
  return out.subarray(0, dkLen);
}

function b64ToBytes(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function decryptVault(vault: VaultEnvelope, passphrase: string): VaultPayload | null {
  try {
    const salt = b64ToBytes(vault.s);
    const tag = b64ToBytes(vault.t);
    const ct = b64ToBytes(vault.c);
    const pass = new TextEncoder().encode(String(passphrase || '').trim().toUpperCase());
    if (!pass.length) return null;

    const dk = pbkdf2Sha256(pass, salt, vault.r, 64);
    const encKey = dk.subarray(0, 32);
    const macKey = dk.subarray(32, 64);

    const macInput = new Uint8Array(salt.length + ct.length);
    macInput.set(salt);
    macInput.set(ct, salt.length);
    const calc = hmacSha256(macKey, macInput);
    let diff = 0;
    for (let i = 0; i < 32; i++) diff |= (calc[i] ^ tag[i]);
    if (diff !== 0) return null;

    const pt = new Uint8Array(ct.length);
    const seed = new Uint8Array(32 + salt.length + 4);
    seed.set(encKey);
    seed.set(salt, 32);
    const dv = new DataView(seed.buffer);
    for (let pos = 0, ctr = 0; pos < ct.length; pos += 32, ctr++) {
      dv.setUint32(32 + salt.length, ctr, false);
      const blk = sha256(seed);
      const n = Math.min(32, ct.length - pos);
      for (let i = 0; i < n; i++) pt[pos + i] = ct[pos + i] ^ blk[i];
    }
    return JSON.parse(new TextDecoder().decode(pt)) as VaultPayload;
  } catch {
    return null;
  }
}
