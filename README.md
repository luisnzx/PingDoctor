<p align="center">
  <img src="assets/logo.png" alt="PingDoctor" width="220" />
</p>

# PingDoctor

Real-time Windows latency doctor, game/call ping & max tracker, deep system/Ethernet auditor, and 1-click Priority Mode with optional Gemini / Local Ollama AI diagnostics.

## Features
- **Dual Latency Probe (Internet + Router) & Session Max:** Separates local Wi-Fi/router congestion from ISP or background-app saturation while tracking baseline, P95, and session max (`Máx ms`).
- **Active Game / Voice Call Ping + Max:** Automatically detects active games or voice calls (`VALORANT`, `Fortnite`, `CS2`, `Discord`, `Zoom`, `Teams`, etc.) and measures direct server RTT (ICMP or TCP fallback) along with session max.
- **Auto-Heal & Deep System / Ethernet Diagnostics:** Audits physical link speed (`100 Mbps` vs `1 Gbps`), duplex, NIC packet errors/discards, Energy Efficient Ethernet (`EEE`), 4-hop `tracert` latency, DNS lookup time, Windows `BITS`/`DoSvc` background services, and `hosts` entries—with 1-click safe fixes and automatic spike mitigation.
- **Optional AI Assistant (Google Gemini or Local Ollama):** Sends real audited system, Ethernet, router hop, and live process metrics to Gemini or your local Ollama server for grounded troubleshooting.
- **Monochrome Workspace & Adjustable Inspector:** Resizable bottom process inspector drawer, Priority Mode, Rules manager, and CSV incident export.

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
