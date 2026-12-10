/* Игры 1–4: Сортировка мусора, Спаси лес, Создай экосистему, Кто что ест? */
(function () {
  const reg = FON.register, sfx = FON.sfx, fx = FON.fx;

  /* ============ 1. СОРТИРОВКА МУСОРА ============ */
  reg({
    id: "sort", max: 200, name: ["Сортировка мусора", "Sort the Trash"],
    desc: ["Перетащи каждый предмет в правильный контейнер", "Drag each item into the right bin"],
    start(ctx) {
      const { h, T, R } = ctx;
      const BINS = [
        ["plastic", T("Пластик", "Plastic"), "bin/plastic", T("Пластик лёгкий, его можно смять: бутылки, пакеты, стаканчики.", "Plastic is light and squashy: bottles, bags, cups.")],
        ["paper", T("Бумага", "Paper"), "bin/paper", T("Бумага и картон: газеты, коробки, тетради.", "Paper and cardboard: newspapers, boxes, notebooks.")],
        ["glass", T("Стекло", "Glass"), "bin/glass", T("Стекло прозрачное и твёрдое: банки и бутылки.", "Glass is clear and hard: jars and bottles.")],
        ["metal", T("Металл", "Metal"), "bin/metal", T("Металл блестит и звенит: банки от напитков и консервов.", "Metal is shiny: drink cans and tins.")],
        ["food", T("Пищевые отходы", "Food waste"), "bin/food", T("Остатки еды превращаются в компост — удобрение для растений.", "Food scraps turn into compost for plants.")]
      ];
      const ITEMS = R.shuffle([
        ["trash/bottle", T("Пластиковая бутылка", "Plastic bottle"), "plastic"], ["trash/bag", T("Пакет", "Plastic bag"), "plastic"],
        ["trash/cup", T("Стаканчик от йогурта", "Yogurt cup"), "plastic"], ["trash/toy", T("Сломанная игрушка", "Broken toy"), "plastic"],
        ["trash/newspaper", T("Газета", "Newspaper"), "paper"], ["trash/box", T("Картонная коробка", "Cardboard box"), "paper"],
        ["trash/notebook", T("Старая тетрадь", "Old notebook"), "paper"], ["trash/jar", T("Стеклянная банка", "Glass jar"), "glass"],
        ["trash/glassbottle", T("Стеклянная бутылка", "Glass bottle"), "glass"], ["trash/can", T("Консервная банка", "Tin can"), "metal"],
        ["trash/soda", T("Банка от лимонада", "Soda can"), "metal"], ["trash/lid", T("Металлическая крышка", "Metal lid"), "metal"],
        ["trash/peel", T("Банановая кожура", "Banana peel"), "food"], ["trash/core", T("Огрызок яблока", "Apple core"), "food"],
        ["trash/eggshell", T("Яичная скорлупа", "Eggshell"), "food"], ["trash/bread", T("Корка хлеба", "Bread crust"), "food"]
      ]).slice(0, 12);
      let score = 0, done = 0, firstTry = 0, streak = 0, sel = null, asked = false; const queue = ITEMS.slice();
      const hud = ctx.hud([{ k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }, { k: "d", ic: "check", label: T("Разобрано", "Sorted"), val: "0/12" }, { k: "r", ic: "flame", label: T("Серия", "Streak"), val: 0 }]);
      const tray = h("div", { class: "tray" });
      const bins = BINS.map(b => h("button", { class: "sbin", type: "button", onclick: e => sel ? tryPut(sel, binEl(b[0])) : FON.poke(e.currentTarget, b[1] + ": " + b[3], log) }, FON.pic(b[2], { label: b[1] }), h("b", null, b[1])));
      bins.forEach((el, i) => el.dataset.cat = BINS[i][0]);
      const binEl = c => bins.find(b => b.dataset.cat === c);
      const log = h("div", { class: "log hint-hand" }, T("Перетащи предмет в контейнер. Можно и просто нажать на предмет, а потом на контейнер.", "Drag an item into a bin. Or tap the item, then tap the bin."));
      ctx.el.append(tray, log, h("div", { class: "dock sbins" }, bins));
      function refill() {
        while (tray.children.length < 3 && queue.length) {
          const it = queue.shift(), el = FON.thing(it[0], it[1], "pop-in");
          el._it = it; el._tries = 0; tray.append(el);
          FON.drag(ctx, el, { targets: () => bins, drop: (t) => t ? tryPut(el, t) : false, tap: () => select(el) });
        }
      }
      function select(el) { sel = sel === el ? null : el; [...tray.children].forEach(c => c.classList.toggle("sel", c === sel)); if (sel) sfx.pick(); }
      function tryPut(el, bin) {
        const it = el._it;
        if (bin.dataset.cat === it[2]) {
          const pts = el._tries === 0 ? 10 : 5; if (el._tries === 0) firstTry++;
          streak++; const bonus = streak > 0 && streak % 3 === 0 ? 5 : 0;
          score += pts + bonus; done++; sfx.good(); fx.flash(bin, true); fx.float(bin, "+" + (pts + bonus), true);
          log.textContent = bonus ? T("Серия из 3! Бонус +5", "3 in a row! Bonus +5") : T("Правильно! ", "Correct! ") + it[1] + " → " + bin.querySelector("b").textContent;
          el.remove(); sel = null; bins.forEach(b => b.classList.remove("hint"));
          hud.set("s", score); hud.set("d", done + "/12"); hud.set("r", streak);
          if (done === ITEMS.length) ctx.after(() => ctx.end(score, firstTry >= 8, firstTry + "/12 " + T("с первого раза", "on the first try")), 500);
          else if (done === 6 && !asked) { asked = true; ctx.after(async () => {
            const b = await FON.bonus(ctx); score += b.pts; hud.set("s", score);
            refill(); }, 400); }
          else refill();
          return true;
        }
        el._tries++; streak = 0; hud.set("r", 0); sfx.bad(); fx.flash(bin, false); fx.flash(el, false);
        const right = BINS.find(b => b[0] === it[2]);
        if (el._tries >= 2) { binEl(it[2]).classList.add("hint"); log.textContent = T("Подсказка: ", "Hint: ") + right[3]; }
        else log.textContent = T("Не сюда. Подумай, из чего сделан предмет: ", "Not this one. What is it made of? ") + it[1] + ".";
        return false;
      }
      refill();
    }
  });

  /* ============ 2. СПАСИ ЛЕС ============ */
  reg({
    id: "saveforest", max: 210, name: ["Спаси лес", "Save the Forest"],
    desc: ["Убери мусор, помоги животным, потуши костёр и посади деревья", "Clean up, help animals, put out fires and plant trees"],
    start(ctx) {
      const { h, T, R } = ctx;
      const TOOLS = [
        ["bag", "tool/bag", T("Мешок для мусора", "Trash bag")], ["water", "tool/water", T("Ведро воды", "Water bucket")],
        ["aid", "tool/aid", T("Аптечка", "First aid kit")], ["seed", "tool/sapling", T("Саженец", "Sapling")]
      ];
      const PROBS = [
        ["bag", "forest/bottle", T("Бутылка", "Bottle"), T("Мусор убран!", "Litter picked up!")],
        ["bag", "forest/bag", T("Пакет", "Plastic bag"), T("Пакет убран — его больше не проглотит олень.", "Bag removed — no deer will swallow it now.")],
        ["bag", "forest/can", T("Банка", "Can"), T("Банка убрана, ёжик не поранится.", "Can removed, no hedgehog gets hurt.")],
        ["water", "forest/campfire", T("Непотушенный костёр", "Unattended campfire"), T("Костёр потушен! Из-за одной искры может сгореть весь лес.", "Fire is out! One spark can burn a whole forest.")],
        ["aid", "forest/hurtbird", T("Раненая птичка", "Hurt bird"), T("Птичке помогли. Теперь её нужно показать ветеринару.", "The bird is safe. Now a vet will check it.")],
        ["aid", "forest/hurthedgehog", T("Ёжик в сетке", "Hedgehog in a net"), T("Ёжика освободили!", "The hedgehog is free!")],
        ["seed", "forest/stump", T("Срубленное дерево", "Cut-down tree"), T("Посажено новое дерево. Через много лет здесь снова будет тень.", "A new tree is planted. One day there will be shade again.")]
      ];
      const OKS = [
        ["forest/tree", T("Дерево", "Tree"), T("Здоровое дерево. Его трогать не нужно — в нём живут птицы.", "A healthy tree. Leave it be — birds live in it.")],
        ["forest/pine", T("Ель", "Fir tree"), T("Ель зелёная даже зимой.", "A fir stays green even in winter.")],
        ["forest/bush", T("Куст", "Bush"), T("В кусте прячутся зайцы.", "Hares hide in the bush.")],
        ["forest/flowers", T("Цветы", "Flowers"), T("На цветы прилетают пчёлы и бабочки.", "Bees and butterflies visit the flowers.")],
        ["forest/deer", T("Олень", "Deer"), T("Олень спокойно ест траву. Ему помогать не нужно.", "The deer is calmly eating grass. It doesn't need help.")],
        ["forest/squirrel", T("Белка", "Squirrel"), T("Белка прячет орехи на зиму.", "The squirrel is hiding nuts for winter.")]
      ];
      const LEVELS = [5, 7, 9];
      let lv = 0, score = 0, fixed = 0, total = 0, wrong = 0, sel = null;
      const hud = ctx.hud([{ k: "l", ic: "flag", label: T("Уровень", "Level"), val: "1/3" }, { k: "f", ic: "wrench", label: T("Исправлено", "Fixed"), val: "0" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const health = ctx.meter(T("Здоровье леса", "Forest health"));
      const scene = h("div", { class: "field scenegrid" });
      const tools = TOOLS.map(t => { const el = FON.thing(t[1], t[2]); el.dataset.tool = t[0]; return el; });
      const log = h("div", { class: "log hint-hand" }, T("Перетащи предмет снизу на проблему или нажми на предмет, а потом на проблему. Мусор тащи в мешок.", "Drag a tool from below onto a problem, or tap the tool and then the problem. Drag litter into the bag."));
      const dock = h("div", { class: "dock" }, tools);
      ctx.el.append(health.row, scene, log, dock);
      const bag = tools[0];
      const probs = () => [...scene.querySelectorAll(".prob")];
      const select = t => { sel = sel === t ? null : t; tools.forEach(x => x.classList.toggle("sel", x === sel)); if (sel) { sfx.pick(); log.textContent = t.querySelector("span").textContent + T(" выбрано. Теперь нажми на проблему в лесу.", " selected. Now tap a problem in the forest."); } };
      tools.forEach(t => FON.drag(ctx, t, { targets: probs, drop: p => { if (p) useTool(t.dataset.tool, p); return false; }, tap: () => select(t) }));
      function useTool(tool, p) {
        if (p._p[0] === tool) fix(p);
        else { wrong++; sfx.bad(); fx.flash(p, false); log.classList.add("no"); log.textContent = T("Это не поможет. ", "That won't help. ") + p._p[2] + T(" — попробуй другой предмет.", " — try another tool."); }
      }
      function fix(p) {
        sfx.good(); fx.float(p, "+10", true); score += 10; fixed++; log.classList.remove("no"); log.textContent = p._p[3];
        const ok = p._p[1] === "forest/stump" ? OKS[0] : R.pick(OKS.slice(3));
        p.replaceWith(okCell(ok, true)); update();
        if (!probs().length) ctx.after(next, 700);
      }
      function okCell(o, isNew) {
        const el = h("div", { class: "spotc" + (isNew ? " fixed" : "") }, FON.pic(o[0], { label: o[1] }), h("span", null, o[1]));
        el.addEventListener("click", () => FON.poke(el, o[2], log));
        return el;
      }
      function update() { health.set(Math.round(total ? fixed / total * 100 : 0)); hud.set("f", fixed + "/" + total); hud.set("s", score); }
      function level() {
        scene.innerHTML = ""; fixed = 0; const n = LEVELS[lv]; total = n; hud.set("l", (lv + 1) + "/3");
        const pool = R.shuffle(PROBS.concat(PROBS)).slice(0, n).map(p => ["p", p]).concat(R.shuffle(OKS).slice(0, Math.max(3, 15 - n)).map(o => ["o", o]));
        R.shuffle(pool).forEach(([kind, p]) => {
          if (kind === "o") return scene.append(okCell(p));
          const el = h("div", { class: "spotc prob" }, FON.pic(p[1], { label: p[2] }), h("span", null, p[2]));
          el._p = p; scene.append(el);
          if (p[0] === "bag") FON.drag(ctx, el, { targets: () => [bag], drop: t => { if (t) { fix(el); fx.flash(bag, true); return "keep"; } return false; }, tap: () => tapProb(el) });
          else el.addEventListener("click", () => tapProb(el));
        });
        update();
      }
      function tapProb(el) {
        if (sel) return useTool(sel.dataset.tool, el);
        FON.poke(el, el._p[2] + (el._p[0] === "bag" ? T(": перетащи это в мешок внизу.", ": drag this into the bag below.") : T(": выбери внизу, чем помочь.", ": choose below how to help.")), log);
      }
      async function next() {
        lv++;
        if (lv >= LEVELS.length) return ctx.end(score - wrong * 2, wrong <= 4, T("лес спасён", "the forest is saved"));
        sfx.win(); await FON.card(ctx, { ok: true, title: T("Лес стал чище!", "The forest is cleaner!"), text: T("Но в соседней части леса тоже нужна помощь.", "Another part of the forest needs help too.") });
        level();
      }
      level();
    }
  });

  /* ============ 3. СОЗДАЙ ЭКОСИСТЕМУ ============ */
  reg({
    id: "ecosystem", max: 240, name: ["Создай экосистему", "Build an Ecosystem"],
    desc: ["Расставь растения, воду и животных так, чтобы всем хватало еды и дома", "Place plants, water and animals so everyone has food and a home"],
    start(ctx) {
      const { h, T } = ctx, narrow = window.innerWidth < 600, W = narrow ? 4 : 6, H = narrow ? 6 : 4;
      const P = {
        tree: ["eco/tree", T("Дерево", "Tree"), "plant"], bush: ["eco/bush", T("Куст", "Bush"), "plant"], grass: ["eco/grass", T("Трава", "Grass"), "plant"],
        flowers: ["eco/flowers", T("Цветы", "Flowers"), "plant"], pond: ["eco/pond", T("Водоём", "Pond"), "water"],
        hare: ["eco/hare", T("Заяц", "Hare"), "animal"], squirrel: ["eco/squirrel", T("Белка", "Squirrel"), "animal"], deer: ["eco/deer", T("Олень", "Deer"), "animal"],
        fox: ["eco/fox", T("Лиса", "Fox"), "animal"], duck: ["eco/duck", T("Утка", "Duck"), "animal"], fish: ["eco/fish", T("Рыба", "Fish"), "animal"],
        bee: ["eco/bee", T("Пчела", "Bee"), "animal"], mushroom: ["eco/mushroom", T("Гриб", "Mushroom"), "plant"]
      };
      const LV = [
        { need: { hare: 2, duck: 1 }, t: T("Пусть здесь живут 2 зайца и утка", "Make a home for 2 hares and a duck") },
        { need: { squirrel: 2, bee: 1, fish: 2 }, t: T("Пусть здесь живут 2 белки, пчела и 2 рыбы", "Make a home for 2 squirrels, a bee and 2 fish") },
        { need: { fox: 1, hare: 2, deer: 1, duck: 1 }, t: T("Лиса, 2 зайца, олень и утка — и всем хватает еды", "A fox, 2 hares, a deer and a duck — with food for all") }
      ];
      let li = 0, score = 0, moves = 0, sel = null;
      const cells = Array.from({ length: W * H }, () => ({ base: null, animal: null }));
      const hud = ctx.hud([{ k: "l", ic: "flag", label: T("Задание", "Task"), val: "1/3" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const task = h("div", { class: "goalbox" }), checks = h("ul", { class: "checks" });
      const land = h("div", { class: "ecogrid", style: { gridTemplateColumns: "repeat(" + W + ",1fr)" } });
      const cellEls = cells.map((c, i) => { const el = h("div", { class: "ecocell" }); el.dataset.i = i; el.addEventListener("click", () => { if (sel) put(sel.dataset.k, i); else if (!cells[i].base && !cells[i].animal) FON.poke(el, T("Пустая земля. Перетащи сюда что-нибудь снизу.", "Empty land. Drag something here from below."), log); }); land.append(el); return el; });
      const palette = h("div", { class: "dock" }), log = h("div", { class: "log" });
      const doneBtn = h("button", { class: "btn", type: "button", disabled: true, onclick: () => finishLevel() }, FON.icon("check"), h("span", null, T("Готово!", "Done!")));
      ctx.el.append(task, land, checks, h("div", { class: "btnrow" }, doneBtn), log, palette);
      Object.keys(P).forEach(k => { const el = FON.thing(P[k][0], P[k][1]); el.dataset.k = k; palette.append(el); FON.drag(ctx, el, { targets: () => cellEls, drop: t => { if (t) put(k, +t.dataset.i); return false; }, tap: () => { sel = sel === el ? null : el; [...palette.children].forEach(x => x.classList.toggle("sel", x === sel)); if (sel) { sfx.pick(); log.textContent = P[k][1] + T(": теперь нажми на клетку земли.", ": now tap a tile on the land."); } } }); });
      const nb = i => { const x = i % W, y = i / W | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) r.push(Y * W + X); } return r; };
      const count = k => cells.filter(c => c.base === k || c.animal === k).length;
      function put(k, i) {
        const c = cells[i], kind = P[k][2];
        if (kind === "animal") {
          if (k === "fish") { if (c.base !== "pond") return bad(cellEls[i], T("Рыба живёт только в воде! Сначала поставь водоём.", "Fish live only in water! Place a pond first.")); if (c.animal) return bad(cellEls[i], T("Здесь уже кто-то живёт.", "Someone already lives here.")); }
          else if (c.base === "pond" && k !== "duck") return bad(cellEls[i], P[k][1] + T(" не умеет жить в воде.", " can't live in water."));
          else if (c.animal) return bad(cellEls[i], T("Здесь уже кто-то живёт.", "Someone already lives here."));
          c.animal = k;
        } else {
          if (c.base || c.animal) return bad(cellEls[i], T("Клетка занята. Перетащи предмет из клетки на палитру, чтобы убрать.", "Tile is taken. Drag it back to the palette to remove it."));
          c.base = k;
        }
        moves++; sfx.pop(); draw();
      }
      function bad(el, msg) { sfx.bad(); fx.flash(el, false); log.classList.add("no"); log.textContent = msg; }
      function needs(k, i) {
        const near = nb(i).concat(i), has = (...ks) => near.some(j => ks.includes(cells[j].base));
        const plants = cells.filter(c => ["grass", "bush", "tree", "flowers"].includes(c.base)).length;
        const herb = count("hare") + count("squirrel") + count("deer");
        let m = null;
        switch (k) {
          case "hare": m = has("grass", "bush") ? null : T("Заяц: рядом нужна трава или кусты", "Hare: needs grass or bushes nearby"); break;
          case "squirrel": m = has("tree") ? null : T("Белка: рядом нужно дерево", "Squirrel: needs a tree nearby"); break;
          case "deer": m = has("grass", "bush") ? (has("tree") ? null : T("Олень: рядом нужно дерево, чтобы прятаться", "Deer: needs a tree to hide")) : T("Олень: рядом нужна трава или кусты", "Deer: needs grass or bushes nearby"); break;
          case "duck": m = has("pond") || cells[i].base === "pond" ? null : T("Утка: рядом нужен водоём", "Duck: needs a pond nearby"); break;
          case "bee": m = has("flowers") ? null : T("Пчела: рядом нужны цветы", "Bee: needs flowers nearby"); break;
          case "fish": m = count("fish") > count("pond") * 2 ? T("Рыбам тесно: нужно больше водоёмов", "Fish are crowded: add more ponds") : null; break;
          case "fox": m = herb < 2 ? T("Лиса: ей нужна добыча — хотя бы 2 травоядных", "Fox: needs prey — at least 2 plant-eaters") : count("fox") * 3 > herb + 1 ? T("Лис слишком много, зайцам страшно", "Too many foxes, the hares are scared") : null; break;
          case "mushroom": m = has("tree") ? null : T("Гриб растёт рядом с деревьями", "Mushrooms grow near trees"); break;
        }
        /* общая проверка: травоядным нужно хотя бы по 2 растения на каждого */
        if (!m && herb * 2 > plants && ["hare", "deer", "squirrel"].includes(k)) m = T("Растений мало, всем не хватит еды", "Not enough plants for everyone");
        return m;
      }
      function draw() {
        const msgs = [];
        cells.forEach((c, i) => {
          const el = cellEls[i]; el.innerHTML = ""; el.className = "ecocell" + (c.base === "pond" ? " water" : "");
          if (c.base) el.append(mk(c.base, i, "base"));
          if (c.animal) { const m = needs(c.animal, i); const a = mk(c.animal, i, "animal"); a.classList.add(m ? "sad" : "happy"); el.append(a); if (m) msgs.push(m); }
          else if (c.base === "mushroom") { const m = needs("mushroom", i); if (m) msgs.push(m); }
        });
        const L = LV[li]; checks.innerHTML = ""; let ok = true;
        Object.keys(L.need).forEach(k => { const have = count(k), good = have >= L.need[k]; ok = ok && good; checks.append(h("li", { class: good ? "ok" : "" }, P[k][1] + ": " + have + "/" + L.need[k])); });
        const unhappy = [...new Set(msgs)]; ok = ok && !unhappy.length;
        checks.append(h("li", { class: unhappy.length ? "" : "ok" }, T("Все жители довольны", "Everyone is happy")));
        log.classList.remove("no"); log.textContent = unhappy.length ? unhappy.join(" · ") : ok ? T("Экосистема в балансе! Нажми «Готово».", "The ecosystem is balanced! Press Done.") : "";
        doneBtn.disabled = !ok;
      }
      function mk(k, i, layer) {
        const el = h("div", { class: "eco-item " + layer }, FON.pic(P[k][0], { label: P[k][1] }), h("span", null, P[k][1]));
        FON.drag(ctx, el, { tap: () => { const m = layer === "animal" || k === "mushroom" ? needs(k, i) : null; FON.poke(el, m || P[k][1] + (layer === "animal" ? T(": всё есть, жить хорошо.", ": has everything it needs.") : T(". Чтобы убрать, перетащи вниз на панель.", ". To remove it, drag it down to the panel.")), log); }, targets: () => cellEls.concat([palette]), drop: t => {
          const c = cells[i];
          if (layer === "animal") c.animal = null; else { if (c.animal && c.base === "pond") c.animal = null; c.base = null; }
          if (t && t !== palette) put(k, +t.dataset.i); else { sfx.pop(); draw(); }
          return "keep";
        } });
        return el;
      }
      function level() { cells.forEach(c => { c.base = null; c.animal = null; }); task.innerHTML = ""; task.append(h("b", null, T("Задание ", "Task ") + (li + 1) + ": "), LV[li].t); hud.set("l", (li + 1) + "/3"); moves = 0; draw(); }
      async function finishLevel() {
        const pts = Math.max(30, 80 - Math.max(0, moves - 12) * 2); score += pts; hud.set("s", score); sfx.win();
        li++;
        if (li >= LV.length) return ctx.end(score, true, T("все экосистемы в балансе", "all ecosystems balanced"));
        await FON.card(ctx, { ok: true, title: T("Отлично! +", "Great! +") + pts, text: T("В природе всё связано: растения кормят травоядных, а хищники не дают им стать слишком многочисленными.", "Everything in nature is linked: plants feed plant-eaters, and predators keep their numbers in check.") });
        level();
      }
      level();
    }
  });

  /* ============ 4. КТО ЧТО ЕСТ? ============ */
  reg({
    id: "food", max: 120, name: ["Кто что ест?", "Who Eats What?"],
    desc: ["Перетащи еду к животному и узнай интересный факт", "Drag the food to the animal and learn a fun fact"],
    start(ctx) {
      const { h, T, R } = ctx;
      const PAIRS = R.shuffle([
        ["squirrel", T("Белка", "Squirrel"), T("Орехи и шишки", "Nuts and cones"), T("Белка прячет орехи на зиму, а забытые орехи вырастают в новые деревья.", "Squirrels hide nuts for winter, and forgotten nuts grow into new trees.")],
        ["hedgehog", T("Ёж", "Hedgehog"), T("Жуки и червяки", "Beetles and worms"), T("Ёж за ночь может съесть до 200 граммов насекомых.", "A hedgehog can eat up to 200 grams of insects in one night.")],
        ["hare", T("Заяц", "Hare"), T("Трава и кора", "Grass and bark"), T("Зимой зайцы грызут кору молодых деревьев, потому что травы под снегом не найти.", "In winter hares nibble tree bark because grass is under the snow.")],
        ["bear", T("Медведь", "Bear"), T("Малина и рыба", "Berries and fish"), T("Медведь всеяден: ест ягоды, корни, мёд и рыбу.", "Bears eat almost everything: berries, roots, honey and fish.")],
        ["panda", T("Панда", "Panda"), T("Бамбук", "Bamboo"), T("Панда ест бамбук до 14 часов в день.", "A panda eats bamboo up to 14 hours a day.")],
        ["frog", T("Лягушка", "Frog"), T("Комары и мухи", "Mosquitoes and flies"), T("Лягушка ловит насекомых длинным липким языком.", "Frogs catch insects with a long sticky tongue.")],
        ["owl", T("Сова", "Owl"), T("Мыши", "Mice"), T("Одна сова за лето ловит около тысячи мышей и помогает спасти урожай.", "One owl catches about a thousand mice in a summer and saves crops.")],
        ["koala", T("Коала", "Koala"), T("Листья эвкалипта", "Eucalyptus leaves"), T("Коала почти не пьёт воду: ей хватает влаги из листьев эвкалипта.", "Koalas barely drink water: eucalyptus leaves are juicy enough.")],
        ["whale", T("Синий кит", "Blue whale"), T("Криль", "Krill"), T("Самое большое животное на Земле питается крошечными рачками — крилем.", "The biggest animal on Earth eats tiny shrimp called krill.")],
        ["beaver", T("Бобр", "Beaver"), T("Ветки и кора", "Twigs and bark"), T("Бобр строит плотины, и вокруг них появляются новые пруды и болота.", "Beavers build dams that create new ponds and wetlands.")],
        ["bee", T("Пчела", "Bee"), T("Нектар цветов", "Flower nectar"), T("Пока пчела собирает нектар, она опыляет цветы — так появляются плоды.", "While collecting nectar, bees pollinate flowers so fruit can grow.")],
        ["woodpecker", T("Дятел", "Woodpecker"), T("Личинки в коре", "Grubs in bark"), T("Дятел — лесной доктор: он достаёт из коры вредителей.", "The woodpecker is a forest doctor: it pulls pests out of bark.")]
      ]);
      let round = 0, score = 0, matched = 0;
      const hud = ctx.hud([{ k: "r", ic: "flag", label: T("Раунд", "Round"), val: "1/3" }, { k: "m", ic: "link", label: T("Пары", "Pairs"), val: "0/12" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const board = h("div", { class: "match" }), log = h("div", { class: "log hint-hand" }, T("Перетащи еду к тому, кто её ест.", "Drag the food to who eats it."));
      ctx.el.append(board, log);
      function play() {
        board.innerHTML = ""; hud.set("r", (round + 1) + "/3");
        const set = PAIRS.slice(round * 4, round * 4 + 4);
        const animals = set.map(p => { const el = h("div", { class: "animal-slot" }, FON.thing("animal/" + p[0], p[1]), h("div", { class: "eaten" })); el._p = p; return el; });
        const foods = R.shuffle(set).map(p => { const el = FON.thing("food/" + p[0], p[2], "food"); el._p = p; el._tries = 0; return el; });
        board.append(h("div", { class: "col" }, animals), h("div", { class: "col foods" }, foods));
        let left = 4, sel = null;
        animals.forEach(a => a.addEventListener("click", () => {
          if (a._done) return FON.poke(a, a._p[3], log);
          if (sel) return tryMatch(sel, a);
          FON.poke(a, a._p[1] + T(": «Покорми меня! Моя еда начинается на букву ", ": “Feed me! My food starts with the letter ") + a._p[2][0] + "».", log);
        }));
        foods.forEach(f => FON.drag(ctx, f, { targets: () => animals.filter(a => !a._done), drop: a => a ? tryMatch(f, a) : false,
          tap: () => { if (f._locked) return; sel = sel === f ? null : f; foods.forEach(x => x.classList.toggle("sel", x === sel)); if (sel) { sfx.pick(); log.textContent = f._p[2] + T(": теперь нажми на того, кто это ест.", ": now tap who eats it."); } } }));
        function tryMatch(f, a) {
          if (a._p === f._p) {
            a._done = true; f._locked = true; sel = null; a.classList.add("done"); a.querySelector(".eaten").append(f); f.classList.remove("sel");
            const pts = f._tries ? 5 : 10; score += pts; matched++; left--; sfx.good(); fx.float(a, "+" + pts, true);
            hud.set("s", score); hud.set("m", matched + "/12"); log.textContent = "";
            (async () => {
              await FON.card(ctx, { ok: true, pic: "animal/" + a._p[0], picLabel: a._p[1], title: a._p[1] + " — " + a._p[2].toLowerCase(), text: a._p[3] });
              if (!left) { round++; if (round >= 3) ctx.end(score, score >= 100, matched + "/12"); else play(); }
            })();
            return "keep";
          }
          f._tries++; sfx.bad(); fx.flash(a, false); log.classList.add("no"); log.textContent = a._p[1] + T(": «Я такое не ем!»", ": “I don't eat that!”");
          setTimeout(() => log.classList.remove("no"), 1500); return false;
        }
      }
      play();
    }
  });
})();
