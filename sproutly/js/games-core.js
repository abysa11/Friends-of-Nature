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
      defs.forEach(d => { const b = h("b", null, d.val == null ? "0" : d.val); refs[d.k] = b; box.append(h("div", { class: "stat" }, h("small", null, d.label), b)); });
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
          h("button", { class: "btn", onclick: hooks.restart }, FON.ui("again")),
          h("button", { class: "btn alt", onclick: hooks.exit }, FON.ui("toGames"))));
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
      o.pic ? FON.pic(o.pic, { label: o.picLabel, cls: "factpic" }) : null, o.art || null,
      o.title ? FON.h("b", null, o.title) : null, o.text ? FON.h("p", null, o.text) : null,
      FON.h("button", { class: "btn", type: "button", onclick: close }, o.btn || FON.T("Дальше", "Next"))));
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
