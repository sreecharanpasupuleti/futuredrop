// Client-side PBKDF2 + AES-256-GCM encryption via Web Crypto API
window.VaultCrypto = (() => {
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function toB64Url(bytes) {
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromB64Url(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function deriveKey(passphrase, salt) {
    const keyMat = await crypto.subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
      keyMat,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function sealCapsule(meta, secretText, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(secretText)));

    return {
      v: 1,
      from: meta.from,
      to: meta.to,
      title: meta.title,
      unlockAt: meta.unlockAt,
      salt: toB64Url(salt),
      iv: toB64Url(iv),
      ct: toB64Url(ct),
    };
  }

  async function openCapsule(capsule, passphrase) {
    const salt = fromB64Url(capsule.salt);
    const iv = fromB64Url(capsule.iv);
    const ct = fromB64Url(capsule.ct);
    const key = await deriveKey(passphrase, salt);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    return dec.decode(plain);
  }

  function encodeToken(obj) {
    return toB64Url(enc.encode(JSON.stringify(obj)));
  }

  function decodeToken(token) {
    try {
      return JSON.parse(dec.decode(fromB64Url(token)));
    } catch {
      return null;
    }
  }

  return { sealCapsule, openCapsule, encodeToken, decodeToken };
})();
