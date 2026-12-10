/* Общие помощники для игр. */
window.FON = window.FON || {};
FON.games = [];
FON.register = g => FON.games.push(g);
FON.board = () => document.body.classList.contains("board");

FON.h = function (tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (k === "class") e.className = v;
    else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
};

FON.R = {
  rnd: (a, b) => a + Math.random() * (b - a),
  ri: n => Math.random() * n | 0,
  pick: a => a[Math.random() * a.length | 0],
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }
};

/* Иконка + подпись для кнопок. Картинка слева/сверху, подпись мелко. */
FON.item = function (key, label, o) {
  o = o || {};
  return FON.h("span", { class: "item" + (o.cls ? " " + o.cls : "") }, FON.pic(key, { label, size: o.size }), label ? FON.h("span", { class: "cap" }, label) : null);
};

/* Раскраска клетки. o: {bg, ring, fg, txt, pic (ключ), badge (ключ угловой картинки), dim} */
FON.paint = function (btn, o) {
  btn.style.background = o.bg || "#fff"; btn.style.borderColor = o.ring || "#0a2a1a"; btn.style.borderWidth = o.ring ? "4px" : "2px";
  btn.style.color = o.fg || "#0a2a1a"; btn.innerHTML = "";
  if (o.pic) btn.append(FON.pic(o.pic, { cls: "cellpic", label: o.label }));
  if (o.badge) btn.append(FON.pic(o.badge, { cls: "cellbadge", label: o.blabel }));
  if (o.txt != null && o.txt !== "") btn.append(FON.h("span", { class: "celltxt" }, o.txt));
  btn.style.opacity = o.dim ? ".55" : "";
};

/* Контекст игры: всё, что игра создаёт (таймеры, слушатели), чистится автоматически. */
/* Иконки (24×24, линия 2px). Первоклассники читают медленно: рядом с числом и на кнопках — картинка. */
FON.ICON = {
  back: '<path d="M15 18l-6-6 6-6"/>', chev: '<path d="M9 18l6-6-6-6"/>',
  student: '<path d="M4 9l8-4 8 4-8 4-8-4z"/><path d="M8 11v4c0 1.5 1.8 3 4 3s4-1.5 4-3v-4"/><path d="M20 9v5"/>',
  teacher: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  board: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  check: '<path d="M5 12l5 5L20 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.1-5.1a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>',
  drop: '<path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z"/>',
  bee: '<ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M7 13h10M7.6 16.5h8.8M10 8C8 4.5 4.5 5 5.5 8.5M14 8c2-3.5 5.5-3 4.5.5"/>',
  tree: '<path d="M12 3l6 9h-3l4 6H5l4-6H6z"/><path d="M12 18v3"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  hand: '<path d="M9 13V5a1.5 1.5 0 0 1 3 0v6M12 10V4a1.5 1.5 0 0 1 3 0v7M15 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.4-1.8L9 15"/>',
  city: '<path d="M3 21h18M5 21V9l5-3v15M10 21V4h9v17"/><path d="M13 8h3M13 12h3M13 16h3"/>'
};
FON.icon = n => FON.h("span", { class: "ic ic-" + n, "aria-hidden": "true", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (FON.ICON[n] || "") + "</svg>" });
/* Кнопка «иконка + короткое слово» */
FON.ibtn = (ic, label, cls, onclick) => FON.h("button", { class: "btn" + (cls ? " " + cls : ""), type: "button", onclick }, FON.icon(ic), FON.h("span", null, label));

