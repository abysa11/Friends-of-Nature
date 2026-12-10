/* Игры 5–8: Очисти океан, Вырасти своё дерево, Экологический детектив, Построй экологичный город */
(function () {
  const reg = FON.register, sfx = FON.sfx, fx = FON.fx;
  const inside = (a, b) => !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);

  /* ============ 5. ОЧИСТИ ОКЕАН ============ */
  reg({
    id: "ocean", max: 240, name: ["Очисти океан", "Clean the Ocean"],
    desc: ["Перетащи мусор в корзину и не задень морских жителей", "Drag the litter into the basket without touching sea animals"],
    start(ctx) {
      const { h, T, R } = ctx;
      const TRASH = [["sea/bottle", T("Бутылка", "Bottle")], ["sea/bag", T("Пакет", "Bag")], ["sea/net", T("Старая сеть", "Old net")], ["sea/can", T("Банка", "Can")], ["sea/straw", T("Трубочка", "Straw")], ["sea/cup", T("Стаканчик", "Cup")]];
      const LIFE = [["sea/fish", T("Рыбка", "Fish"), T("Рыбка испугалась и уплыла. Рыбы часто путают пластик с едой.", "The fish got scared and swam off. Fish often mistake plastic for food.")], ["sea/turtle", T("Черепаха", "Turtle"), T("Черепаха живёт до 100 лет, если в море нет пакетов.", "A turtle can live 100 years if the sea has no plastic bags.")], ["sea/jelly", T("Медуза", "Jellyfish"), T("Медуза на 95% состоит из воды.", "A jellyfish is 95% water.")], ["sea/crab", T("Краб", "Crab"), T("Краб ходит боком и чистит морское дно.", "A crab walks sideways and cleans the sea floor.")], ["sea/dolphin", T("Дельфин", "Dolphin"), T("Дельфины разговаривают друг с другом свистом.", "Dolphins talk to each other by whistling.")]];
      const LV = [{ t: 6, a: 2, sp: 40 }, { t: 8, a: 3, sp: 60 }, { t: 10, a: 4, sp: 80 }];
      let lv = 0, score = 0, bumps = 0, left = 0, items = [], fish = [], wave = false;
      const hud = ctx.hud([{ k: "l", ic: "flag", label: T("Уровень", "Level"), val: "1/3" }, { k: "t", ic: "trash", label: T("Мусора осталось", "Litter left"), val: 0 }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const sea = h("div", { class: "sea" });
      const basket = FON.thing("sea/basket", T("Корзина", "Basket"), "basket");
      const log = h("div", { class: "log hint-hand" }, T("Тащи мусор в корзину наверху. Обходи рыб и черепах!", "Drag litter to the basket at the top. Steer around fish and turtles!"));
      sea.append(basket); ctx.el.append(sea, log);
      basket.addEventListener("click", () => FON.poke(basket, T("Корзина: сюда собираем мусор из моря.", "Basket: collect the sea litter here."), log));
      const pos = (el, x, y) => { el.style.left = "calc((100% - 64px) * " + (x / 100) + ")"; el.style.top = "calc((100% - 64px) * " + (y / 100) + ")"; };
      const size = () => sea.getBoundingClientRect();
      function level() {
        items.forEach(i => i.el.remove()); fish.forEach(f => f.el.remove()); items = []; fish = [];
        const L = LV[lv]; left = L.t; hud.set("l", (lv + 1) + "/3"); hud.set("t", left);
        for (let i = 0; i < L.t; i++) {
          const k = R.pick(TRASH), el = h("div", { class: "floater trash" }, FON.pic(k[0], { label: k[1] }));
          const it = { el, x: R.rnd(0, 75), y: R.rnd(30, 95), vy: R.rnd(1, 3), drag: false };
          items.push(it); sea.append(el);
          FON.drag(ctx, el, {
            targets: () => [basket],
            move: () => { const r = el.getBoundingClientRect(); for (const f of fish) if (inside(shrink(r, 10), shrink(f.el.getBoundingClientRect(), 10))) return bump(f, it); },
            tap: () => FON.poke(el, k[1] + T(": перетащи в корзину наверху.", ": drag it to the basket at the top."), log),
            drop: t => {
              if (t) { take(it); return "keep"; }
              const s = size(), r = el.getBoundingClientRect(); it.x = R.clamp((r.left - s.left) / (s.width - 64) * 100, 0, 100); it.y = R.clamp((r.top - s.top) / (s.height - 64) * 100, 0, 100); return "keep";
            }
          });
          ctx.on(el, "pointerdown", () => { it.drag = true; }); ctx.on(el, "pointerup", () => { it.drag = false; }); ctx.on(el, "pointercancel", () => { it.drag = false; });
        }
        for (let i = 0; i < L.a; i++) {
          const k = LIFE[i % LIFE.length], el = h("div", { class: "floater life" }, FON.pic(k[0], { label: k[1] }));
          const f = { el, x: R.rnd(0, 100), y: R.rnd(25, 95), vx: (Math.random() < .5 ? -1 : 1) * L.sp * R.rnd(0.7, 1.2), name: k[1], scared: 0 };
          fish.push(f); sea.append(el);
          el.addEventListener("click", () => { f.scared = 1.5; FON.poke(el, k[1] + ": " + k[2], log); });
        }
      }
      const shrink = (r, d) => ({ left: r.left + d, right: r.right - d, top: r.top + d, bottom: r.bottom - d });
      function bump(f, it) {
        it.drag = false; bumps++; score = Math.max(0, score - 5); hud.set("s", score); sfx.bad(); fx.flash(f.el, false);
        f.scared = 1.2; f.vx = -f.vx; log.textContent = T("Ой! Ты задел: ", "Oops! You touched: ") + f.name + T(". Мусор выпал, обведи его вокруг.", ". The litter slipped — go around."); return "cancel";
      }
      function take(it) {
        sfx.good(); fx.flash(basket, true); fx.float(basket, "+10", true); score += 10; left--;
        it.el.remove(); items = items.filter(x => x !== it); hud.set("s", score); hud.set("t", left);
        log.textContent = R.pick([T("Ещё один кусочек пластика не попадёт в живот черепахе.", "One less piece of plastic for a turtle to swallow."), T("Океан становится чище!", "The ocean is getting cleaner!"), T("Пластик в море разлагается сотни лет. Хорошо, что ты его убрал!", "Plastic stays in the sea for hundreds of years. Good job removing it!")]);
        if (!left) ctx.after(nextLevel, 500);
      }
      async function nextLevel() {
        lv++; if (lv >= LV.length) return ctx.end(score, bumps <= 3, bumps ? bumps + T(" столкновений", " bumps") : T("ни одного столкновения!", "no bumps at all!"));
        sfx.win(); await FON.card(ctx, { ok: true, title: T("Этот участок чистый!", "This area is clean!"), text: T("Плывём дальше. Здесь мусора и жителей больше.", "Let's swim on. More litter and more animals here.") });
        level();
      }
      ctx.raf(dt => {
        const s = size(); if (!s.width) return;
        items.forEach(it => { if (it.drag) return; it.y = Math.min(100, it.y + it.vy * dt * 0.6); pos(it.el, it.x, it.y); });
        fish.forEach(f => {
          const k = f.scared > 0 ? 2.2 : 1; f.scared = Math.max(0, f.scared - dt);
          f.x += f.vx * k * dt / s.width * 100; if (f.x < 0 || f.x > 100) { f.vx = -f.vx; f.x = R.clamp(f.x, 0, 100); }
          pos(f.el, f.x, f.y);
        });
      });
      level();
    }
  });

  /* ============ 6. ВЫРАСТИ СВОЁ ДЕРЕВО ============ */
  reg({
    id: "tree", max: 180, name: ["Вырасти своё дерево", "Grow Your Tree"],
    desc: ["Посади семечко, поливай, давай свет и береги от вредителей", "Plant a seed, water it, give it light and protect it from pests"],
    start(ctx) {
      const { h, T, R } = ctx;
      const NAMES = [T("Семечко", "Seed"), T("Росток", "Sprout"), T("Саженец", "Sapling"), T("Молодое дерево", "Young tree"), T("Большое дерево", "Big tree"), T("Дерево с яблоками", "Apple tree")];
      let stage = -1, dug = 0, water = 40, light = 60, grow = 0, score = 0, bugs = [], weeds = [], cloud = null, pouring = false, apples = 0, paused = false;
      const hud = ctx.hud([{ k: "st", ic: "leaf", label: T("Стадия", "Stage"), val: NAMES[0] }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const wM = ctx.meter(T("Вода", "Water"), "sky"), lM = ctx.meter(T("Свет", "Light"), "sun"), gM = ctx.meter(T("Рост", "Growth"));
      const garden = h("div", { class: "garden" });
      const sun = h("div", { class: "sun" });
      const plant = h("div", { class: "plant" }), hole = h("div", { class: "hole" });
      garden.append(sun, plant, hole);
      const seed = FON.thing("tree/seed", T("Семечко", "Seed"));
      const can = FON.thing("tree/can", T("Лейка", "Watering can"));
      const log = h("div", { class: "log hint-hand" }, T("Нажми на землю 3 раза, чтобы выкопать ямку.", "Tap the ground 3 times to dig a hole."));
      const tb = h("div", { class: "dock" }, seed, can);
      ctx.el.append(h("div", { class: "meters" }, wM.row, lM.row, gM.row), garden, log, tb);
      const status = () => stage < 0 ? T("Здесь будет дерево. Сначала выкопай ямку и посади семечко.", "A tree will grow here. Dig a hole and plant the seed first.")
        : bugs.length ? T("Дерево: «Меня кусают вредители! Прогони их».", "Tree: “Pests are biting me! Shoo them away.”")
        : water < 30 ? T("Дерево: «Хочу пить!»", "Tree: “I'm thirsty!”") : water > 85 ? T("Дерево: «Слишком много воды!»", "Tree: “Too much water!”")
        : light < 40 ? T("Дерево: «Мне не хватает солнца».", "Tree: “I need more sun.”") : T("Дерево: «Мне хорошо, я расту!»", "Tree: “I feel good, I'm growing!”");
      plant.addEventListener("click", e => { if (e.target.closest(".trunk,.crown")) FON.poke(garden, status(), log); });
      sun.addEventListener("click", () => FON.poke(sun, T("Солнце даёт дереву свет. Без света дерево не растёт.", "The sun gives the tree light. Without light a tree can't grow."), log));
      garden.addEventListener("click", e => { if (e.target === garden && stage >= 0) FON.poke(garden, status(), log); });
      can.style.visibility = "hidden";
      hole.addEventListener("click", () => {
        if (stage >= 0 || dug >= 3) return; dug++; sfx.pop(); hole.style.setProperty("--d", dug);
        if (dug === 3) { log.textContent = T("Ямка готова! Перетащи в неё семечко.", "The hole is ready! Drag the seed into it."); fx.flash(hole, true); }
      });
      FON.drag(ctx, seed, { targets: () => [hole], can: () => stage < 0, tap: () => plantSeed(hole), drop: t => plantSeed(t) });
      function plantSeed(t) {
        if (!t || stage >= 0) return false;
        if (dug < 3) { sfx.bad(); log.textContent = T("Сначала выкопай ямку: нажми на землю.", "Dig a hole first: tap the ground."); return false; }
        stage = 0; seed.style.visibility = "hidden"; can.style.visibility = ""; hole.classList.add("planted"); sfx.good(); score += 10; draw();
        log.textContent = T("Семечко в земле. Полей его: перетащи лейку на землю и подержи или просто нажимай на лейку.", "The seed is planted. Water it: drag the can over it and hold, or just tap the can."); return true;
      }
      FON.drag(ctx, can, { targets: () => [plant, hole], can: () => stage >= 0, move: ev => { const r = garden.getBoundingClientRect(); pouring = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; can.classList.toggle("pour", pouring); }, drop: () => { pouring = false; can.classList.remove("pour"); return false; },
        tap: () => { water = FON.R.clamp(water + 10, 0, 100); wM.set(water); FON.poke(can, water > 85 ? T("Слишком много воды! Корни могут загнить.", "Too much water! The roots may rot.") : T("Полито! Вода: ", "Watered! Water: ") + Math.round(water), log); } });
      function draw() {
        plant.innerHTML = ""; plant.dataset.stage = stage; if (stage < 0) return;
        plant.innerHTML = treeSVG(stage);
        hud.set("st", NAMES[stage]);
        if (stage === 5) {
          plant.querySelectorAll(".apple").forEach(a => a.addEventListener("click", () => { if (a.classList.contains("got")) return; a.classList.add("got"); apples++; score += 5; sfx.coin(); hud.set("s", score); if (apples === 6) ctx.after(() => ctx.end(score, true, T("выросла яблоня", "an apple tree grew")), 600); }));
          log.textContent = T("Ура! Дерево выросло и дало яблоки. Собери их — нажми на каждое яблоко.", "Hooray! The tree grew apples. Tap each apple to pick it.");
        }
      }
      function spawnBug() {
        const b = h("button", { class: "bug", type: "button", style: { left: R.rnd(38, 60) + "%", top: R.rnd(25, 60) + "%" } }, FON.pic("tree/bug", { label: T("Тля", "Aphid") }));
        b.addEventListener("click", () => { log.textContent = T("Вредитель прогнан!", "Pest shooed away!"); b.remove(); bugs = bugs.filter(x => x !== b); sfx.good(); score += 5; hud.set("s", score); fx.float(plant, "+5", true); });
        bugs.push(b); garden.append(b); log.textContent = T("На дерево напали вредители! Нажимай на них, чтобы прогнать.", "Pests are attacking! Tap them to shoo them away.");
      }
      function spawnWeed() {
        const w = h("div", { class: "weed", style: { left: R.pick([R.rnd(20, 38), R.rnd(60, 76)]) + "%" } }, FON.pic("tree/weed", { label: T("Сорняк", "Weed") }));
        FON.drag(ctx, w, { tap: () => FON.poke(w, T("Сорняк держится крепко. Потяни его вверх!", "The weed holds tight. Pull it up!"), log), drop: (t, ev) => { const g = garden.getBoundingClientRect(); if (ev.clientY < g.top + g.height * 0.7) { w.remove(); weeds = weeds.filter(x => x !== w); sfx.good(); score += 5; hud.set("s", score); return "keep"; } return false; } });
        weeds.push(w); garden.append(w); log.textContent = T("Вырос сорняк и забирает воду. Вытяни его вверх!", "A weed is stealing water. Pull it up!");
      }
      function spawnCloud() {
        cloud = h("div", { class: "cloud" }, FON.pic("tree/cloud", { label: T("Туча", "Cloud") }));
        FON.drag(ctx, cloud, { tap: () => FON.poke(cloud, T("Туча закрывает солнце. Отодвинь её в сторону!", "The cloud blocks the sun. Drag it aside!"), log), drop: (t, ev) => { const g = garden.getBoundingClientRect(), s = sun.getBoundingClientRect(); if (Math.abs(ev.clientX - (s.left + s.width / 2)) > g.width * 0.18) { cloud.remove(); cloud = null; sfx.good(); return "keep"; } return false; } });
        garden.append(cloud); log.textContent = T("Туча закрыла солнце. Отодвинь её в сторону!", "A cloud covers the sun. Drag it away!");
      }
      ctx.every(() => {
        if (stage < 0 || stage >= 5 || paused) return;
        if (stage >= 1 && !bugs.length && Math.random() < 0.18) spawnBug();
        if (stage >= 1 && !weeds.length && Math.random() < 0.12) spawnWeed();
        if (!cloud && Math.random() < 0.12) spawnCloud();
      }, 2500);
      ctx.raf(dt => {
        if (stage < 0 || stage >= 5 || paused) return;
        water = FON.R.clamp(water + (pouring ? 22 : -3 - weeds.length * 3) * dt, 0, 100);
        light = FON.R.clamp(light + (cloud ? -10 : 8) * dt, 0, 100);
        wM.set(water); lM.set(light);
        const okW = water >= 30 && water <= 85, okL = light >= 40, ok = okW && okL && !bugs.length;
        garden.classList.toggle("thirsty", water < 30); garden.classList.toggle("flooded", water > 85);
        if (ok) grow += dt * 12; gM.set(grow);
        if (water > 85 && pouring) log.textContent = T("Слишком много воды! Корни могут загнить.", "Too much water! The roots may rot.");
        else if (water < 20 && !pouring) log.textContent = T("Дерево хочет пить — полей его.", "The tree is thirsty — water it.");
        if (grow >= 100) { grow = 0; stage++; score += 20; sfx.win(); hud.set("s", score); draw(); fx.float(plant, NAMES[stage], true); if (stage < 5) log.textContent = T("Дерево подросло: ", "The tree grew: ") + NAMES[stage] + "!"; }
      });
    }
  });

  /* Дерево рисуется простыми фигурами: стадия 0–5. */
  FON.treeSVG = s => treeSVG(s);
  function treeSVG(s) {
    const H = [0, 40, 80, 130, 175, 185][s], crown = [0, 14, 32, 55, 80, 86][s], trunk = [0, 3, 6, 10, 15, 16][s];
    let o = '<svg viewBox="0 0 200 220" class="tree-svg">';
    if (s === 0) return o + '<ellipse cx="100" cy="206" rx="18" ry="6" fill="#7a5a3a"/><ellipse cx="100" cy="202" rx="6" ry="4" fill="#c9a26b"/></svg>';
    o += '<rect class="trunk" x="' + (100 - trunk / 2) + '" y="' + (210 - H) + '" width="' + trunk + '" height="' + H + '" rx="3" fill="#8a6440"/>';
    if (s === 1) o += '<path d="M100 172 C86 160 78 166 76 176 C88 180 96 178 100 172Z M100 172 C114 160 122 166 124 176 C112 180 104 178 100 172Z" fill="#5fae4e"/>';
    else {
      const cy = 210 - H; o += '<g class="crown"><circle cx="100" cy="' + cy + '" r="' + crown + '" fill="#4f9e48"/><circle cx="' + (100 - crown * .55) + '" cy="' + (cy + crown * .35) + '" r="' + crown * .62 + '" fill="#5aab50"/><circle cx="' + (100 + crown * .55) + '" cy="' + (cy + crown * .35) + '" r="' + crown * .62 + '" fill="#5aab50"/></g>';
      if (s === 5) [[-40, -20], [30, -35], [0, 10], [-55, 25], [50, 20], [15, -60]].forEach(a => { o += '<circle class="apple" cx="' + (100 + a[0]) + '" cy="' + (cy + a[1]) + '" r="9" fill="#e0463a" stroke="#9c2a22" stroke-width="2"/>'; });
    }
    return o + '</svg>';
  }

  /* ============ 7. ЭКОЛОГИЧЕСКИЙ ДЕТЕКТИВ ============ */
  reg({
    id: "detective", max: 150, name: ["Экологический детектив", "Eco Detective"],
    desc: ["Найди на картинке все экологические проблемы", "Find all the environmental problems in the picture"],
    start(ctx) {
      const { h, T, R } = ctx;
      const SCENES = [
        { t: T("Парк", "Park"), cls: "park", ok: [["det/tree", T("Дерево", "Tree")], ["det/bench", T("Скамейка", "Bench")], ["det/bird", T("Синица", "Tit bird")], ["det/flowerbed", T("Клумба", "Flower bed")], ["det/bin", T("Урна", "Trash bin")], ["det/bike", T("Велосипед", "Bicycle")]],
          bad: [["det/bottle", T("Бутылка в траве", "Bottle in the grass"), T("Мусор нужно бросать в урну — она совсем рядом.", "Litter belongs in the bin — it's right there.")], ["det/brokenfeeder", T("Сломанная кормушка", "Broken bird feeder"), T("Зимой птицам нужна еда. Кормушку надо починить.", "Birds need food in winter. The feeder needs fixing.")], ["det/dirtypond", T("Грязный пруд", "Dirty pond"), T("В грязной воде гибнут рыбы и лягушки.", "Fish and frogs die in dirty water.")], ["det/bagtree", T("Пакет на ветке", "Bag on a branch"), T("Ветер разносит пакеты, птицы могут в них запутаться.", "Wind carries bags; birds can get tangled.")], ["det/lampday", T("Фонарь горит днём", "Lamp on in daytime"), T("Свет днём тратит электричество зря.", "A lamp on in daytime wastes electricity.")]] },
        { t: T("Лес", "Forest"), cls: "woods", ok: [["det/pine", T("Ель", "Fir tree")], ["det/mushroom", T("Гриб", "Mushroom")], ["det/hedgehog", T("Ёжик", "Hedgehog")], ["det/anthill", T("Муравейник", "Anthill")], ["det/stream", T("Ручей", "Stream")], ["det/birdhouse", T("Скворечник", "Birdhouse")]],
          bad: [["det/campfire", T("Костёр без людей", "Fire with no one around"), T("Непотушенный костёр может стать лесным пожаром.", "An unattended fire can become a wildfire.")], ["det/stumps", T("Вырубленные деревья", "Cut-down trees"), T("Лес вырубили, и животные остались без дома.", "The forest was cut, and animals lost their homes.")], ["det/trap", T("Капкан", "Trap"), T("Капканы калечат диких животных.", "Traps hurt wild animals.")], ["det/tires", T("Старые шины у ручья", "Old tyres by the stream"), T("Шины отравляют воду и землю.", "Tyres poison water and soil.")], ["det/cans", T("Банки на поляне", "Cans in the clearing"), T("Об острую банку может порезаться зверь.", "Animals can cut themselves on sharp cans.")]] },
        { t: T("Город", "City"), cls: "city", ok: [["det/house", T("Дом", "House")], ["det/bus", T("Автобус", "Bus")], ["det/cyclist", T("Велосипедист", "Cyclist")], ["det/recycle", T("Контейнеры для сортировки", "Recycling bins")], ["det/citytree", T("Дерево у дороги", "Roadside tree")], ["det/solar", T("Солнечные панели", "Solar panels")]],
          bad: [["det/smoke", T("Чёрный дым из трубы", "Black smoke from a chimney"), T("Дым загрязняет воздух, которым мы дышим.", "Smoke pollutes the air we breathe.")], ["det/tap", T("Открытый кран", "Running tap"), T("Из открытого крана за минуту утекает около 10 литров воды.", "A running tap wastes about 10 litres a minute.")], ["det/fullbin", T("Переполненная урна", "Overflowing bin"), T("Мусор разлетается по улице. Урну пора вывезти.", "Litter blows down the street. The bin needs emptying.")], ["det/caridle", T("Машина с работающим мотором", "Car idling"), T("Машина стоит, а мотор работает и дымит зря.", "The car is parked, but the engine is running and polluting.")], ["det/window", T("Свет в пустой комнате", "Light on in an empty room"), T("Уходя, выключай свет!", "Turn off the lights when you leave!")]] }
      ];
      let si = 0, score = 0, miss = 0, found = 0;
      const hud = ctx.hud([{ k: "sc", ic: "pin", label: T("Место", "Place"), val: "" }, { k: "f", ic: "search", label: T("Найдено", "Found"), val: "0/5" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const scene = h("div", { class: "field scenegrid" });
      const hint = h("button", { class: "btn alt sm", type: "button", onclick: () => { const u = [...scene.querySelectorAll(".spotc.bad:not(.found)")]; if (!u.length) return; const s = R.pick(u); s.classList.add("hinted"); setTimeout(() => s.classList.remove("hinted"), 1600); score = Math.max(0, score - 5); hud.set("s", score); } }, FON.icon("bulb"), h("span", null, T("Подсказка (−5)", "Hint (−5)")));
      const log = h("div", { class: "log hint-hand" }, T("Рассмотри картинку и нажми на то, что вредит природе.", "Look closely and tap what harms nature."));
      ctx.el.append(scene, log, h("div", { class: "btnrow" }, hint));
      function play() {
        const S = SCENES[si]; scene.innerHTML = ""; found = 0;
        hud.set("sc", S.t); hud.set("f", "0/5");
        const all = R.shuffle(S.ok.map(x => [x, false]).concat(S.bad.map(x => [x, true])));
        all.forEach(([x, isBad], i) => {
          const el = h("button", { class: "spotc" + (isBad ? " bad" : ""), type: "button" }, FON.pic(x[0], { label: x[1] }), h("span", null, x[1]));
          el.addEventListener("click", () => {
            if (el.classList.contains("found")) return FON.poke(el, x[1] + ": " + x[2], log);
            if (isBad) {
              el.classList.add("found"); found++; score += 10; sfx.good(); fx.float(el, "+10", true); hud.set("f", found + "/5"); hud.set("s", score); log.textContent = x[1] + ": " + x[2];
              if (found === 5) ctx.after(next, 900);
            } else if (el._seen) FON.poke(el, x[1] + T(" — здесь всё в порядке.", " — that's fine."), log);
            else { el._seen = true; miss++; sfx.bad(); fx.flash(el, false); log.textContent = x[1] + T(" — здесь всё в порядке. Ищи дальше!", " — that's fine. Keep looking!"); }
          });
          scene.append(el);
        });
      }
      async function next() {
        si++; if (si >= SCENES.length) return ctx.end(score - miss * 2, miss <= 4, T("все проблемы найдены", "all problems found"));
        sfx.win(); await FON.card(ctx, { ok: true, title: T("Все проблемы найдены!", "All problems found!"), text: T("Следующее место: ", "Next place: ") + SCENES[si].t });
        play();
      }
      play();
    }
  });

  /* ============ 8. ПОСТРОЙ ЭКОЛОГИЧНЫЙ ГОРОД ============ */
  reg({
    id: "city", max: 270, name: ["Построй экологичный город", "Build a Green City"],
    desc: ["Перетаскивай деревья, парки, велодорожки и солнечные панели на карту", "Drag trees, parks, bike lanes and solar panels onto the map"],
    start(ctx) {
      const { h, T } = ctx, W = 7, H = 5;
      const B = {
        tree: { k: "city/tree", n: T("Дерево", "Tree"), c: 5 }, park: { k: "city/park", n: T("Парк", "Park"), c: 15 },
        bike: { k: "city/bike", n: T("Велодорожка", "Bike lane"), c: 5 }, solar: { k: "city/solar", n: T("Солнечная панель", "Solar panel"), c: 10 },
        recycle: { k: "city/recycle", n: T("Пункт переработки", "Recycling point"), c: 15 }, bus: { k: "city/bus", n: T("Остановка автобуса", "Bus stop"), c: 10 },
        wind: { k: "city/wind", n: T("Ветряк", "Wind turbine"), c: 20 }
      };
      const map = Array.from({ length: W * H }, (_, i) => ({ t: (i / W | 0) === 2 ? "road" : "empty", add: null }));
      [0, 2, 5, 8, 13, 22, 26, 29, 33].forEach(i => { if (map[i].t === "empty") map[i].t = "house"; });
      map[6].t = "factory"; map[30].t = "factory";
      let money = 120, sel = null;
      const INFO = { house: T("Дом. На крышу можно поставить солнечную панель.", "A house. You can put a solar panel on the roof."), factory: T("Завод дымит. Посади рядом деревья — они задержат дым.", "The factory smokes. Plant trees next to it to catch the smoke."), road: T("Дорога. Сделай на ней велодорожку.", "A road. Turn it into a bike lane."), empty: T("Пустой участок. Здесь можно строить.", "An empty plot. You can build here.") };
      const hud = ctx.hud([{ k: "m", ic: "coin", label: T("Деньги", "Money"), val: money }, { k: "e", ic: "wind", label: T("Чистота воздуха", "Clean air"), val: 0 }, { k: "st", ic: "star", label: T("Звёзды", "Stars"), val: "0/3" }]);
      const grid = h("div", { class: "citygrid", style: { gridTemplateColumns: "repeat(" + W + ",1fr)" } });
      const cellEls = map.map((c, i) => { const el = h("div", { class: "ccell" }); el.dataset.i = i; el.addEventListener("click", () => sel ? build(sel, i) : map[i].add ? removeAt(i) : FON.poke(el, INFO[map[i].t], log)); grid.append(el); return el; });
      const pal = h("div", { class: "dock" }), log = h("div", { class: "log hint-hand" }, T("Перетащи постройку на карту. Нажми на свою постройку, чтобы убрать её и вернуть деньги.", "Drag a building onto the map. Tap your building to remove it and get the money back."));
      const finish = h("button", { class: "btn", type: "button", onclick: () => { const e = eco(); ctx.end(Math.max(0, e.score) * 3, e.score >= 90, stars(e.score) + "/3 " + T("звезды", "stars")); } }, FON.icon("city"), h("span", null, T("Город готов!", "City is done!")));
      Object.keys(B).forEach(k => { const el = h("div", { class: "thing pal" }, FON.pic(B[k].k, { label: B[k].n }), h("span", null, B[k].n), h("small", null, B[k].c + " " + FON.coinWord(B[k].c))); el.dataset.k = k; pal.append(el); FON.drag(ctx, el, { targets: () => cellEls, drop: t => { if (t) build(k, +t.dataset.i); return false; },
        tap: () => { sel = sel === k ? null : k; [...pal.children].forEach(x => x.classList.toggle("sel", x.dataset.k === sel)); if (sel) { sfx.pick(); log.textContent = B[k].n + T(": теперь нажми на клетку на карте.", ": now tap a tile on the map."); } } }); });
      ctx.el.append(grid, log, h("div", { class: "btnrow" }, finish), pal);
      const nb = i => { const x = i % W, y = i / W | 0, r = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) r.push(Y * W + X); }); return r; };
      function rule(k, c, i) {
        if (k === "solar") return c.t === "house" ? null : T("Солнечные панели ставят на крышу дома.", "Solar panels go on a house roof.");
        if (k === "bike") return c.t === "road" ? null : T("Велодорожку делают на дороге.", "Bike lanes go on the road.");
        if (c.t !== "empty") return T("Здесь уже что-то стоит. Выбери пустую клетку.", "Something is already here. Pick an empty tile.");
        if (k === "bus" && !nb(i).some(j => map[j].t === "road")) return T("Остановка должна быть рядом с дорогой.", "A bus stop must be next to the road.");
        return null;
      }
      function build(k, i) {
        const c = map[i];
        if (c.add) return no(i, T("Здесь уже есть постройка.", "There's already something here."));
        const err = rule(k, c, i); if (err) return no(i, err);
        if (money < B[k].c) return no(i, T("Не хватает денег. Убери что-нибудь или выбери подешевле.", "Not enough money. Remove something or pick a cheaper one."));
        const before = eco().score; money -= B[k].c; c.add = k; const d = eco().score - before;
        sfx.good(); fx.float(cellEls[i], (d >= 0 ? "+" : "") + d, d >= 0);
        if (k === "wind" && nb(i).some(j => map[j].t === "house")) log.textContent = T("Ветряк шумит рядом с домами — жителям это не нравится. Лучше поставить его подальше.", "The turbine is noisy next to houses. Better place it further away.");
        else if (k === "tree" && nb(i).some(j => map[j].t === "factory")) log.textContent = T("Деревья у завода задерживают пыль и дым!", "Trees by the factory catch dust and smoke!");
        else log.textContent = T("Построено: ", "Built: ") + B[k].n;
        draw();
      }
      function no(i, msg) { sfx.bad(); fx.flash(cellEls[i], false); log.classList.add("no"); log.textContent = msg; setTimeout(() => log.classList.remove("no"), 1500); }
      function removeAt(i) { const c = map[i]; if (!c.add) return; money += B[c.add].c; log.textContent = B[c.add].n + T(" убрано, деньги вернулись.", " removed, money returned."); c.add = null; sfx.pop(); draw(); }
      function eco() {
        let s = 0; const smoke = new Set(); let rec = 0;
        map.forEach((c, i) => {
          if (c.t === "factory") { const trees = nb(i).filter(j => map[j].add === "tree").length; s -= Math.max(0, 15 - trees * 5); if (trees < 3) smoke.add(i); }
          if (c.t === "road" && c.add !== "bike") s -= 1;
          const k = c.add; if (!k) return;
          if (k === "tree") s += 3 + (nb(i).some(j => map[j].t === "factory") ? 3 : 0);
          if (k === "park") s += 8 + (nb(i).some(j => map[j].t === "house") ? 4 : 0);
          if (k === "solar") s += 10;
          if (k === "recycle") s += ++rec <= 2 ? 10 : 2;
          if (k === "bike") s += 4 + (nb(i).some(j => map[j].add === "bike") ? 2 : 0);
          if (k === "bus") s += 6;
          if (k === "wind") s += nb(i).some(j => map[j].t === "house") ? 6 : 12;
        });
        return { score: s + 25, smoke };
      }
      const stars = e => e >= 90 ? 3 : e >= 60 ? 2 : e >= 30 ? 1 : 0;
      function draw() {
        const e = eco();
        map.forEach((c, i) => {
          const el = cellEls[i]; el.innerHTML = ""; el.className = "ccell " + c.t + (c.add ? " built" : "") + (e.smoke.has(i) ? " smoke" : "");
          if (c.t === "house") el.append(FON.pic("city/house", { label: T("Дом", "House") }));
          if (c.t === "factory") el.append(FON.pic("city/factory", { label: T("Завод", "Factory") }));
          if (c.add) el.append(FON.pic(B[c.add].k, { label: B[c.add].n, cls: c.t === "empty" ? "" : "badge" }));
        });
        hud.set("m", money); hud.set("e", Math.max(0, e.score)); hud.set("st", stars(e.score) + "/3");
      }
      draw();
    }
  });
})();
