/* Игры 9–12: Угадай след, Спаси пчёл, Правда или миф?, Создай свой лес */
(function () {
  const reg = FON.register, sfx = FON.sfx, fx = FON.fx;

  /* ---------- следы: рисуем простыми фигурами ---------- */
  const C = "#4a3a2c";
  const circ = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
  const ell = (x, y, rx, ry, a) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (a ? ' transform="rotate(' + a + ' ' + x + ' ' + y + ')"' : "") + '/>';
  const claw = (x, y, a) => '<path d="M' + x + ' ' + y + 'l2 -9l2 9z" transform="rotate(' + (a || 0) + ' ' + (x + 2) + ' ' + y + ')"/>';
  const PRINT = {
    bear: () => ell(0, 12, 22, 15) + [-20, -10, 0, 10, 20].map((x, i) => circ(x, -12 + Math.abs(x) * 0.35, 6) + claw(x - 2, -20 + Math.abs(x) * 0.35)).join(""),
    wolf: () => '<path d="M-12 18 Q0 4 12 18 Q12 26 0 24 Q-12 26 -12 18z"/>' + ell(-6, -12, 5, 7) + ell(6, -12, 5, 7) + ell(-15, 2, 4.5, 6, -20) + ell(15, 2, 4.5, 6, 20) + claw(-8, -20) + claw(4, -20) + claw(-18, -5, -20) + claw(13, -5, 20),
    fox: () => '<g transform="scale(.72 .8)">' + PRINT.wolf() + '</g>',
    lynx: () => '<path d="M-14 14 Q0 0 14 14 Q14 24 0 22 Q-14 24 -14 14z"/>' + circ(-6, -10, 5.5) + circ(6, -11, 5.5) + circ(-15, 1, 5) + circ(15, 0, 5),
    hare: () => ell(0, 0, 8, 22),
    deer: () => '<path d="M-2 -22 Q-12 -6 -10 14 Q-6 22 -2 16z"/><path d="M2 -22 Q12 -6 10 14 Q6 22 2 16z"/>',
    boar: () => '<path d="M-3 -18 Q-14 -4 -11 10 Q-6 16 -3 10z"/><path d="M3 -18 Q14 -4 11 10 Q6 16 3 10z"/>' + ell(-10, 22, 3, 4) + ell(10, 22, 3, 4),
    duck: () => '<path d="M0 18 L-20 -14 Q-10 -6 0 -20 Q10 -6 20 -14 Z" fill-opacity=".85"/>',
    crow: () => '<g stroke="' + C + '" stroke-width="4" stroke-linecap="round" fill="none"><path d="M0 8 L0 -20 M0 8 L-14 -12 M0 8 L14 -12 M0 8 L0 22"/></g>',
    hedgehog: () => ell(0, 8, 9, 8) + [-12, -6, 0, 6, 12].map(x => ell(x, -10 + Math.abs(x) * 0.4, 2.5, 7, x * 2)).join(""),
    squirrel: () => ell(0, 10, 7, 9) + [-10, -4, 4, 10].map(x => ell(x * 1.1, -10 + Math.abs(x) * 0.5, 2.2, 8, x * 2.5)).join("")
  };
  function trailSVG(kind) {
    let o = '<svg viewBox="0 0 640 200" class="trail" fill="' + C + '">', n = 0;
    const step = kind === "hare" || kind === "squirrel" ? 150 : 80;
    for (let x = 50; x < 620; x += step) {
      if (kind === "hare" || kind === "squirrel") {
        [[0, 70, 1], [0, 130, 1], [-48, 92, .55], [-36, 116, .55]].forEach(p => { o += '<g class="pr" style="animation-delay:' + (n++ * 0.12) + 's" transform="translate(' + (x + p[0]) + ' ' + p[1] + ') rotate(90) scale(' + (kind === "squirrel" ? p[2] * 0.8 : p[2]) + ')">' + PRINT[kind]() + '</g>'; });
      } else {
        const y = (n % 2 ? 125 : 75); o += '<g class="pr" style="animation-delay:' + (n++ * 0.18) + 's" transform="translate(' + x + ' ' + y + ') rotate(90)">' + PRINT[kind]() + '</g>';
      }
    }
    return o + '</svg>';
  }

  /* ============ 9. УГАДАЙ СЛЕД ЖИВОТНОГО ============ */
  reg({
    id: "tracks", max: 150, name: ["Угадай след животного", "Guess the Animal Track"],
    desc: ["Посмотри на следы на снегу и угадай, кто здесь прошёл", "Look at the tracks in the snow and guess who walked here"],
    start(ctx) {
      const { h, T, R } = ctx;
      const A = {
        bear: [T("Медведь", "Bear"), T("Очень большой след, пять пальцев и когти.", "A very big print, five toes and claws."), T("След медведя похож на след босого человека, только с когтями.", "A bear's print looks like a barefoot human's, but with claws.")],
        wolf: [T("Волк", "Wolf"), T("Четыре пальца с когтями, след ровный, как по линейке.", "Four clawed toes, tracks in a straight line."), T("Волк ставит заднюю лапу точно в след передней, поэтому цепочка ровная.", "A wolf puts its back paw exactly into the front print, so the trail is neat.")],
        fox: [T("Лиса", "Fox"), T("Как у собаки, только маленький и узкий.", "Like a dog's, but small and narrow."), T("Лиса ходит «по ниточке» — её следы выстраиваются в одну линию.", "A fox walks on a 'string' — its prints form a single line.")],
        lynx: [T("Рысь", "Lynx"), T("Круглый след, четыре пальца, когтей не видно.", "Round print, four toes, no claws visible."), T("Рысь, как и кошка, прячет когти, поэтому их не видно на следу.", "Like a cat, the lynx hides its claws, so they don't show.")],
        hare: [T("Заяц", "Hare"), T("Длинные следы впереди и маленькие позади.", "Long prints in front and small ones behind."), T("Заяц прыгает так, что задние лапы оказываются впереди передних!", "A hare jumps so its back feet land ahead of its front feet!")],
        deer: [T("Олень", "Deer"), T("След-копытце из двух половинок.", "A hoof print made of two halves."), T("Олени ходят на кончиках пальцев — их копыта это два больших пальца.", "Deer walk on their tiptoes — a hoof is two big toes.")],
        boar: [T("Кабан", "Wild boar"), T("Копытце и две точки сзади.", "A hoof with two dots behind."), T("Кабан перекапывает землю пятачком в поисках корешков и жуков.", "Boars dig up the ground with their snouts looking for roots and bugs.")],
        duck: [T("Утка", "Duck"), T("Три пальца, соединённые перепонкой.", "Three toes joined by webbing."), T("Перепонки на лапах помогают утке плавать, как ласты.", "Webbed feet help a duck swim, like flippers.")],
        crow: [T("Ворона", "Crow"), T("Три тонких пальца вперёд и один назад.", "Three thin toes forward and one back."), T("Вороны очень умные: они умеют пользоваться палочками как инструментом.", "Crows are very smart: they can use sticks as tools.")],
        hedgehog: [T("Ёж", "Hedgehog"), T("Маленький след с пятью тонкими пальчиками.", "A small print with five thin toes."), T("Зимой ёж спит в гнезде из листьев до самой весны.", "In winter a hedgehog sleeps in a nest of leaves until spring.")],
        squirrel: [T("Белка", "Squirrel"), T("Маленькие прыжки: длинные задние лапки впереди.", "Small hops: long back feet in front."), T("Белка прыгает, как заяц, но её следы заканчиваются у дерева.", "Squirrels hop like hares, but their tracks end at a tree.")]
      };
      const keys = R.shuffle(Object.keys(A)).slice(0, 10);
      let round = 0, score = 0, hinted = false, t0 = 0, right = 0;
      const hud = ctx.hud([{ k: "r", ic: "flag", label: T("Вопрос", "Question"), val: "1/10" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }]);
      const snow = h("div", { class: "snow", title: T("Нажми, чтобы следы появились ещё раз", "Tap to show the tracks again"), onclick: () => { snow.innerHTML = trailSVG(keys[round]); sfx.pop(); } }), opts = h("div", { class: "opts tracks-opts" }), log = h("div", { class: "log" });
      const hintB = h("button", { class: "btn alt sm", type: "button", onclick: () => { if (hinted) return; hinted = true; log.textContent = T("Подсказка: ", "Hint: ") + A[keys[round]][1]; } }, FON.icon("bulb"), h("span", null, T("Подсказка", "Hint")));
      const replay = h("button", { class: "btn alt sm", type: "button", onclick: () => { snow.innerHTML = trailSVG(keys[round]); } }, FON.icon("replay"), h("span", null, T("Пройти ещё раз", "Walk again")));
      ctx.el.append(h("p", { class: "sub" }, T("Кто прошёл по снегу?", "Who walked across the snow?")), snow, h("div", { class: "btnrow" }, hintB, replay), opts, log);
      function ask() {
        const k = keys[round]; hinted = false; t0 = performance.now(); hud.set("r", (round + 1) + "/10"); log.textContent = ""; snow.innerHTML = trailSVG(k);
        const choices = R.shuffle([k].concat(R.shuffle(Object.keys(A).filter(x => x !== k)).slice(0, 2)));
        opts.innerHTML = "";
        choices.forEach(c => opts.append(h("button", { class: "opt vert", type: "button", onclick: async e => {
          const b = e.currentTarget; [...opts.children].forEach(x => x.disabled = true);
          const ok = c === k; if (ok) { right++; const sec = (performance.now() - t0) / 1000, p = (hinted ? 5 : 10) + (sec < 5 ? 5 : sec < 10 ? 3 : 0); score += p; sfx.good(); fx.float(b, "+" + p, true); } else { sfx.bad(); fx.flash(b, false); }
          [...opts.children].forEach(x => { if (x._k === k) x.classList.add("right"); }); hud.set("s", score);
          await FON.card(ctx, { ok, pic: "animal/" + k, picLabel: A[k][0], title: ok ? T("Верно! Это ", "Right! It's ") + A[k][0].toLowerCase() : T("Это был след: ", "It was: ") + A[k][0].toLowerCase(), text: A[k][2] });
          round++; if (round >= keys.length) ctx.end(score, right >= 7, right + "/10"); else ask();
        } }, FON.pic("animal/" + c, { label: A[c][0] }), A[c][0])));
        [...opts.children].forEach((b, i) => b._k = choices[i]);
      }
      ask();
    }
  });

  /* ============ 10. СПАСИ ПЧЁЛ ============ */
  reg({
    id: "bees", max: 200, name: ["Спаси пчёл", "Save the Bees"],
    desc: ["Отправляй пчёл к цветам с нектаром и наполни улей мёдом", "Send bees to flowers with nectar and fill the hive with honey"],
    start(ctx) {
      const { h, T, R } = ctx;
      const FLOWERS = [["bees/daisy", T("Ромашка", "Daisy")], ["bees/clover", T("Клевер", "Clover")], ["bees/lavender", T("Лаванда", "Lavender")], ["bees/sunflower", T("Подсолнух", "Sunflower")], ["bees/linden", T("Липа", "Linden")]];
      const LV = [{ goal: 5, slots: 6, bees: 2 }, { goal: 12, slots: 9, bees: 3 }, { goal: 20, slots: 12, bees: 4 }];
      let lv = 0, honey = 0, sick = 0, slots = [], bees = [];
      const hud = ctx.hud([{ k: "h", ic: "drop", label: T("Мёд", "Honey"), val: "0/5" }, { k: "b", ic: "bee", label: T("Пчёлы", "Bees"), val: 2 }]);
      const area = h("div", { class: "field meadow" });
      const beehome = h("div", { class: "beehome" });
      const hive = h("div", { class: "hive" }, FON.pic("bees/hive", { label: T("Улей", "Hive") }), h("span", null, T("Улей", "Hive")), h("div", { class: "jar" }, h("i")), beehome);
      let selB = null;
      const pickBee = b => { selB = selB === b ? null : b; bees.forEach(x => x.el.classList.toggle("sel", x === selB)); if (selB) { sfx.pick(); log.textContent = selB.st === "loaded" ? T("Теперь нажми на улей.", "Now tap the hive.") : T("Теперь нажми на цветок с нектаром.", "Now tap a flower with nectar."); } };
      hive.addEventListener("click", e => { if (e.target.closest(".beetok")) return; if (selB) { const b = selB; pickBee(b); drop(b, hive); } else FON.poke(hive, T("В улье ", "The hive has ") + honey + T(" капель мёда. Неси сюда нектар.", " drops of honey. Bring nectar here."), log); });
      const garden = h("div", { class: "flowerbed" });
      const log = h("div", { class: "log hint-hand" }, T("Перетащи пчелу на цветок с нектаром (он светится), а потом обратно в улей.", "Drag a bee to a glowing flower with nectar, then back to the hive."));
      area.append(hive, garden); ctx.el.append(area, log);
      function addSlot(type) {
        const s = { el: h("button", { class: "fslot", type: "button" }), type: type || "flower", f: R.pick(FLOWERS.slice(0, 2 + lv * 1.5 | 0)), nectar: true, t: 0 };
        s.el.addEventListener("click", e => { if (e.target.closest(".beetok")) return; if (selB) { const b = selB; pickBee(b); drop(b, s.el); } else tapSlot(s); }); slots.push(s); garden.append(s.el); paint(s);
      }
      function paint(s) {
        s.el.innerHTML = ""; s.el.className = "fslot " + s.type + (s.type === "flower" && s.nectar ? " nectar" : "");
        if (s.type === "flower") s.el.append(FON.pic(s.f[0], { label: s.f[1] }), h("span", null, s.f[1]));
        if (s.type === "pesticide") s.el.append(FON.pic("bees/sprayed", { label: T("Цветок с ядом", "Sprayed flower") }), h("span", null, T("Опрыскан ядом", "Sprayed with poison")));
        if (s.type === "plastic") s.el.append(FON.pic("bees/plastic", { label: T("Пластиковый цветок", "Plastic flower") }), h("span", null, T("Пластиковый цветок", "Plastic flower")));
        if (s.type === "empty") s.el.append(h("span", null, T("Пустая грядка — нажми, чтобы посеять", "Empty bed — tap to sow")));
        if (s.type === "growing") s.el.append(FON.pic("bees/sprout", { label: T("Росток", "Sprout") }), h("span", null, T("Растёт...", "Growing...")));
        bees.forEach(b => { if (b.at === s) s.el.append(b.el); });
      }
      function tapSlot(s) {
        if (s.type === "empty") { s.type = "growing"; s.t = 4; sfx.pop(); paint(s); log.textContent = T("Посеяно! Скоро вырастет цветок.", "Sown! A flower will grow soon."); }
        else if (s.type === "pesticide") { s.type = "empty"; sfx.good(); paint(s); log.textContent = T("Ты убрал ядовитый цветок. Пестициды убивают пчёл.", "You removed the poisoned flower. Pesticides kill bees."); }
        else if (s.type === "plastic") { s.type = "empty"; sfx.good(); paint(s); log.textContent = T("Пластиковый цветок убран. В нём нет нектара.", "Plastic flower removed. It has no nectar."); }
        else if (s.type === "flower") FON.poke(s.el, s.f[1] + (s.nectar ? T(": нектар есть! Отправь сюда пчелу.", ": has nectar! Send a bee here.") : T(": нектар ещё растёт.", ": nectar is still growing.")), log);
        else if (s.type === "growing") FON.poke(s.el, T("Цветок ещё растёт.", "The flower is still growing."), log);
      }
      function addBee() {
        const b = { el: h("div", { class: "beetok" }, FON.pic("bees/bee", { label: T("Пчела", "Bee") })), st: "home", at: null };
        bees.push(b); home(b);
        FON.drag(ctx, b.el, { can: () => b.st === "home" || b.st === "loaded", targets: () => slots.map(s => s.el).concat([hive]), drop: t => drop(b, t),
          tap: () => b.st === "home" || b.st === "loaded" ? pickBee(b) : FON.poke(b.el, b.st === "sick" ? T("Пчеле плохо от яда, она отдыхает.", "The bee is sick from poison and resting.") : T("Пчела собирает нектар...", "The bee is collecting nectar..."), log) });
      }
      /* пчела всегда живёт внутри элемента: в улье или в цветке — так ничего не съезжает */
      function home(b) { beehome.append(b.el); b.st = "home"; b.at = null; b.el.className = "beetok"; }
      function drop(b, t) {
        if (!t) return false;
        if (t === hive) {
          if (b.st === "loaded") { honey++; sfx.coin(); fx.float(hive, "+1", true); log.textContent = R.pick([T("Ещё капля мёда!", "Another drop of honey!"), T("Пчёлы опыляют треть всех растений, которые мы едим.", "Bees pollinate a third of the plants we eat."), T("Чтобы сделать ложку мёда, пчеле нужно облететь тысячи цветов.", "A spoon of honey takes thousands of flower visits.")]); }
          home(b); update(); return "keep";
        }
        const s = slots.find(x => x.el === t);
        if (b.st === "loaded") { log.textContent = T("Пчела уже несёт нектар — сначала отнеси его в улей.", "This bee is carrying nectar — take it to the hive first."); return false; }
        if (s.type === "pesticide") { sick++; sfx.bad(); fx.flash(t, false); b.st = "sick"; b.el.classList.add("sick"); log.textContent = T("Пчеле плохо от яда! Нажми на ядовитый цветок, чтобы убрать его.", "The bee is poisoned! Tap the sprayed flower to remove it."); ctx.after(() => home(b), 4000); home(b); b.st = "sick"; b.el.classList.add("sick"); return "keep"; }
        if (s.type === "plastic") { sfx.bad(); fx.flash(t, false); log.textContent = T("Это пластиковый цветок, нектара в нём нет.", "This is a plastic flower, there's no nectar."); return false; }
        if (s.type !== "flower") { sfx.bad(); log.textContent = T("Здесь пока нет цветка.", "There's no flower here yet."); return false; }
        if (!s.nectar) { sfx.bad(); fx.flash(t, false); log.textContent = T("Нектар здесь уже собран. Ищи светящийся цветок.", "This nectar is gone. Find a glowing flower."); return false; }
        if (slots.some(x => x !== s) && bees.some(o => o !== b && o.at === s)) { log.textContent = T("На этом цветке уже работает пчела.", "Another bee is already here."); return false; }
        s.el.append(b.el); b.st = "busy"; b.at = s; b.el.classList.add("busy"); sfx.pop();
        ctx.after(() => { s.nectar = false; s.t = 7; paint(s); b.st = "loaded"; b.el.className = "beetok loaded"; sfx.good(); log.textContent = T("Нектар собран! Теперь тащи пчелу в улей.", "Nectar collected! Now drag the bee to the hive."); }, 1400);
        return "keep";
      }
      function update() {
        const L = LV[lv]; hud.set("h", honey + "/" + L.goal); hud.set("b", bees.length); hive.querySelector(".jar i").style.height = Math.min(100, honey / L.goal * 100) + "%";
        if (honey >= L.goal) levelUp();
      }
      async function levelUp() {
        lv++;
        if (lv >= LV.length) return ctx.end(honey * 10 - sick * 5, sick <= 2, honey + T(" капель мёда", " drops of honey"));
        sfx.win(); await FON.card(ctx, { ok: true, title: T("Сад расширился!", "The garden grew!"), text: T("Пчёлам понравилось. Появились новые грядки и ещё одна пчела. Но осторожно: сосед опрыскал часть цветов ядом.", "The bees are happy. New beds and another bee have arrived. But careful: a neighbour sprayed some flowers with poison.") });
        const L = LV[lv]; while (slots.length < L.slots) addSlot(R.pick(["flower", "flower", "empty", "pesticide", "plastic"]));
        while (bees.length < L.bees) addBee();
        bees.forEach(home); update();
      }
      ctx.every(() => {
        slots.forEach(s => {
          if (s.type === "growing" && --s.t <= 0) { s.type = "flower"; s.f = R.pick(FLOWERS); s.nectar = true; paint(s); }
          else if (s.type === "flower" && !s.nectar && --s.t <= 0) { s.nectar = true; paint(s); }
        });
      }, 1000);
      for (let i = 0; i < LV[0].slots; i++) addSlot(i === 4 ? "plastic" : i === 5 ? "empty" : "flower");
      ctx.after(() => { for (let i = 0; i < LV[0].bees; i++) addBee(); update(); }, 30);

    }
  });

  /* ============ 11. ПРАВДА ИЛИ МИФ? ============ */
  reg({
    id: "truth", max: 170, name: ["Правда или миф?", "True or Myth?"],
    desc: ["Перетащи карточку вправо — правда, влево — миф", "Swipe the card right for true, left for myth"],
    start(ctx) {
      const { h, T, R } = ctx;
      const Q = R.shuffle([
        [T("Пластиковая бутылка разлагается в природе сотни лет.", "A plastic bottle takes hundreds of years to break down."), true, T("Да, до 450 лет! Поэтому её нужно сдавать на переработку.", "Yes, up to 450 years! That's why it should be recycled.")],
        [T("Ежи любят есть яблоки и носят их на иголках.", "Hedgehogs love apples and carry them on their spines."), false, T("Это миф. Ежи едят в основном насекомых и червей.", "Myth. Hedgehogs mostly eat insects and worms.")],
        [T("Одно большое дерево даёт кислород для нескольких человек.", "One big tree makes oxygen for several people."), true, T("Правда! Поэтому деревья в городе так важны.", "True! That's why trees in cities matter so much.")],
        [T("Летучие мыши слепые.", "Bats are blind."), false, T("Миф. Летучие мыши видят, а в темноте ещё и «слышат» предметы эхом.", "Myth. Bats can see, and in the dark they 'hear' objects with echoes.")],
        [T("Пчёлы нужны, чтобы у нас были яблоки и огурцы.", "We need bees to have apples and cucumbers."), true, T("Правда. Пчёлы переносят пыльцу, и из цветков вырастают плоды.", "True. Bees carry pollen so flowers can become fruit.")],
        [T("Если выключать воду, пока чистишь зубы, можно сберечь много воды.", "Turning off the tap while brushing saves a lot of water."), true, T("Правда! Так можно сберечь до 10 литров за раз.", "True! Up to 10 litres each time.")],
        [T("Страусы прячут голову в песок, когда боятся.", "Ostriches bury their heads in sand when scared."), false, T("Миф. Страус просто опускает голову к земле, чтобы поправить яйца в гнезде.", "Myth. Ostriches lower their heads to tend eggs in the nest.")],
        [T("Стекло можно перерабатывать снова и снова.", "Glass can be recycled again and again."), true, T("Правда. Стекло не теряет качества при переработке.", "True. Glass doesn't lose quality when recycled.")],
        [T("Батарейки можно выбрасывать в обычный мусор.", "Batteries can go in the normal trash."), false, T("Миф. В батарейках есть вредные вещества, их сдают в специальные пункты.", "Myth. Batteries contain harmful stuff and go to special collection points.")],
        [T("Дождевые черви делают почву лучше.", "Earthworms make soil better."), true, T("Правда. Черви рыхлят землю и перерабатывают листья в удобрение.", "True. Worms loosen soil and turn leaves into fertiliser.")],
        [T("Хамелеон меняет цвет, только чтобы спрятаться.", "Chameleons change colour only to hide."), false, T("Миф. Чаще всего цвет меняется от настроения и температуры.", "Myth. Colour mostly changes with mood and temperature.")],
        [T("Бумагу делают из деревьев.", "Paper is made from trees."), true, T("Правда. Поэтому сдавать макулатуру — значит беречь лес.", "True. Recycling paper means saving forests.")],
        [T("Золотая рыбка помнит только 3 секунды.", "A goldfish remembers only 3 seconds."), false, T("Миф. Рыбки помнят события месяцами.", "Myth. Goldfish remember things for months.")],
        [T("Пакет в море черепахи могут принять за медузу.", "Sea turtles can mistake a plastic bag for a jellyfish."), true, T("Правда. Поэтому пакеты в море так опасны.", "True. That's why bags in the sea are so dangerous.")],
        [T("Совы могут повернуть голову почти назад.", "Owls can turn their heads almost all the way round."), true, T("Правда! Сова поворачивает голову на 270 градусов.", "True! An owl can turn its head 270 degrees.")],
        [T("Мусор в лесу сам исчезает за одну зиму.", "Litter in the forest disappears by itself in one winter."), false, T("Миф. Пластик, стекло и металл лежат в лесу десятки и сотни лет.", "Myth. Plastic, glass and metal stay for decades or centuries.")]
      ]).slice(0, 10);
      let i = 0, score = 0, streak = 0, locked = false, t0 = 0;
      const hud = ctx.hud([{ k: "q", ic: "flag", label: T("Вопрос", "Question"), val: "1/10" }, { k: "s", ic: "star", label: T("Очки", "Score"), val: 0 }, { k: "r", ic: "flame", label: T("Серия", "Streak"), val: 0 }]);
      const deck = h("div", { class: "deck" }, h("div", { class: "side myth" }, T("← Миф", "← Myth")), h("div", { class: "side truth" }, T("Правда →", "True →")));
      const bMyth = FON.ibtn("x", T("Миф", "Myth"), "alt", () => answer(false));
      const bTrue = FON.ibtn("check", T("Правда", "True"), "", () => answer(true));
      ctx.el.append(deck, h("div", { class: "btnrow", style: { justifyContent: "center" } }, bMyth, bTrue));
      let card = null;
      function show() {
        locked = false; hud.set("q", (i + 1) + "/10"); t0 = performance.now();
        card = h("div", { class: "qcard pop-in" }, h("p", null, Q[i][0])); deck.append(card);
        let sx = 0;
        ctx.on(card, "pointerdown", e => { if (locked) return; sx = e.clientX; card.setPointerCapture(e.pointerId); card.classList.add("dragging"); });
        ctx.on(card, "pointermove", e => { if (!card.classList.contains("dragging")) return; const dx = e.clientX - sx; card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 20 + "deg)"; deck.classList.toggle("lean-t", dx > 40); deck.classList.toggle("lean-m", dx < -40); });
        ctx.on(card, "pointerup", e => { if (!card.classList.contains("dragging")) return; card.classList.remove("dragging"); const dx = e.clientX - sx; deck.classList.remove("lean-t", "lean-m"); if (Math.abs(dx) > 90) answer(dx > 0); else card.style.transform = ""; });
      }
      async function answer(v) {
        if (locked) return; locked = true;
        const q = Q[i], ok = v === q[1];
        card.style.transform = "translateX(" + (v ? 420 : -420) + "px) rotate(" + (v ? 18 : -18) + "deg)"; card.style.opacity = "0";
        if (ok) { streak++; const sec = (performance.now() - t0) / 1000; const p = 10 + (streak >= 3 ? 5 : 0) + (sec < 6 ? 3 : 0); score += p; sfx.good(); } else { streak = 0; sfx.bad(); }
        hud.set("s", score); hud.set("r", streak);
        await FON.card(ctx, { ok, title: (ok ? T("Верно! ", "Correct! ") : T("Не совсем. ", "Not quite. ")) + (q[1] ? T("Это правда.", "It's true.") : T("Это миф.", "It's a myth.")), text: q[2] });
        card.remove(); i++;
        if (i >= Q.length) ctx.end(score, score >= 80, T("серия ", "streak ") + streak); else show();
      }
      show();
    }
  });

  /* ============ 12. СОЗДАЙ СВОЙ ЛЕС ============ */
  reg({
    id: "myforest", name: ["Создай свой лес", "Create Your Forest"], noScore: true,
    desc: ["Покупай деревья, цветы и животных за монеты из других игр и расставляй их", "Buy trees, flowers and animals with coins from other games and arrange them"],
    start(ctx) {
      const { h, T, R } = ctx;
      const SHOP = [
        ["fir", T("Ель", "Fir"), 10], ["oak", T("Дуб", "Oak"), 12], ["birch", T("Берёза", "Birch"), 10], ["apple", T("Яблоня", "Apple tree"), 15],
        ["bush", T("Куст", "Bush"), 5], ["flowers", T("Цветы", "Flowers"), 3], ["mushroom", T("Гриб", "Mushroom"), 4], ["pond", T("Пруд", "Pond"), 20],
        ["stone", T("Камень", "Stone"), 3], ["birdhouse", T("Скворечник", "Birdhouse"), 6], ["butterfly", T("Бабочки", "Butterflies"), 8],
        ["hedgehog", T("Ёж", "Hedgehog"), 15], ["hare", T("Заяц", "Hare"), 15], ["squirrel", T("Белка", "Squirrel"), 15], ["owl", T("Сова", "Owl"), 20],
        ["fox", T("Лиса", "Fox"), 25], ["deer", T("Олень", "Deer"), 30]
      ];
      const KEY = "fon_myforest_" + FON.walletKey;
      let items = []; try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
      const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} };
      const hud = ctx.hud([{ k: "c", ic: "coin", label: T("Монеты", "Coins"), val: FON.wallet.get() }, { k: "n", ic: "tree", label: T("В лесу", "In the forest"), val: items.length }]);
      const plot = h("div", { class: "plot" }), trash = h("div", { class: "sellzone" }, T("Перетащи сюда, чтобы убрать (вернётся половина монет)", "Drag here to remove (half the coins back)"));
      const shop = h("div", { class: "dock" }), log = h("div", { class: "log" });
      const info = FON.wallet.get() < 3 ? T("Монет пока мало. Сыграй в другие игры: за каждые 5 очков ты получаешь 1 монету.", "Not many coins yet. Play other games: every 5 points gives you 1 coin.") : T("Купи что-нибудь в магазине и перетащи на свой участок.", "Buy something in the shop and drag it around your plot.");
      log.textContent = info;
      ctx.el.append(plot, trash, log, h("div", { class: "btnrow" }, h("button", { class: "btn", type: "button", onclick: () => ctx.exit() }, FON.icon("check"), h("span", null, T("Готово", "Done")))), shop);
      plot.addEventListener("click", e => { if (e.target === plot) FON.poke(plot, T("Это твой участок. Купи что-нибудь внизу, и оно появится здесь.", "This is your plot. Buy something below and it will appear here."), log); });
      const name = k => SHOP.find(s => s[0] === k)[1], price = k => SHOP.find(s => s[0] === k)[2];
      function drawShop() {
        shop.innerHTML = ""; const c = FON.wallet.get();
        SHOP.forEach(s => shop.append(h("button", { class: "thing shopitem" + (c < s[2] ? " cant" : ""), type: "button", onclick: () => buy(s[0]) }, FON.pic("my/" + s[0], { label: s[1] }), h("span", null, s[1]), h("small", null, s[2] + " " + FON.coinWord(s[2])))));
        hud.set("c", c); hud.set("n", items.length);
      }
      function buy(k) {
        if (!FON.wallet.spend(price(k))) { sfx.bad(); log.textContent = name(k) + T(" стоит ", " costs ") + price(k) + ". " + T("Не хватает монет. Заработай их в других играх!", "Not enough coins. Earn them in other games!"); return; }
        const it = { k, x: R.rnd(5, 95), y: R.rnd(5, 95) }; items.push(it); save(); sfx.coin(); add(it, true); drawShop();
        log.textContent = name(k) + T(" теперь в твоём лесу. Перетащи туда, где нравится.", " is in your forest now. Drag it wherever you like.");
      }
      function add(it, fresh) {
        const el = h("div", { class: "placed" }, FON.pic("my/" + it.k, { label: name(it.k) }), h("span", null, name(it.k)));
        const place = () => { el.style.left = "calc((100% - 64px) * " + it.x / 100 + ")"; el.style.top = "calc((100% - 80px) * " + it.y / 100 + ")"; el.style.zIndex = Math.round(it.y); };
        place(); plot.append(el);
        const ANIMALS = ["hedgehog", "hare", "squirrel", "owl", "fox", "deer", "butterfly"];
        FON.drag(ctx, el, { tap: () => FON.poke(el, ANIMALS.includes(it.k) ? name(it.k) + T(": «Спасибо, что я живу в твоём лесу!»", ": “Thanks for letting me live in your forest!”") : name(it.k) + T(" растёт в твоём лесу. Перетащи, чтобы переставить.", " grows in your forest. Drag to move it."), log), targets: () => [trash], drop: t => {
          if (t) { items = items.filter(x => x !== it); FON.wallet.add(Math.floor(price(it.k) / 2)); el.remove(); save(); sfx.pop(); drawShop(); return "keep"; }
          const p = plot.getBoundingClientRect(), r = el.getBoundingClientRect();
          it.x = R.clamp((r.left - p.left) / (p.width - 64) * 100, 0, 100); it.y = R.clamp((r.top - p.top) / (p.height - 80) * 100, 0, 100);
          place(); save(); sfx.pop(); return "keep";
        } });
      }
      items.forEach(it => add(it)); drawShop();
    }
  });
})();