FON.makeCtx = function (el, hooks) {
  const h = FON.h, T = FON.T;
  const cleanups = [];
  const ctx = {
    el, over: false, h, T, R: FON.R, exit: () => hooks.exit(),
    raf(fn) {
      let last = performance.now(), id;
      const f = now => {
        if (ctx.over) return;
        const dt = Math.min((now - last) / 1000, 0.05); last = now;
        fn(dt); id = requestAnimationFrame(f);
      };
      id = requestAnimationFrame(f);
      cleanups.push(() => cancelAnimationFrame(id));
    },
    every(fn, ms) { const id = setInterval(() => { if (!ctx.over) fn(); }, ms); cleanups.push(() => clearInterval(id)); return id; },
    after(fn, ms) { const id = setTimeout(() => { if (!ctx.over) fn(); }, ms); cleanups.push(() => clearTimeout(id)); },
    on(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); cleanups.push(() => target.removeEventListener(ev, fn, opts)); },
    hud(defs) {
      const box = h("div", { class: "hud" }), refs = {};
      defs.forEach(d => { const b = h("b", null, d.val == null ? "0" : d.val); refs[d.k] = b; box.append(h("div", { class: "stat" + (d.ic ? " has-ic" : ""), title: d.label }, d.ic ? FON.icon(d.ic) : null, h("small", null, d.label), b)); });
      ctx.el.append(box);
      /* значение подпрыгивает, когда меняется: ребёнок видит, что очки пришли */
      const bump = b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); };
      return { set(k, v) { const b = refs[k]; if (!b) return; if (v && v.nodeType) { b.textContent = ""; b.append(v); bump(b); } else { const nv = String(v); if (b.textContent !== nv) { b.textContent = nv; if (ctx.el.isConnected) bump(b); } } } };
    },
    canvas(w, h2) {
      const cv = h("canvas", { class: "cv" }), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h2 * dpr; cv.style.aspectRatio = w + "/" + h2;
      const g = cv.getContext("2d"); g.scale(dpr, dpr);
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h2 / r.height }; };
      return { cv, g, w, h: h2, pos };
    },
    meter(label, cls) {
      const bar = h("i"), val = h("span", null, "0");
      const row = h("div", { class: "mrow" }, h("span", null, label), h("div", { class: "meter " + (cls || "") }, bar), val);
      return { row, set(v, max) { max = max || 100; bar.style.width = FON.R.clamp(v / max * 100, 0, 100) + "%"; val.textContent = Math.round(v); } };
    },
    end(score, win, msg, max) {
      if (ctx.over) return; ctx.over = true; cleanups.forEach(f => f()); score = Math.max(0, Math.round(score));
      /* звёзды и личный рекорд (хранится в этом браузере) */
      const g = FON.games.find(x => x.id === hooks.id), mx = max || (g && g.max) || 0;
      const stars = !mx ? (win ? 3 : score > 0 ? 1 : 0) : score >= mx * 0.85 ? 3 : score >= mx * 0.55 ? 2 : score > 0 ? 1 : 0;
      const bestKey = "fon_best_" + FON.walletKey + "_" + hooks.id; let prevBest = 0;
      try { prevBest = +localStorage.getItem(bestKey) || 0; if (score > prevBest) localStorage.setItem(bestKey, String(score)); } catch (e) {}
      const record = hooks.id && score > prevBest && prevBest > 0;
      const sub = hooks.submit(score);
      const coins = score > 0 && hooks.coins ? hooks.coins(score) : 0;
      if (win) FON.sfx.win(); else FON.sfx.done();
      el.innerHTML = "";
      const box = h("div", { class: "gainbox" }), right = h("div");
      const left = h("div", { class: "end" },
        h("h2", null, win ? FON.ui("win") : FON.ui("gameOver")),
        h("div", { class: "stars", "aria-label": stars + "/3" }, [0, 1, 2].map(i => h("span", { class: i < stars ? "on" : "" }, "★"))),
        countUp(h("div", { class: "big" }, "0"), score), h("p", { class: "sub", style: { margin: "6px auto 6px" } }, FON.ui("score") + (msg ? " · " + msg : "")),
        h("p", { class: "bestline" }, record ? FON.T("Новый рекорд! Было: ", "New record! Before: ") + prevBest : prevBest ? FON.T("Твой рекорд: ", "Your best: ") + Math.max(prevBest, score) : FON.T("Это твой первый результат в этой игре.", "This is your first score in this game.")),
        coins ? h("p", { class: "coinline" }, "+" + coins + " " + FON.coinWord(coins) + FON.T(" для «Своего леса»", " for “My Forest”")) : null, box,
        h("div", { class: "btnrow", style: { justifyContent: "center" } },
          FON.ibtn("replay", FON.ui("again"), "", hooks.restart),
          FON.ibtn("grid", FON.ui("toGames"), "alt", hooks.exit)));
      el.append(h("div", { class: sub ? "two" : "" }, left, right));
      if (sub) sub.then(r => {
        if (!r || !el.isConnected) return;
        const chip = h("div", { class: "gainchip" }, h("b", null, "+" + r.gained), h("span", null, FON.ui("forestGain")));
        const f = FON.forest({ compact: true }); box.append(chip); right.append(f.el); f.animate(r.total - r.gained, r.total, chip, r.gained);
      }).catch(() => {});
    },
    destroy() { ctx.over = true; cleanups.forEach(f => f()); cleanups.length = 0; }
  };
  return ctx;
};

/* Счёт на финале набегает от 0 до результата (ease-out, ~0.8 с). */
function countUp(el, to) {
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !to) { el.textContent = to; return el; }
  const dur = Math.min(900, 400 + to * 4), t0 = performance.now() + 150; let seen = false;
  (function f(now) {
    const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e); if (el.isConnected) seen = true;
    if (k < 1 && (el.isConnected || !seen)) requestAnimationFrame(f); else if (k < 1) el.textContent = to;
  })(performance.now());
  return el;
}

