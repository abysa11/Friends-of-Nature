/* Бонус «Быстрая уборка»: перетащить мусор в мешок за 20 секунд. Появляется в «Сортировке» после 6 предметов. */
(function () {
  const h = (...a) => FON.h(...a), T = (a, b) => FON.T(a, b), R = FON.R;

  /* ---------- бонус «Быстрая уборка»: перетащи весь мусор в контейнер за 20 секунд ---------- */
  FON.bonus = function (ctx) {
    return new Promise(res => {
      const SEC = FON.board() ? 30 : 20;
      const TRASH = [["trash/bottle", T("Бутылка", "Bottle")], ["trash/bag", T("Пакет", "Bag")], ["trash/newspaper", T("Газета", "Newspaper")], ["trash/can", T("Банка", "Can")], ["trash/peel", T("Кожура", "Peel")], ["trash/cup", T("Стаканчик от йогурта", "Yogurt cup")]];
      let left = SEC, got = 0, over = false;
      const timeEl = h("b", null, left);
      const field = h("div", { class: "bonusfield" });
      const bin = FON.thing("tool/bag", T("Мешок для мусора", "Trash bag"), "binzone");
      const box = h("div", { class: "askbox" }, h("p", { class: "askq" }, T("Бонус: быстрая уборка", "Bonus: quick clean-up")),
        h("p", { class: "askreward" }, T("Перетащи весь мусор в мешок. Осталось секунд: ", "Drag all the litter into the bag. Seconds left: "), timeEl), field);
      const wrap = h("div", { class: "cardwrap" }, box); ctx.el.append(wrap);
      field.append(bin);
      TRASH.forEach((t, i) => {
        const el = FON.thing(t[0], t[1]); el.style.left = (4 + (i % 3) * 32) + "%"; el.style.top = (6 + Math.floor(i / 3) * 34) + "%"; field.append(el);
        FON.drag(ctx, el, { targets: () => [bin], drop: target => {
          if (!target || over) return false;
          el.remove(); got++; FON.sfx.good(); FON.fx.flash(bin, true);
          if (got === TRASH.length) stop(); return "keep";
        } });
      });
      const timer = setInterval(() => { left--; timeEl.textContent = left; if (left <= 0) stop(); }, 1000);
      ctx.after(() => clearInterval(timer), (SEC + 60) * 1000);
      function stop() {
        if (over) return; over = true; clearInterval(timer);
        const pts = got * 5 + (got === TRASH.length ? left * 2 : 0);
        field.remove(); FON.sfx.win();
        box.append(h("div", { class: "askres" }, h("b", null, T("Бонус: +", "Bonus: +") + pts), h("p", null, T("Убрано: ", "Cleaned: ") + got + "/" + TRASH.length),
          h("button", { class: "btn", type: "button", onclick: () => { wrap.remove(); res({ pts, got }); } }, T("Дальше", "Next"))));
      }
    });
  };
})();
