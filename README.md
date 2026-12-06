<p align="center">
  <img src="assets/logo.png" alt="PingDoctor" width="220" />
</p>

# PingDoctor

Real-time Windows latency doctor, bandwidth hog detector, and 1-click Priority Mode for gaming and calls.

## Features
- **Dual Latency Probe (Internet + Local Router):** Instantly separates local Wi-Fi/router congestion from ISP or background-app saturation.
- **Per-Process Network Attribution:** Uses Windows `iphlpapi.dll` socket tables and process I/O counters to surface which app is saturating your connection.
- **1-Click Priority Mode:** Boosts protected games/call apps (`Discord`, `Zoom`, `Teams`, `VALORANT`, `Fortnite`, `CS2`, etc.) and pauses background updaters (`OneDrive`, `EpicGamesLauncher`, `Battle.net`, `qBittorrent`, `Adobe`, etc.), restoring everything automatically when disabled or closed.
- **Spike & Drop Log:** Automatically records latency spikes with root-cause diagnosis and suspect process.
- **Bilingual UI:** Instant ES / EN switch, system tray support, and Flush DNS shortcut.

## Run
```powershell
npm install
npm run build:native
npm start
```

## Test
```powershell
npm test
```