/* Игровое поле из кнопок-клеток. */
FON.grid = function (ctx, cols, rows, onClick, maxW) {
  const h = ctx.h, k = FON.board() ? 1.6 : 1;
  const box = h("div", { class: "cells", style: { gridTemplateColumns: "repeat(" + cols + ",1fr)", maxWidth: Math.round((maxW || 640) * k) + "px", margin: "0 auto" } });
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const b = h("button", { class: "cell", type: "button", onclick: () => onClick(x, y, b) });
    cells.push(b); box.append(b);
  }
  return { box, at: (x, y) => cells[y * cols + x], cells };
};


/* ================== Движок взаимодействия ================== */

/* Короткие звуки без файлов (Web Audio). Выключаются кнопкой в игре. */
FON.sfx = (function () {
  let ac = null, muted = false;
  try { muted = localStorage.getItem("fon_mute") === "1"; } catch (e) {}
  function play(notes, dur, type, vol) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      let t = ac.currentTime;
      notes.forEach(f => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); t += dur * 0.85;
      });
    } catch (e) {}
  }
  return {
    good: () => play([660, 880], 0.1),
    bad: () => play([240, 180], 0.14, "square", 0.05),
    pop: () => play([520], 0.06, "sine", 0.08),
    pick: () => play([440], 0.05, "sine", 0.06),
    coin: () => play([988, 1319], 0.07, "square", 0.04),
    win: () => play([523, 659, 784, 1047], 0.13),
    done: () => play([523, 440], 0.15),
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem("fon_mute", muted ? "1" : "0"); } catch (e) {} return muted; }
  };
})();

/* Монеты для игры «Свой лес». Копятся отдельно у каждого ученика (или у доски) в этом браузере. */
FON.walletKey = "solo";
FON.wallet = {
  get() { try { return +localStorage.getItem("fon_coins_" + FON.walletKey) || 0; } catch (e) { return 0; } },
  set(v) { try { localStorage.setItem("fon_coins_" + FON.walletKey, String(Math.max(0, Math.round(v)))); } catch (e) {} },
  add(n) { FON.wallet.set(FON.wallet.get() + n); return n; },
  spend(n) { const c = FON.wallet.get(); if (c < n) return false; FON.wallet.set(c - n); return true; }
};
FON.coinWord = n => { if (FON.lang === "kk") return "тиын"; if (FON.lang !== "ru") return n === 1 ? "coin" : "coins"; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? "монета" : a >= 2 && a <= 4 && (b < 12 || b > 14) ? "монеты" : "монет"; };
FON.coinsFor = score => Math.max(1, Math.round(score / 5));

/* Обратная связь: подсветка, всплывающий текст. */
FON.fx = {
  flash(el, ok) {
    if (!el) return; const c = ok ? "fx-ok" : "fx-no";
    el.classList.remove("fx-ok", "fx-no"); void el.offsetWidth; el.classList.add(c);
    setTimeout(() => el.classList.remove(c), 650);
  },
  float(el, text, ok) {
    if (!el || !el.isConnected) return; const r = el.getBoundingClientRect();
    const f = FON.h("div", { class: "fx-float " + (ok === false ? "no" : "ok") }, text);
    f.style.left = r.left + r.width / 2 + "px"; f.style.top = r.top + "px"; document.body.append(f);
    setTimeout(() => f.remove(), 900);
  }
};

/* Перетаскивание мышью, пальцем или на интерактивной доске.
 * o.targets()  — список элементов, куда можно бросить
 * o.drop(target, ev, el) — вернуть true (принято), false (вернуть на место) или "keep" (игра сама ставит элемент)
 * o.tap(el)    — простое нажатие без перетаскивания (для тех, кому так проще)
 * o.move(ev, el) — вернуть "cancel", чтобы прервать перетаскивание
 * o.can()      — можно ли сейчас тянуть */
