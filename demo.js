// BasuraBalik interactive kiosk demo + pilot projection
(() => {
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.round(n).toLocaleString("en-PH");
  const CO2_PER_GRAM = 1.5; // ~1.5 kg CO2e per kg recycled (rough demo estimate)
  const PESO_PER_POINT = 0.2; // 50 pts = ₱10 load

  const ITEMS = [
    { id: "pet500", name: "PET bottle 500ml", emoji: "🧴", grams: 20, pts: 5, ok: true, start: 4 },
    { id: "pet15", name: "PET bottle 1.5L", emoji: "🍶", grams: 35, pts: 10, ok: true, start: 2 },
    { id: "can", name: "Aluminum can", emoji: "🥫", grams: 15, pts: 8, ok: true, start: 3 },
    { id: "hdpe", name: "Shampoo bottle (HDPE)", emoji: "🧪", grams: 30, pts: 6, ok: true, start: 2 },
    { id: "glass", name: "Glass bottle", emoji: "🍾", grams: 0, pts: 0, ok: false, start: 1, why: "Glass: dad-a sa junk shop." },
    { id: "food", name: "Tira nga pagkaon", emoji: "🍌", grams: 0, pts: 0, ok: false, start: 1, why: "Biodegradable: i-compost." },
    { id: "cup", name: "Styro cup", emoji: "🥤", grams: 0, pts: 0, ok: false, start: 1, why: "Styro dili ma-recycle diri." },
    { id: "sachet", name: "Sachet (5 pcs)", emoji: "🛍️", grams: 15, pts: 2, ok: true, start: 2 },
  ];
  const REWARDS = [
    { id: "load", name: "₱10 load", cost: 50, emoji: "📶" },
    { id: "fare", name: "Jeepney fare ₱13", cost: 65, emoji: "🚌" },
    { id: "notebook", name: "Notebook", cost: 40, emoji: "📒" },
    { id: "bugas", name: "1 kilo bugas", cost: 150, emoji: "🍚" },
  ];
  const BIN_CAPACITY = 25; // items

  let state;
  function resetState() {
    state = { points: 0, items: 0, grams: 0, bin: 0, left: Object.fromEntries(ITEMS.map((i) => [i.id, i.start])), history: [], busy: false };
  }

  // ---------------------------------------------------------- rendering
  function renderItems() {
    const box = $("items");
    box.innerHTML = "";
    ITEMS.forEach((it) => {
      const left = state.left[it.id];
      const b = document.createElement("button");
      b.className = "item" + (left ? "" : " gone");
      b.draggable = left > 0;
      b.dataset.id = it.id;
      b.innerHTML = `<span class="em">${it.emoji}</span><b>${it.name}</b><small>× ${left} nabilin</small>`;
      b.addEventListener("click", () => drop(it.id, b));
      b.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", it.id); });
      box.appendChild(b);
    });
  }

  function renderWallet() {
    $("points").textContent = fmt(state.points);
    $("iItems").textContent = fmt(state.items);
    $("iGrams").textContent = fmt(state.grams) + " g";
    $("iCo2").textContent = fmt(state.grams * CO2_PER_GRAM) + " g";
    const pct = Math.min(100, (state.bin / BIN_CAPACITY) * 100);
    $("binFill").style.width = pct + "%";
    $("binText").textContent = pct >= 100 ? "Bin full: collector notified 🚚" : `Bin ${Math.round(pct)}%`;
    const rw = $("rewards");
    rw.innerHTML = "";
    REWARDS.forEach((r) => {
      const b = document.createElement("button");
      b.className = "reward";
      b.disabled = state.points < r.cost;
      b.innerHTML = `<b>${r.emoji} ${r.name}</b><small>${r.cost} pts</small>`;
      b.addEventListener("click", () => redeem(r));
      rw.appendChild(b);
    });
    const h = $("history");
    h.innerHTML = state.history.length
      ? state.history.slice().reverse().map((x) => `<li><span>${x.text}</span><span class="${x.delta > 0 ? "plus" : "minus"}">${x.delta > 0 ? "+" : ""}${x.delta}</span></li>`).join("")
      : `<li class="muted">Wala pa.</li>`;
  }

  function screen(msg, sub, reject = false) {
    $("kMsg").textContent = msg;
    $("kSub").textContent = sub;
    $("kScreen").classList.toggle("reject", reject);
  }

  // ---------------------------------------------------------- actions
  function flyToSlot(fromEl, emoji) {
    const slot = $("slot").getBoundingClientRect();
    const src = fromEl ? fromEl.getBoundingClientRect() : slot;
    const f = document.createElement("div");
    f.className = "flying";
    f.textContent = emoji;
    f.style.left = src.left + src.width / 2 - 18 + "px";
    f.style.top = src.top + src.height / 2 - 18 + "px";
    document.body.appendChild(f);
    requestAnimationFrame(() => {
      const dx = slot.left + slot.width / 2 - (src.left + src.width / 2);
      const dy = slot.top + slot.height / 2 - (src.top + src.height / 2);
      f.style.transform = `translate(${dx}px, ${dy}px) rotate(120deg) scale(.5)`;
      f.style.opacity = "0";
    });
    setTimeout(() => f.remove(), 600);
  }

  function drop(id, fromEl) {
    const it = ITEMS.find((x) => x.id === id);
    if (!it || state.left[id] <= 0 || state.busy) return;
    if (state.bin >= BIN_CAPACITY) { screen("Puno na ang bin", "Hulat sa collector 🚚", true); return; }
    state.busy = true;
    flyToSlot(fromEl, it.emoji);
    screen("Gi-scan…", it.name);
    const line = $("scanLine");
    line.classList.remove("run"); void line.offsetWidth; line.classList.add("run");
    setTimeout(() => {
      if (it.ok) {
        state.left[id] -= 1;
        state.points += it.pts;
        state.items += 1;
        state.grams += it.grams;
        state.bin += 1;
        state.history.push({ text: `${it.emoji} ${it.name}`, delta: it.pts });
        screen(`+${it.pts} pts! ✅`, `${it.name} · ${it.grams} g`);
        const p = $("points");
        p.classList.add("bump");
        setTimeout(() => p.classList.remove("bump"), 200);
      } else {
        state.left[id] -= 1; // user takes it back out and disposes properly
        screen("Dili madawat ✋", it.why, true);
      }
      state.busy = false;
      renderItems();
      renderWallet();
    }, 1450);
  }

  function redeem(r) {
    if (state.points < r.cost) return;
    state.points -= r.cost;
    state.history.push({ text: `${r.emoji} ${r.name}`, delta: -r.cost });
    const code = "BB-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    screen(`${r.emoji} Na-redeem!`, `Code ${code}: ipakita sa tindahan`);
    renderWallet();
  }

  // drag & drop
  const slot = $("slot");
  slot.addEventListener("dragover", (e) => { e.preventDefault(); slot.classList.add("over"); });
  slot.addEventListener("dragleave", () => slot.classList.remove("over"));
  slot.addEventListener("drop", (e) => {
    e.preventDefault();
    slot.classList.remove("over");
    const id = e.dataTransfer.getData("text/plain");
    drop(id, document.querySelector(`.item[data-id="${id}"]`));
  });
  $("resetDemo").addEventListener("click", () => { resetState(); screen("Hulog na! 👇", "Ready to scan"); renderItems(); renderWallet(); });

  // ---------------------------------------------------------- projection
  const AVG_GRAMS = 22, AVG_PTS = 6.5, WEEKS = 4.33;
  const BARANGAYS = [["Carmen", 1.25], ["Lapasan", 1.1], ["Bulua", 0.95], ["Macasandig", 0.85], ["Nazareno", 0.75], ["Kauswagan", 0.6]];

  function project() {
    const k = +$("kiosks").value, u = +$("users").value, w = +$("perWeek").value, price = +$("price").value;
    $("kOut").textContent = k; $("uOut").textContent = u; $("wOut").textContent = w; $("pOut").textContent = price;
    const items = k * u * w * WEEKS;
    const kg = (items * AVG_GRAMS) / 1000;
    const sales = kg * price;
    const rewards = items * AVG_PTS * PESO_PER_POINT;
    $("pItems").textContent = fmt(items);
    $("pKg").textContent = fmt(kg);
    $("pRev").textContent = "₱" + fmt(sales);
    $("pPts").textContent = "₱" + fmt(rewards);
    $("pGap").textContent = rewards > sales
      ? `Rewards cost ₱${fmt(rewards - sales)} more than recyclable sales. EPR brand sponsors cover this gap.`
      : `Recyclable sales cover all rewards with ₱${fmt(sales - rewards)} left over.`;
    drawChart(kg / BARANGAYS.length);
  }

  function drawChart(avgKg) {
    const c = $("chart");
    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth || 900, H = Math.round(W * 0.31);
    c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const data = BARANGAYS.map(([n, f]) => [n, avgKg * f]).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...data.map((d) => d[1])) || 1;
    const left = 110, right = 90, top = 18, rowH = (H - top * 2) / data.length;
    const colors = ["#0e8a5f", "#0b6e7a", "#3f7e44", "#5aa36b", "#7dbb86", "#a3d0a8"];
    g.font = "600 13px Segoe UI, system-ui, sans-serif";
    g.textBaseline = "middle";
    data.forEach(([name, v], i) => {
      const y = top + i * rowH + rowH * 0.15, h = rowH * 0.7;
      const len = ((W - left - right) * v) / max;
      g.fillStyle = "#0f2a22";
      g.textAlign = "right";
      g.fillText((i === 0 ? "🏆 " : "") + name, left - 10, y + h / 2);
      g.fillStyle = colors[i];
      g.beginPath();
      if (g.roundRect) g.roundRect(left, y, Math.max(len, 4), h, 6); else g.rect(left, y, Math.max(len, 4), h);
      g.fill();
      g.fillStyle = "#0f2a22";
      g.textAlign = "left";
      g.fillText(fmt(v) + " kg", left + len + 8, y + h / 2);
    });
  }

  ["kiosks", "users", "perWeek", "price"].forEach((id) => $(id).addEventListener("input", project));
  window.addEventListener("resize", project);

  resetState();
  renderItems();
  renderWallet();
  project();
})();
