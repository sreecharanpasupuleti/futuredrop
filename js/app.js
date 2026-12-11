(() => {
  const createView = document.getElementById("createView");
  const vaultView = document.getElementById("vaultView");
  const btnNewCapsule = document.getElementById("btnNewCapsule");

  const fFrom = document.getElementById("fFrom");
  const fTo = document.getElementById("fTo");
  const fTitle = document.getElementById("fTitle");
  const fUnlockAt = document.getElementById("fUnlockAt");
  const fPass = document.getElementById("fPass");
  const fSecret = document.getElementById("fSecret");
  const btnLock = document.getElementById("btnLock");

  const emptyState = document.getElementById("emptyState");
  const sealedBox = document.getElementById("sealedBox");
  const capsuleUrl = document.getElementById("capsuleUrl");
  const btnCopyUrl = document.getElementById("btnCopyUrl");
  const btnOpenNow = document.getElementById("btnOpenNow");
  const btnDownloadVault = document.getElementById("btnDownloadVault");
  const copyStatus = document.getElementById("copyStatus");
  const fileImport = document.getElementById("fileImport");

  const vaultBadge = document.getElementById("vaultBadge");
  const vTitle = document.getElementById("vTitle");
  const vMeta = document.getElementById("vMeta");
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");
  const unlockControls = document.getElementById("unlockControls");
  const unlockPass = document.getElementById("unlockPass");
  const btnDecrypt = document.getElementById("btnDecrypt");
  const unlockErr = document.getElementById("unlockErr");
  const decryptedBox = document.getElementById("decryptedBox");
  const decryptedText = document.getElementById("decryptedText");

  const pricingModal = document.getElementById("pricingModal");
  const btnPricing = document.getElementById("btnPricing");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const btnWaitlist = document.getElementById("btnWaitlist");
  const waitlistMsg = document.getElementById("waitlistMsg");

  let lastSealed = null;
  let countdownTimer = null;

  function toLocalInputValue(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function setPreset(kind) {
    const now = new Date();
    if (kind === "10s") {
      // Store exact +10s timestamp in data attribute for demo precision
      const target = new Date(Date.now() + 10000);
      fUnlockAt.value = toLocalInputValue(target);
      fUnlockAt.dataset.exactTs = String(target.getTime());
    } else if (kind === "1y") {
      delete fUnlockAt.dataset.exactTs;
      now.setFullYear(now.getFullYear() + 1);
      fUnlockAt.value = toLocalInputValue(now);
    } else if (kind === "5y") {
      delete fUnlockAt.dataset.exactTs;
      now.setFullYear(now.getFullYear() + 5);
      fUnlockAt.value = toLocalInputValue(now);
    }
  }

  setPreset("10s");
  fUnlockAt.addEventListener("change", () => delete fUnlockAt.dataset.exactTs);

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.onclick = () => setPreset(btn.dataset.preset);
  });

  function showVault(capsule) {
    createView.classList.add("hidden");
    vaultView.classList.remove("hidden");
    btnNewCapsule.classList.remove("hidden");

    vTitle.textContent = capsule.title || "Secret Time Capsule";
    const unlockDate = new Date(capsule.unlockAt);
    vMeta.textContent = `From ${capsule.from} → To ${capsule.to} · Unlocks ${unlockDate.toLocaleString()}`;
    decryptedBox.classList.add("hidden");
    unlockErr.textContent = "";

    const tick = () => {
      const diff = capsule.unlockAt - Date.now();
      if (diff <= 0) {
        cdDays.textContent = "00";
        cdHours.textContent = "00";
        cdMins.textContent = "00";
        cdSecs.textContent = "00";
        vaultBadge.textContent = "✨ Ready to Unlock";
        unlockControls.classList.remove("hidden");
        if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
        return;
      }
      const s = Math.floor(diff / 1000);
      const d = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      cdDays.textContent = String(d).padStart(2, "0");
      cdHours.textContent = String(h).padStart(2, "0");
      cdMins.textContent = String(m).padStart(2, "0");
      cdSecs.textContent = String(sec).padStart(2, "0");
      unlockControls.classList.add("hidden");
    };

    if (countdownTimer) clearInterval(countdownTimer);
    tick();
    countdownTimer = setInterval(tick, 250);

    btnDecrypt.onclick = async () => {
      if (Date.now() < capsule.unlockAt) {
        unlockErr.textContent = "⏳ Nice try! Wait until the countdown reaches zero.";
        return;
      }
      unlockErr.textContent = "";
      try {
        const plain = await window.VaultCrypto.openCapsule(capsule, unlockPass.value);
        decryptedText.textContent = plain;
        decryptedBox.classList.remove("hidden");
        unlockControls.classList.add("hidden");
        vaultBadge.textContent = "🔓 Capsule Opened";
      } catch {
        unlockErr.textContent = "❌ Wrong passphrase — AES-256-GCM authentication failed.";
      }
    };
  }

  // Check URL for ?capsule=...
  const params = new URLSearchParams(window.location.search);
  const capToken = params.get("capsule");
  if (capToken) {
    const decoded = window.VaultCrypto.decodeToken(capToken);
    if (decoded && decoded.ct) {
      showVault(decoded);
    }
  }

  btnLock.onclick = async () => {
    const secret = fSecret.value.trim();
    const pass = fPass.value;
    if (!secret || !pass) {
      copyStatus.textContent = "Enter both a secret message and passphrase.";
      return;
    }
    const unlockAt = fUnlockAt.dataset.exactTs
      ? Number(fUnlockAt.dataset.exactTs)
      : new Date(fUnlockAt.value).getTime();

    btnLock.disabled = true;
    btnLock.textContent = "Encrypting (AES-256)...";
    try {
      lastSealed = await window.VaultCrypto.sealCapsule(
        {
          from: fFrom.value.trim() || "Charan",
          to: fTo.value.trim() || "Future Me",
          title: fTitle.value.trim() || "Time Capsule",
          unlockAt: Number.isFinite(unlockAt) ? unlockAt : Date.now() + 10000,
        },
        secret,
        pass
      );
      const token = window.VaultCrypto.encodeToken(lastSealed);
      const url = new URL(window.location.href.split("?")[0]);
      url.searchParams.set("capsule", token);
      capsuleUrl.value = url.toString();

      emptyState.classList.add("hidden");
      sealedBox.classList.remove("hidden");
      copyStatus.textContent = "";
    } finally {
      btnLock.disabled = false;
      btnLock.textContent = "🔒 Encrypt & Seal Time Capsule";
    }
  };

  btnCopyUrl.onclick = async () => {
    await navigator.clipboard.writeText(capsuleUrl.value).catch(() => {});
    copyStatus.textContent = "✓ Encrypted capsule link copied!";
  };

  btnOpenNow.onclick = () => {
    if (capsuleUrl.value) window.location.href = capsuleUrl.value;
  };

  btnDownloadVault.onclick = () => {
    if (!lastSealed) return;
    const blob = new Blob([JSON.stringify(lastSealed, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "time-capsule.fdvault";
    a.click();
  };

  fileImport.onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (obj && obj.ct) showVault(obj);
    } catch {
      alert("Invalid .fdvault file.");
    }
  };

  btnPricing.onclick = () => pricingModal.classList.remove("hidden");
  btnCloseModal.onclick = () => pricingModal.classList.add("hidden");
  pricingModal.onclick = (e) => { if (e.target === pricingModal) pricingModal.classList.add("hidden"); };
  btnWaitlist.onclick = () => { waitlistMsg.textContent = "✓ Added to Vault Pro early access!"; };
})();