FON.drag = function (ctx, el, o) {
  el.classList.add("dg");
  ctx.on(el, "pointerdown", e => {
    if (e.button > 0 || (o.can && !o.can()) || el._dragging) return;
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sy = e.clientY; let moved = false, over = null, done = false, scrollMode = false, lastX = e.clientX, auto = 0, lastEv = e;
    const dock = el.closest(".dock"); let offY = 0, armed = false;
    el._dragging = true;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const hit = ev => { const ts = o.targets ? o.targets() : []; for (const t of ts) { if (t === el || !t.isConnected) continue; const b = t.getBoundingClientRect(); if (ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom) return t; } return null; };
    const setOver = t => { if (t !== over) { if (over) over.classList.remove("over"); over = t; if (t) t.classList.add("over"); } };
    const finish = () => { done = true; el._dragging = false; cancelAnimationFrame(auto); auto = 0; el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", cancel); setOver(null); el.classList.remove("dragging"); };
    const back = () => { el.style.transition = "transform .22s ease-out"; el.style.transform = ""; setTimeout(() => { el.style.transition = ""; }, 240); };
    const move = ev => {
      if (done) return; const dx = ev.clientX - sx, dy = ev.clientY - sy; lastEv = ev;
      /* в нижней панели движение вбок листает панель, а не тащит предмет */
      if (scrollMode) { dock.scrollLeft -= ev.clientX - lastX; lastX = ev.clientX; return; }
      if (!moved && dock && Math.abs(dx) + Math.abs(dy) > 10 && !(dy < 0 && -dy >= Math.abs(dx) * 0.3)) { scrollMode = true; lastX = ev.clientX; return; }
      if (!moved && Math.abs(dx) + Math.abs(dy) > (dock ? 10 : 6)) { moved = true; el.classList.add("dragging"); FON.sfx.pick(); }
      if (!moved) return;
      /* у края экрана страница прокручивается сама, чтобы можно было дотянуть предмет куда нужно */
      const edge = 70, vh = window.innerHeight, atEdge = ev.clientY < edge || ev.clientY > vh - edge;
      /* включаем только после того, как палец побывал вне краёв: иначе тянуть из нижней панели было бы нельзя */
      if (!atEdge) armed = true;
      if (atEdge && armed && !auto) {
        const step = () => { if (done) return; const y = lastEv.clientY, d = y < edge ? -(edge - y) / 4 : y > vh - edge ? (y - (vh - edge)) / 4 : 0; if (!d) { auto = 0; return; }
          const before = window.scrollY; window.scrollBy(0, d); const moved2 = window.scrollY - before; if (!dock) offY -= moved2; el.style.transform = "translate(" + (lastEv.clientX - sx) + "px," + (lastEv.clientY - sy - offY) + "px)"; auto = requestAnimationFrame(step); };
        auto = requestAnimationFrame(step);
      }
      el.style.transform = "translate(" + dx + "px," + (dy - offY) + "px)";
      setOver(hit(ev));
      if (o.move && o.move(ev, el) === "cancel") { finish(); back(); }
    };
    const up = ev => {
      if (done) return; const t = moved ? hit(ev) : null; const wasScroll = scrollMode; finish();
      if (wasScroll) return;
      if (!moved) { el.style.transform = ""; if (o.tap) o.tap(el, ev); return; }
      const res = o.drop ? o.drop(t, ev, el) : false;
      if (res === "keep") { el.style.transform = ""; return; }
      if (res) el.style.transform = ""; else back();
    };
    const cancel = () => { if (done) return; finish(); back(); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", cancel);
  });
};

/* Карточка поверх игры (интересный факт, итог уровня). Возвращает Promise, когда ребёнок нажал кнопку. */
FON.card = function (ctx, o) {
  return new Promise(res => {
    const close = () => { wrap.remove(); res(); };
    const wrap = FON.h("div", { class: "cardwrap" }, FON.h("div", { class: "factcard" + (o.ok === false ? " no" : o.ok ? " ok" : "") },
      o.ok === true || o.ok === false ? FON.h("span", { class: "verdict" }, FON.icon(o.ok ? "check" : "x")) : null,
      o.pic ? FON.pic(o.pic, { label: o.picLabel, cls: "factpic" }) : null, o.art || null,
      o.title ? FON.h("b", null, o.title) : null, o.text ? FON.h("p", null, o.text) : null,
      FON.h("button", { class: "btn", type: "button", onclick: close }, FON.h("span", null, o.btn || FON.T("Дальше", "Next")), FON.icon("next"))));
    ctx.el.append(wrap);
    const b = wrap.querySelector("button"); try { b.focus({ preventScroll: true }); } catch (e) {}
  });
};

/* Предмет-картинка с подписью для игр. */
FON.thing = (key, label, cls) => FON.h("div", { class: "thing" + (cls ? " " + cls : "") }, FON.pic(key, { label }), FON.h("span", null, label));

/* Нажатие на любой предмет даёт ответ: подсветка, звук и пояснение в строке под игрой. */
FON.poke = function (el, text, logEl) {
  if (!el) return; el.classList.remove("poked"); void el.offsetWidth; el.classList.add("poked");
  setTimeout(() => el.classList.remove("poked"), 600); FON.sfx.pop();
  if (logEl && text) { logEl.classList.remove("no"); logEl.textContent = text; }
};
