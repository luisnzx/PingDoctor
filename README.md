<p align="center">
  <img src="assets/logo.png" alt="PingDoctor" width="220" />
</p>

# PingDoctor

Real-time Windows latency doctor, active game/call RTT & max tracker, deep Ethernet/Wi-Fi/router auditor, and 1-click Priority Mode with optional Gemini / Local Ollama AI diagnostics.

## Features
- **Dual Latency Probe (Internet + Router) & Session Max:** Separates local Wi-Fi/router congestion and link bufferbloat from ISP saturation while tracking baseline, P95, and session max (`Máx ms`).
- **Active Game / Call Ping + Max:** Measures direct server latency (`ICMP` / `TCP`) and session max for active games and calls (`Fortnite`, `VALORANT`, `CS2`, `Discord`, `Zoom`, `Teams`, etc.).
- **QoS Bandwidth Limiter + 1-Click Priority Mode:** Boosts games/calls, pauses background updaters or applies per-app Windows QoS speed caps (`500 KB/s`, `1 MB/s`, `2 MB/s`), and restores everything cleanly on exit.
- **3-Phase Bufferbloat Test (`A+`–`F`):** Measures idle vs download vs upload latency delta and real throughput.
- **DNS Benchmarker + 1-Click Switch:** Compares your current DNS against Cloudflare, Google, Quad9, and OpenDNS and lets you apply or reset to DHCP in one click.
- **Wi-Fi Channel Audit & 100 Mbps Link Alert:** Flags `2.4 GHz` band, weak signal, crowded Wi-Fi channels, and degraded `100 Mbps` Ethernet negotiation.
- **ISP Proof Report & Persistent History:** Saves spikes and diagnostics across sessions and exports clean technical reports for ISP support.
- **Floating Mini HUD & 5 Handcrafted Themes:** Always-on-top mini overlay + 5 non-slop themes (`Editorial Graphite`, `Commercial Studio`, `Midnight OLED`, `Daylight Paper`, `Amber Oscilloscope`) with full **ES / EN** parity.
- **Optional AI Assistant (Google Gemini or Local Ollama):** Multi-turn diagnostic chat backed by real Ethernet, router, `tracert`, DNS, and process telemetry.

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
