# ♻️ BasuraBalik — Plastic-for-Points Kiosk (Innovation Pitch)

An **SDG innovation pitch website with a working interactive demo**. BasuraBalik is a solar-powered
reverse-vending kiosk for sari-sari stores, schools and barangay halls in Cagayan de Oro: drop in
PET bottles, cans and other recyclables, earn points, and trade them for load, bugas or school supplies.

Linked to **SDG 11** (Sustainable Cities), **SDG 12** (Responsible Consumption), **SDG 13** (Climate Action)
and **SDG 14** (Life Below Water).

**Live site:** https://franks1-byte.github.io/basurabalik-innovation/

![Hero](screenshots/hero.png)

## What's on the page
1. **Problem**: plastic in waterways, no incentive to segregate, recyclers lacking clean supply (EPR Act, RA 11898)
2. **How it works**: Scan → Hulog → Points → Ilisan
3. **Interactive kiosk demo**
   - Click or **drag & drop** items into the kiosk slot
   - Scanner animation; accepts PET, HDPE, aluminum and sachets, and **rejects** glass, food waste and styro with a reason
   - Points wallet, impact counter (items, grams, rough CO₂e estimate), bin-level meter that "calls the collector" when full
   - Redeem rewards (₱10 load, jeepney fare, notebook, 1 kilo bugas) with a redemption code, plus a transaction history
4. **Pilot projection calculator**: sliders for kiosks, users, items per week and recycler price per kg show items, kilos,
   recyclable sales and rewards paid, explain the sponsor funding gap, and redraw a **canvas bar chart** of a simulated barangay leaderboard
5. **Business model** with unit economics per kiosk and payback period
6. **Roadmap** and **team**

![Kiosk demo](screenshots/kiosk-demo.png)
![Projection](screenshots/projection.png)

## How to run
Open `index.html` in a browser, or run `python -m http.server 8000` and visit http://localhost:8000.

## Files
```
index.html   – pitch content
style.css    – design + kiosk styling + responsive layout
demo.js      – kiosk simulation, rewards wallet, projection calculator, canvas chart
```

## Note
This is a student concept. The kiosk, partners, leaderboard and all numbers are **illustrative projections, not real data**.

---
Made by **John Francis** — BS Computer Engineering, Liceo de Cagayan University
