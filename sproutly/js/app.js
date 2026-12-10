(function () {
  const h = FON.h, ui = FON.ui, API = FON_API;
  const app = document.getElementById("app");
  let S = { view: "home" }, session = null, room = null, current = null, timers = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const load = (st, k) => { try { return JSON.parse(st.getItem(k)); } catch (e) { return null; } };
  const save = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) {} };
  session = load(localStorage, "fon_session") || load(sessionStorage, "fon_session"); room = load(localStorage, "fon_room");
  const CODE_RE = /[^A-HJ-NP-Z2-9]/g; /* код комнаты: A–Z и 2–9 без похожих I, O, 0, 1 */
  /* Похожие кириллические буквы превращаем в латинские: ребёнок может печатать на русской раскладке. */
  const CYR = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "Р": "P", "С": "C", "Т": "T", "Х": "X", "У": "Y", "З": "3" };


  function stopAll() { if (current) { current.destroy(); current = null; } timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; }
  /* Навигация с историей браузера: системная кнопка «Назад» возвращает на предыдущий экран, а не уводит с сайта.
   * Экран «Сажаем лес» в историю не попадает. */
  const NO_HISTORY = { tmake: 1 };
  function go(view, extra, opt) {
    stopAll(); const prev = S.view; S = Object.assign({ view }, extra || {});
    const st = { S }, replace = (opt && opt.replace) || NO_HISTORY[prev] || NO_HISTORY[view];
    try { replace ? history.replaceState(st, "") : history.pushState(st, ""); } catch (e) {}
    render(); window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", e => {
    const next = (e.state && e.state.S) || { view: "home" };
    if (NO_HISTORY[next.view]) return history.back();
    stopAll(); S = next; render(); window.scrollTo(0, 0);
  });
  /* Выйти посреди игры можно, но спросим, чтобы ребёнок не потерял очки случайным нажатием. */
  const inGame = () => S.view === "play" && current && !current.over;
  const leaveGameOk = () => !inGame() || confirm(ui("exitGameQ"));
  const gname = g => FON.T(g.name[0], g.name[1]);
  /* Иконки: один стиль (обводка 2px, скруглённые концы, 24×24). */
  const ICON = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    chev: '<path d="M9 18l6-6-6-6"/>',
    student: '<path d="M4 9l8-4 8 4-8 4-8-4z"/><path d="M8 11v4c0 1.5 1.8 3 4 3s4-1.5 4-3v-4"/><path d="M20 9v5"/>',
    teacher: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
    board: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    check: '<path d="M5 12l5 5L20 7"/>'
  };
  const icon = n => h("span", { class: "ic", "aria-hidden": "true", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + "</svg>" });
  const backBtn = (fn, label) => h("button", { class: "back", type: "button", onclick: fn }, icon("back"), h("span", { class: "back-tx" }, label || ui("back")));
  const pick = (ic, title, desc, onclick, extra) => h("button", { class: "card pick" + (extra ? " " + extra : ""), type: "button", onclick },
    h("span", { class: "pick-ic" }, icon(ic)), h("span", { class: "pick-tx" }, h("b", null, title), desc ? h("small", null, desc) : null), h("span", { class: "chev" }, icon("chev")));
  const busy = (btn, on) => { btn.disabled = on; btn.classList.toggle("loading", on); btn.setAttribute("aria-busy", String(on)); };
  const gdesc = g => FON.T(g.desc[0], g.desc[1]);
  /* Поле кода: только допустимые знаки, сразу заглавные; после 5 знаков фокус уходит дальше. */
  function codeInput(id, next) {
    const el = h("input", { class: "in code-in", id, placeholder: "•••••", maxlength: "5", inputmode: "text", autocapitalize: "characters", autocomplete: "off", autocorrect: "off", spellcheck: "false", "aria-describedby": id + "-hint" });
    el.addEventListener("input", () => {
      const v = [...el.value.toUpperCase()].map(c => CYR[c] || c).join("").replace(CODE_RE, "").slice(0, 5);
      if (v !== el.value) el.value = v;
      if (v.length === 5 && next) next();
    });
    return el;
  }
  const bestOf = (key, id) => { try { return +localStorage.getItem("fon_best_" + key + "_" + id) || 0; } catch (e) { return 0; } };

  function setLang(l) {
    if (FON.lang === l) return;
    const values = [...app.querySelectorAll("input")].map(input => ({ value: input.value, start: input.selectionStart, end: input.selectionEnd, focused: document.activeElement === input }));
    FON.lang = l; try { localStorage.setItem("fon_lang", l); } catch (e) {}
    render({ quiet: true });
    [...app.querySelectorAll("input")].forEach((input, i) => {
      if (!values[i]) return;
      input.value = values[i].value;
      if (values[i].focused) input.focus();
      if (values[i].focused && values[i].start != null) input.setSelectionRange(values[i].start, values[i].end);
    });
  }
  document.getElementById("lru").onclick = () => setLang("ru");
  document.getElementById("len").onclick = () => setLang("en");
  document.getElementById("lkk").onclick = () => setLang("kk");
  document.getElementById("brand").onclick = () => { if (leaveGameOk()) go("home"); };
  function banner() { const d = document.getElementById("banner"); if (!d) return; d.innerHTML = ""; if (API.isDemo()) d.append(h("div", null, ui("demo"))); }
  API.onDemo(banner);

  function goalBar(id) {
    const txt = FON.T(FON.goals[id][0], FON.goals[id][1]);
    return h("p", { class: "goal" }, txt);
  }
  function gameCards(playable, board, walletKey) {
    return h("div", { class: "gcards" }, FON.games.map(g => {
      const best = walletKey && !g.noScore ? bestOf(walletKey, g.id) : 0;
      const body = [h("b", null, gname(g)), h("small", null, gdesc(g))];
      if (playable && best) body.splice(1, 0, h("span", { class: "best" }, ui("best") + ": " + best));
      if (playable) body.push(h("span", { class: "btn sm", "aria-hidden": "true" }, ui("play")));
      return h(playable ? "button" : "div", { class: "gcard" + (playable ? "" : " static"), type: playable ? "button" : null, onclick: playable ? () => go("play", { id: g.id, board, fromList: true }) : null },
        h("span", { class: "cover" }, FON.pic("game/" + g.id, { label: gname(g) })), h("span", { class: "gbody" }, body));
    }));
  }
  function watchForest(code, f, onPlayers) {
    const tick = async () => { try { const r = await API.getRoom(code); f.set(r.total); if (onPlayers) onPlayers(r.players); } catch (e) {} };
    tick(); timers.push(setInterval(tick, 5000));
  }
  function fsBtn() {
    const b = h("button", { class: "btn alt sm fsbtn", type: "button" });
    const upd = () => { b.innerHTML = ""; b.append(document.fullscreenElement ? ui("exitFs") : ui("fullscreen")); };
    b.onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} setTimeout(upd, 300); };
    upd(); return b;
  }
  function soundBtn() {
    const b = h("button", { class: "btn alt sm soundbtn", type: "button" });
    const upd = () => { b.textContent = FON.sfx.muted ? ui("soundOff") : ui("soundOn"); b.setAttribute("aria-pressed", String(!FON.sfx.muted)); };
    b.onclick = () => { FON.sfx.toggle(); upd(); }; upd(); return b;
  }
  function roomBar(code, onBack, extra) {
    return h("div", { class: "roombar" }, backBtn(onBack, ui("toHome")),
      h("span", { class: "codechip" }, ui("roomCode") + ": ", h("b", null, code)), extra);
  }

  const views = {
    home() {
      const hero = h("section", { class: "hero" },
        h("div", { class: "hero-copy" },
          h("span", { class: "tag" }, icon("leaf"), ui("eyebrow")),
          h("h1", null, ui("heroTitle")),
          h("p", { class: "lead" }, ui("heroLead")),
          h("div", { class: "roles" },
            session ? pick("student", ui("backToRoom"), ui("roomCode") + ": " + session.code + " · " + session.name, () => go("sroom"), "pick-main")
              : pick("student", ui("student"), ui("studentD"), () => go("student"), "pick-main"),
            pick("teacher", ui("teacher"), ui("teacherD"), () => go("tchoice")))),
        h("div", { class: "hero-art" }, h("img", { src: "assets/img/home-hero.webp", alt: "", width: "1280", height: "792" })));
      const how = h("section", { class: "section" },
        h("div", { class: "section-head" }, h("h2", null, ui("howTitle")), h("p", null, ui("howLead"))),
        h("ol", { class: "steps" }, ui("how").map(x => h("li", null, h("b", null, x[0]), h("p", null, x[1])))));
      const phases = h("section", { class: "section" },
        h("div", { class: "section-head" }, h("h2", null, ui("phasesTitle")), h("p", null, ui("phasesLead"))),
        h("div", { class: "phases" }, ui("phaseNames").map((n, i) => h("figure", null,
          h("div", { class: "ph-img" }, h("img", { src: "assets/img/forest-phase" + (i + 1) + ".webp", alt: n, loading: "lazy", width: "1280", height: "731" })),
          h("figcaption", null, n, h("span", null, ui("stage") + " " + (i + 1)))))));
      requestAnimationFrame(() => { reveal(how.querySelectorAll(".steps li")); reveal(phases.querySelectorAll(".phases figure")); });
      hero.querySelectorAll("img").forEach(softImg); phases.querySelectorAll("img").forEach(softImg);
      return [hero, how, phases];
    },
    tchoice() {
      const cards = [];
      if (room) cards.push(pick("leaf", ui("tContinue"), ui("roomCode") + ": " + room.code, () => go("troom")));
      cards.push(pick("plus", ui("tNew"), ui("tNewD"), () => go("tmode")));
      cards.push(pick("key", ui("tOpen"), ui("tOpenD"), () => go("topen")));
      return [h("section", { class: "teacher-choice" },
        backBtn(() => go("home")),
        h("h2", null, ui("teacher")),
        h("div", { class: "grid teacher-actions" }, cards))];
    },
    topen() {
      const code = codeInput("f-code");
      const err = h("p", { class: "err", role: "alert" }), btn = h("button", { class: "btn lg", type: "button", onclick: open }, ui("openBtn"));
      async function open() {
        const c = code.value.trim().toUpperCase(); if (!c) return err.textContent = ui("needCode");
        busy(btn, true); err.textContent = "";
        try { const r = await API.getRoom(c); room = { code: r.code, group: r.group, mode: r.mode }; save(localStorage, "fon_room", room); go("troom"); }
        catch (e) { err.textContent = e.status === 404 ? ui("notFound") : ui("netErr"); busy(btn, false); }
      }
      code.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
      setTimeout(() => code.focus(), 0);
      return [h("section", { class: "center-flow form-flow" },
        backBtn(() => go("tchoice")),
        h("div", { class: "flow-content" }, h("h2", null, ui("tOpen")), h("p", { class: "sub" }, ui("tOpenD")),
          h("div", { class: "card flow-form" }, h("label", { class: "field-label", for: "f-code" }, ui("enterCode")), code, btn, err)))];
    },
    tmode() {
      const opt = (mode, ic, t, d) => pick(ic, t, d, () => makeRoom(0, mode));
      [1, 2, 3, 4].forEach(n => { const im = new Image(); im.src = "assets/img/sprout-" + n + ".webp"; }); /* кадры загрузки — заранее */
      return [h("section", { class: "center-flow choice-flow" },
        backBtn(() => go("tchoice")),
        h("div", { class: "flow-content" }, h("h2", null, ui("chooseMode")), h("p", { class: "sub" }, ui("chooseModeD")),
          h("div", { class: "grid mode-options" }, opt("board", "board", ui("board"), ui("boardD")), opt("phones", "phone", ui("phones"), ui("phonesD")))))];
    },
    tmake() {
      /* Росток растёт синхронно с подписями: земля → капли → стебель и листья → солнце. */
      const DUR = 2.8, step = h("p", { class: "step", "aria-live": "polite" }, ui("steps")[0]); let i = 0;
      timers.push(setInterval(() => {
        if (i >= 3) return; i++; step.textContent = ui("steps")[i];
        step.animate([{ opacity: 0, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      }, DUR * 1000 / 4));
      /* Кадры роста ростка (IFA2IG, FLUX.2 klein): семечко → росток → два листа → пышный росток. */
      const art = h("div", { class: "grow", "aria-hidden": "true" }, [1, 2, 3, 4].map(n => h("img", { class: "sf sf" + n, src: "assets/img/sprout-" + n + ".webp", alt: "", width: "380", height: "470", decoding: "async" })));
      return [h("div", { class: "creating", role: "status" }, art, h("h2", null, ui("creating")), step)];
    },
    treveal() {
      const board = room.mode === "board";
      const label = h("span", { class: "btn-label" }, ui("copy"));
      const copy = h("button", { class: "btn alt", type: "button", onclick: async () => {
        try { await navigator.clipboard.writeText(room.code); } catch (e) {}
        /* смена подписи через короткий blur, чтобы не было «двух состояний» поверх друг друга */
        label.replaceChildren(icon("check"), ui("copied"));
        label.animate([{ filter: "blur(2px)", opacity: .5 }, { filter: "blur(0)", opacity: 1 }], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        clearTimeout(copy._t); copy._t = setTimeout(() => { if (label.isConnected) label.replaceChildren(ui("copy")); }, 2000);
      } }, label);
      return [h("div", { class: "reveal" }, h("span", { class: "tag" }, board ? ui("board") : ui("phones")),
        h("p", { class: "sub", style: { margin: "14px auto 0" } }, ui("yourCode")),
        h("div", { class: "code" }, [...room.code].map(c => h("span", null, c))),
        h("p", { class: "sub", style: { margin: "0 auto 18px" } }, board ? ui("revealBoardD") : ui("revealPhonesD")),
        h("div", { class: "btnrow", style: { justifyContent: "center" } }, copy, h("button", { class: "btn", onclick: () => go("troom") }, ui("next"))))];
    },
    troom() {
      if (!room) { S.view = "home"; return views.home(); }
      const board = room.mode === "board", f = FON.forest({ compact: !board });
      const bar = roomBar(room.code, () => go("home"), board ? fsBtn() : null);
      if (board) {
        watchForest(room.code, f);
        return [bar, h("div", { class: "two" },
          h("div", { class: "stick" }, h("h2", { class: "ftitle" }, ui("forestTitle")), f.el),
          h("div", null, h("h2", { class: "ftitle" }, ui("games")), gameCards(true, true, room.code + "_board")))];
      }
      /* Телефоны: главное для учителя — как подключить класс и сколько уже вошло. */
      const count = h("b", null, "…"), countTxt = h("span", null, ui("inRoom") + ": ");
      const people = h("p", { class: "joined" }, countTxt, count);
      let lastN = null;
      watchForest(room.code, f, n => { if (lastN !== null && n !== lastN) { count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump"); } lastN = n; count.textContent = n; people.classList.toggle("none", !n); countTxt.textContent = n ? ui("inRoom") + ": " : ""; if (!n) count.textContent = ui("nobody"); });
      const join = h("section", { class: "joinpanel" },
        h("h2", null, ui("joinTitle")),
        h("ol", { class: "joinsteps" },
          h("li", null, ui("joinSteps")[0], h("b", { class: "host" }, location.host || "sproutly")),
          h("li", null, ui("joinSteps")[1]),
          h("li", null, ui("joinSteps")[2])),
        h("div", { class: "code" }, [...room.code].map(c => h("span", null, c))),
        people);
      return [bar, h("div", { class: "two" }, join, h("div", null, h("h2", { class: "ftitle" }, ui("forestTitle")), f.el)),
        h("h2", { class: "ftitle section-gap" }, ui("games")), h("p", { class: "sub" }, ui("gamesPhonesD")), gameCards(false, true)];
    },
    student() {
      const name = h("input", { class: "in", id: "s-name", maxlength: "24", autocomplete: "given-name", autocapitalize: "words" });
      const code = codeInput("s-code", () => { if (!name.value) name.focus(); });
      try { name.value = localStorage.getItem("fon_name") || ""; } catch (e) {}
      const err = h("p", { class: "err", role: "alert" }), btn = h("button", { class: "btn lg", type: "button", onclick: join }, ui("join"));
      async function join() {
        const c = code.value.trim().toUpperCase(), n = name.value.trim();
        if (!c) return err.textContent = ui("needCode"); if (!n) return err.textContent = ui("needName");
        busy(btn, true); err.textContent = "";
        try { const r = await API.join(c, n); session = { code: c, group: r.group, playerId: r.playerId, name: n }; save(localStorage, "fon_session", session); try { localStorage.setItem("fon_name", n); } catch (e) {} go("sroom"); }
        catch (e) { err.textContent = e.status === 404 ? ui("notFound") : ui("netErr"); busy(btn, false); }
      }
      [code, name].forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") join(); }));
      setTimeout(() => code.focus(), 0);
      return [h("section", { class: "student-page" },
        backBtn(() => go("home")),
        h("div", { class: "student-panel" },
          h("h2", null, ui("student")), h("p", { class: "sub" }, ui("studentD")),
          h("div", { class: "card student-form" }, h("label", { class: "field-label", for: "s-code" }, ui("enterCode")), code, h("p", { class: "hint", id: "s-code-hint" }, ui("codeHint")), h("label", { class: "field-label", for: "s-name" }, ui("yourName")), name, btn, err)))];
    },
    sroom() {
      if (!session) { S.view = "student"; return views.student(); }
      const f = FON.forest({ compact: true }); watchForest(session.code, f);
      const leave = h("button", { class: "btn alt sm leave", type: "button", onclick: () => {
        if (!confirm(ui("leaveQ"))) return; session = null; save(localStorage, "fon_session", null); save(sessionStorage, "fon_session", null); go("home", null, { replace: true });
      } }, ui("leaveShort"));
      return [roomBar(session.code, () => go("home"), leave),
        h("div", { class: "sroom-head" }, h("h2", null, ui("hello") + ", " + session.name + "!"), h("p", { class: "sub" }, ui("pickGame"))),
        h("div", { class: "sroom" },
          h("div", { class: "sroom-main" }, gameCards(true, false, session.code + "_" + session.playerId)),
          h("aside", { class: "sroom-side stick" }, h("h2", { class: "ftitle" }, ui("forestTitle")), f.el))];
    },
    play() {
      const g = FON.games.find(x => x.id === S.id), teacher = !!S.board, stage = h("div", { class: "stage" });
      /* Если игру открыли из списка, возвращаемся по истории: так «Назад» в браузере не откроет игру снова. */
      const exit = () => { if (S.fromList && history.state && history.state.S && history.state.S.view === "play") { stopAll(); history.back(); } else go(teacher ? "troom" : "sroom", null, { replace: true }); };
      const exitAsk = () => { if (leaveGameOk()) exit(); };
      const src0 = teacher ? room : session;
      FON.walletKey = src0 ? src0.code + "_" + (teacher ? "board" : src0.playerId) : "solo";
      const start = () => {
        if (current) current.destroy(); stage.innerHTML = "";
        current = FON.makeCtx(stage, { id: g.id, restart: start, exit, coins: score => g.noScore ? 0 : FON.wallet.add(FON.coinsFor(score)), submit: score => {
          const src = teacher ? room : session; if (!src || g.noScore) return null;
          return API.sendScore(src.code, teacher ? null : src.playerId, g.id, score);
        } });
        try { g.start(current); } catch (e) { console.error(e); stage.textContent = "Error: " + e.message; }
      };
      requestAnimationFrame(start);
      return [h("div", { class: "gamebar" }, backBtn(exitAsk, ui("toGames")), h("h2", { style: { margin: 0 } }, gname(g)), soundBtn()), goalBar(g.id), stage];
    }
  };

  async function makeRoom(group, mode) {
    go("tmake"); const t0 = Date.now(); let r;
    try { r = await API.createRoom(group, mode); } catch (e) { go("tmode"); alert(ui("netErr")); return; }
    await sleep(Math.max(0, 2900 - (Date.now() - t0)));
    if (S.view !== "tmake") return;
    room = { code: r.code, group: r.group, mode: r.mode }; save(localStorage, "fon_room", room); go("treveal");
  }

  /* Подложка переключателя языка переезжает к выбранной кнопке (transform, без перестройки). */
  function moveLangPill() {
    const lg = document.querySelector(".lang"), on = lg && lg.querySelector("button.on"); if (!on) return;
    let pill = lg.querySelector(".lang-pill");
    if (!pill) { pill = h("span", { class: "lang-pill", "aria-hidden": "true" }); lg.prepend(pill); }
    pill.style.width = on.offsetWidth + "px";
    pill.style.transform = "translateX(" + (on.offsetLeft - 3) + "px)";
    if (!lg.classList.contains("ready")) requestAnimationFrame(() => lg.classList.add("ready"));
  }
  window.addEventListener("resize", () => moveLangPill());
  document.fonts && document.fonts.ready.then(() => moveLangPill());

  /* Появление при прокрутке: один раз, только на главной. */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -60px 0px" }) : null;
  function reveal(els) {
    if (!io) return; [...els].forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = [0, 50, 90, 120][Math.min(i, 3)] + "ms"; io.observe(el); });
  }
  /* Картинки проявляются, когда загрузились, а не «выпрыгивают». */
  function softImg(img) { img.classList.add("soft"); const done = () => img.classList.add("loaded"); if (img.complete && img.naturalWidth) done(); else img.addEventListener("load", done, { once: true }); return img; }

  function render(opts) {
    opts = opts || {};
    document.getElementById("lru").className = FON.lang === "ru" ? "on" : "";
    document.getElementById("len").className = FON.lang === "en" ? "on" : "";
    document.getElementById("lkk").className = FON.lang === "kk" ? "on" : "";
    const lg = document.querySelector(".lang"); lg.classList.toggle("is-en", FON.lang === "en"); lg.classList.toggle("is-kk", FON.lang === "kk");
    moveLangPill();
    document.documentElement.lang = FON.lang;
    const cp = document.getElementById("copy"); if (cp) cp.textContent = "© " + new Date().getFullYear() + " abysa";
    const board = !!(room && room.mode === "board" && (S.view === "troom" || S.view === "treveal" || (S.view === "play" && S.board)));
    document.body.classList.toggle("board", board); document.body.dataset.view = S.view;
    banner(); app.innerHTML = "";
    if (S.view !== "play" && current) { current.destroy(); current = null; }
    timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = [];
    app.classList.remove("enter"); void app.offsetWidth;
    app.append(...views[S.view]().filter(Boolean));
    if (!opts.quiet) app.classList.add("enter");
  }
  /* Обновление страницы оставляет на том же экране (если комната или вход ещё есть). */
  try { const st = history.state && history.state.S; if (st && views[st.view] && !NO_HISTORY[st.view]) S = st; } catch (e) {}
  if ((S.view === "sroom" || (S.view === "play" && !S.board)) && !session) S = { view: "home" };
  if ((S.view === "troom" || S.view === "treveal" || (S.view === "play" && S.board)) && !room) S = { view: "home" };
  try { history.replaceState({ S }, ""); } catch (e) {}
  render();
})();
