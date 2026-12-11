# FutureDrop — AES-256 Encrypted Time-Capsule Vault

Lock secret letters and messages for your future self or loved ones using **client-side PBKDF2 + AES-256-GCM encryption** (Web Crypto API) and a live countdown timer.

## Features

- **Zero-Knowledge Client-Side Encryption:** Messages are encrypted in your browser with `PBKDF2 (120,000 iterations, SHA-256)` + `AES-256-GCM` before any link or `.fdvault` file is generated.
- **Time-Locked Countdown:** Displays a live `DD : HH : MM : SS` countdown and blocks decryption until the unlock timestamp arrives and the correct passphrase is entered.
- **Instant Shareable Links & `.fdvault` Export:** Share a single `?capsule=...` URL or download an encrypted `.fdvault` file.
- **10-Second Demo Preset:** Test the full lock → countdown → AES-256 decrypt flow in 10 seconds.

## Monetization Model

- **Free:** Unlimited AES-256-GCM text capsules, shareable links, `.fdvault` files.
- **Family Vault Pro (\$29/yr):** HD Video/Voice capsules, automated Email/SMS unlock delivery, and Dead-Man's-Switch legacy mode.

---

Made by **Charan** (`@charan`) · 2026
