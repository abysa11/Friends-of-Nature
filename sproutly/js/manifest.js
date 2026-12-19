/* Список ВСЕХ картинок сайта. Это единственный источник правды:
 *  - по нему сайт ищет файлы: ключ "trash/bottle" -> assets/img/trash-bottle.png (или .jpg, .webp)
 *  - по нему страница assets.html показывает, чего не хватает, и даёт промпты.
 * Пока файла нет, сайт показывает цветную заглушку с подписью, и всё работает.
 */
window.FON = window.FON || {};

FON.STYLE = {
  item: "Polished 2D children's picture-book illustration in hand-painted gouache and coloured pencil, subtle paper grain, soft organic edges and natural detail, fresh greens, sage, warm off-white and restrained sunny yellow, friendly and calm, appealing to children and adults without looking babyish, one clearly recognizable subject centered with generous empty margin, clean warm-white background, no text, no letters, no vector art, no geometric flat shapes, no watermark, square 1:1 format",
  scene: "Polished 2D children's picture-book illustration in hand-painted gouache and coloured pencil, subtle paper grain, soft organic edges and natural detail, fresh greens, sage and warm cream, friendly and calm, appealing to children and adults without looking babyish, no text, no letters, no vector art, no geometric flat shapes, no watermark"
};

/* ключ -> другой ключ (одна и та же картинка используется в разных играх) */
FON.ALIAS = { "forest/deer": "animal/deer", "forest/squirrel": "animal/squirrel" };

/* kind: item = один предмет на белом фоне (1:1); scene = целая сцена на всю картинку.
 * prio: 1 = нужно для самой игры, 2 = красота меню. */
FON.MANIFEST = [
  { id: "forest", title: ["Лес: 4 этапа роста", "Forest: 4 growth stages"], kind: "scene", ratio: "16:9", prio: 1,
    note: ["Во всех четырёх картинках держи один и тот же ракурс и линию горизонта, тогда лес будет красиво «вырастать» при смене этапа.", "Keep the same camera angle and horizon in all four images so they crossfade nicely."],
    items: [
      ["forest/phase1", "Этап 1: саженцы", "Stage 1: saplings", "side view of a small empty meadow with a few tiny green saplings just sprouting from the soil, two small flowers, a bright early morning sky, lots of empty space, horizon line at 60% height"],
      ["forest/phase2", "Этап 2: молодая роща", "Stage 2: young grove", "side view of the same meadow now with about a dozen small and medium young trees, small bushes and wildflowers, a butterfly, sunny blue sky, horizon line at 60% height"],
      ["forest/phase3", "Этап 3: зелёный лес", "Stage 3: green forest", "side view of the same place as a lush green forest with many tall round and pine trees, a small stream, flowers and bushes, a deer and a squirrel visible, warm afternoon light, horizon line at 60% height"],
      ["forest/phase4", "Этап 4: живой лес", "Stage 4: living forest", "side view of the same place as a thriving living forest full of tall trees and colourful flowers, a river with a small waterfall, birds in the sky, a deer, a fox, rabbits, bees and butterflies, a rainbow, golden sunlight, very rich, happy and full of life, horizon line at 60% height"]
    ] },

  { id: "games", title: ["Картинки-превью 12 игр", "Thumbnails of the 12 games"], kind: "scene", ratio: "4:3", prio: 2,
    items: [
      ["game/sort", "Сортировка мусора", "Sort the Trash", "colourful recycling bins with a bottle, a newspaper and a banana peel flying into them"],
      ["game/saveforest", "Спаси лес", "Save the Forest", "a child picking up litter in a forest while a deer watches"],
      ["game/ecosystem", "Создай экосистему", "Build an Ecosystem", "a small meadow with a pond, trees, a hare, a duck and a fox living together"],
      ["game/food", "Кто что ест?", "Who Eats What?", "a squirrel holding a nut next to a panda eating bamboo"],
      ["game/ocean", "Очисти океан", "Clean the Ocean", "an underwater scene with a turtle, fish and a few plastic bottles being collected into a basket"],
      ["game/tree", "Вырасти своё дерево", "Grow Your Tree", "a child watering a small tree in the sun"],
      ["game/detective", "Экологический детектив", "Eco Detective", "a child with a magnifying glass looking at a park"],
      ["game/city", "Построй экологичный город", "Build a Green City", "a small green city with solar roofs, bike lanes and parks"],
      ["game/tracks", "Угадай след животного", "Guess the Animal Track", "animal footprints in fresh snow"],
      ["game/bees", "Спаси пчёл", "Save the Bees", "bees flying between flowers and a beehive"],
      ["game/truth", "Правда или миф?", "True or Myth?", "two cards, one with a green tick and one with a question mark, and an owl"],
      ["game/myforest", "Создай свой лес", "Create Your Forest", "a cosy little forest plot with a fir tree, mushrooms, a hedgehog and a pond"]
    ] },

  { id: "bin", title: ["Контейнеры для сортировки", "Sorting bins"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["bin/plastic", "Контейнер для пластика", "Plastic bin", "a yellow recycling bin for plastic"],
      ["bin/paper", "Контейнер для бумаги", "Paper bin", "a blue recycling bin for paper"],
      ["bin/glass", "Контейнер для стекла", "Glass bin", "a green recycling bin for glass"],
      ["bin/metal", "Контейнер для металла", "Metal bin", "a grey recycling bin for metal cans"],
      ["bin/food", "Контейнер для пищевых отходов", "Food waste bin", "a brown compost bin for food scraps"]
    ] },

  { id: "tool", title: ["Спаси лес: инструменты", "Save the Forest: tools"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["tool/bag", "Мешок для мусора", "Trash bag", "an open trash bag"],
      ["tool/water", "Ведро воды", "Water bucket", "a bucket full of water"],
      ["tool/aid", "Аптечка", "First aid kit", "a small first aid kit"],
      ["tool/sapling", "Саженец", "Sapling", "a young sapling with roots in soil"]
    ] },

  { id: "saveforest", title: ["Спаси лес: проблемы и лес", "Save the Forest: problems and trees"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["forest/bottle", "Бутылка в лесу", "Bottle in the forest", "a plastic bottle lying on the grass"],
      ["forest/bag", "Пакет в лесу", "Plastic bag in the forest", "a crumpled plastic bag on the grass"],
      ["forest/can", "Банка в лесу", "Can in the forest", "a dented tin can on the grass"],
      ["forest/campfire", "Непотушенный костёр", "Unattended campfire", "a small campfire burning with no people around"],
      ["forest/hurtbird", "Раненая птичка", "Hurt bird", "a small bird with a hurt wing sitting on the ground"],
      ["forest/hurthedgehog", "Ёжик в сетке", "Hedgehog in a net", "a hedgehog tangled in a piece of net"],
      ["forest/stump", "Пень", "Tree stump", "a freshly cut tree stump"],
      ["forest/youngtree", "Молодое деревце", "Young tree", "a young tree"],
      ["forest/flowers", "Цветы", "Flowers", "a patch of wildflowers"],
      ["forest/tree", "Дерево", "Tree", "a leafy tree"],
      ["forest/pine", "Ель", "Fir tree", "a fir tree"],
      ["forest/bush", "Куст", "Bush", "a green bush"]
    ] },

  { id: "trash", title: ["Сортировка: мусор", "Sorting: waste"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["trash/bottle", "Пластиковая бутылка", "Plastic bottle", "a plastic bottle"],
      ["trash/bag", "Пакет", "Plastic bag", "a plastic bag"],
      ["trash/cup", "Стаканчик от йогурта", "Yogurt cup", "a yogurt cup"],
      ["trash/toy", "Сломанная игрушка", "Broken toy", "a broken toy"],
      ["trash/newspaper", "Газета", "Newspaper", "a newspaper"],
      ["trash/box", "Картонная коробка", "Cardboard box", "a cardboard box"],
      ["trash/notebook", "Старая тетрадь", "Old notebook", "a old notebook"],
      ["trash/jar", "Стеклянная банка", "Glass jar", "a glass jar"],
      ["trash/glassbottle", "Стеклянная бутылка", "Glass bottle", "a glass bottle"],
      ["trash/can", "Консервная банка", "Tin can", "a tin can"],
      ["trash/soda", "Банка от лимонада", "Soda can", "a soda can"],
      ["trash/lid", "Металлическая крышка", "Metal lid", "a metal lid"],
      ["trash/peel", "Банановая кожура", "Banana peel", "a banana peel"],
      ["trash/core", "Огрызок яблока", "Apple core", "a apple core"],
      ["trash/eggshell", "Яичная скорлупа", "Eggshell", "a eggshell"],
      ["trash/bread", "Корка хлеба", "Bread crust", "a bread crust"]
    ] },

  { id: "eco", title: ["Экосистема", "Ecosystem"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["eco/tree", "Дерево", "Tree", "a tree"],
      ["eco/bush", "Куст", "Bush", "a bush"],
      ["eco/grass", "Трава", "Grass", "a grass"],
      ["eco/flowers", "Цветы", "Flowers", "a flowers"],
      ["eco/pond", "Водоём", "Pond", "a pond"],
      ["eco/hare", "Заяц", "Hare", "a hare"],
      ["eco/squirrel", "Белка", "Squirrel", "a squirrel"],
      ["eco/deer", "Олень", "Deer", "a deer"],
      ["eco/fox", "Лиса", "Fox", "a fox"],
      ["eco/duck", "Утка", "Duck", "a duck"],
      ["eco/fish", "Рыба", "Fish", "a fish"],
      ["eco/bee", "Пчела", "Bee", "a bee"],
      ["eco/butterfly", "Бабочка", "Butterfly", "a butterfly"],
      ["eco/bird", "Птичка", "Bird", "a small songbird"],
      ["eco/mushroom", "Гриб", "Mushroom", "a mushroom"]
    ] },

  { id: "sea", title: ["Очисти океан", "Clean the Ocean"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["sea/bottle", "Бутылка", "Bottle", "a bottle"],
      ["sea/bag", "Пакет", "Bag", "a bag"],
      ["sea/net", "Старая сеть", "Old net", "a old net"],
      ["sea/can", "Банка", "Can", "a can"],
      ["sea/straw", "Трубочка", "Straw", "a straw"],
      ["sea/cup", "Стаканчик", "Cup", "a cup"],
      ["sea/fish", "Рыбка", "Fish", "a fish"],
      ["sea/turtle", "Черепаха", "Turtle", "a turtle"],
      ["sea/jelly", "Медуза", "Jellyfish", "a jellyfish"],
      ["sea/crab", "Краб", "Crab", "a crab"],
      ["sea/dolphin", "Дельфин", "Dolphin", "a dolphin"],
      ["sea/basket", "Корзина", "Basket", "a basket"]
    ] },

  { id: "det", title: ["Детектив", "Detective"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["det/tree", "Дерево", "Tree", "a tree"],
      ["det/bench", "Скамейка", "Bench", "a bench"],
      ["det/bird", "Синица", "Tit bird", "a tit bird"],
      ["det/flowerbed", "Клумба", "Flower bed", "a flower bed"],
      ["det/bin", "Урна", "Trash bin", "a trash bin"],
      ["det/bike", "Велосипед", "Bicycle", "a bicycle"],
      ["det/bottle", "Бутылка в траве", "Bottle in the grass", "a bottle in the grass"],
      ["det/brokenfeeder", "Сломанная кормушка", "Broken bird feeder", "a broken bird feeder"],
      ["det/dirtypond", "Грязный пруд", "Dirty pond", "a dirty pond"],
      ["det/bagtree", "Пакет на ветке", "Bag on a branch", "a bag on a branch"],
      ["det/lampday", "Фонарь горит днём", "Lamp on in daytime", "a lamp on in daytime"],
      ["det/pine", "Ель", "Fir tree", "a fir tree"],
      ["det/mushroom", "Гриб", "Mushroom", "a mushroom"],
      ["det/hedgehog", "Ёжик", "Hedgehog", "a hedgehog"],
      ["det/anthill", "Муравейник", "Anthill", "a anthill"],
      ["det/stream", "Ручей", "Stream", "a stream"],
      ["det/birdhouse", "Скворечник", "Birdhouse", "a birdhouse"],
      ["det/campfire", "Костёр без людей", "Fire with no one around", "a fire with no one around"],
      ["det/stumps", "Вырубленные деревья", "Cut-down trees", "a cut-down trees"],
      ["det/trap", "Капкан", "Trap", "a trap"],
      ["det/tires", "Старые шины у ручья", "Old tyres by the stream", "a old tyres by the stream"],
      ["det/cans", "Банки на поляне", "Cans in the clearing", "a cans in the clearing"],
      ["det/house", "Дом", "House", "a house"],
      ["det/bus", "Автобус", "Bus", "a bus"],
      ["det/cyclist", "Велосипедист", "Cyclist", "a cyclist"],
      ["det/recycle", "Контейнеры для сортировки", "Recycling bins", "a recycling bins"],
      ["det/citytree", "Дерево у дороги", "Roadside tree", "a roadside tree"],
      ["det/solar", "Солнечные панели", "Solar panels", "a solar panels"],
      ["det/smoke", "Чёрный дым из трубы", "Black smoke from a chimney", "a black smoke from a chimney"],
      ["det/tap", "Открытый кран", "Running tap", "a running tap"],
      ["det/fullbin", "Переполненная урна", "Overflowing bin", "a overflowing bin"],
      ["det/caridle", "Машина с работающим мотором", "Car idling", "a car idling"],
      ["det/window", "Свет в пустой комнате", "Light on in an empty room", "a light on in an empty room"]
    ] },

  { id: "tree", title: ["Вырасти дерево", "Grow a Tree"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["tree/seed", "Семечко", "Seed", "a seed"],
      ["tree/can", "Лейка", "Watering can", "a watering can"],
      ["tree/bug", "Тля", "Aphid", "a aphid"],
      ["tree/weed", "Сорняк", "Weed", "a weed"],
      ["tree/cloud", "Туча", "Cloud", "a cloud"]
    ] },

  { id: "city", title: ["Экологичный город", "Green City"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["city/house", "Дом", "House", "a house"],
      ["city/factory", "Завод", "Factory", "a factory"],
      ["city/tree", "Дерево", "Tree", "a tree"],
      ["city/park", "Парк", "Park", "a park"],
      ["city/bike", "Велодорожка", "Bike lane", "a bike lane"],
      ["city/solar", "Солнечная панель", "Solar panel", "a solar panel"],
      ["city/recycle", "Пункт переработки", "Recycling point", "a recycling point"],
      ["city/bus", "Остановка автобуса", "Bus stop", "a bus stop"],
      ["city/wind", "Ветряк", "Wind turbine", "a wind turbine"]
    ] },

  { id: "bees", title: ["Спаси пчёл", "Save the Bees"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["bees/daisy", "Ромашка", "Daisy", "a daisy"],
      ["bees/clover", "Клевер", "Clover", "a clover"],
      ["bees/lavender", "Лаванда", "Lavender", "a lavender"],
      ["bees/sunflower", "Подсолнух", "Sunflower", "a sunflower"],
      ["bees/linden", "Липа", "Linden", "a linden"],
      ["bees/hive", "Улей", "Hive", "a hive"],
      ["bees/sprayed", "Цветок с ядом", "Sprayed flower", "a sprayed flower"],
      ["bees/plastic", "Пластиковый цветок", "Plastic flower", "a plastic flower"],
      ["bees/sprout", "Росток", "Sprout", "a sprout"],
      ["bees/bee", "Пчела", "Bee", "a bee"]
    ] },

  { id: "animal", title: ["Животные", "Animals"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["animal/squirrel", "Белка", "Squirrel", "a squirrel"],
      ["animal/hedgehog", "Ёж", "Hedgehog", "a hedgehog"],
      ["animal/hare", "Заяц", "Hare", "a hare"],
      ["animal/bear", "Медведь", "Bear", "a bear"],
      ["animal/panda", "Панда", "Panda", "a panda"],
      ["animal/frog", "Лягушка", "Frog", "a frog"],
      ["animal/owl", "Сова", "Owl", "a owl"],
      ["animal/koala", "Коала", "Koala", "a koala"],
      ["animal/whale", "Синий кит", "Blue whale", "a blue whale"],
      ["animal/beaver", "Бобр", "Beaver", "a beaver"],
      ["animal/bee", "Пчела", "Bee", "a bee"],
      ["animal/woodpecker", "Дятел", "Woodpecker", "a woodpecker"],
      ["animal/wolf", "Волк", "Wolf", "a wolf"],
      ["animal/fox", "Лиса", "Fox", "a fox"],
      ["animal/lynx", "Рысь", "Lynx", "a lynx"],
      ["animal/deer", "Олень", "Deer", "a deer"],
      ["animal/boar", "Кабан", "Wild boar", "a wild boar"],
      ["animal/duck", "Утка", "Duck", "a duck"],
      ["animal/crow", "Ворона", "Crow", "a crow"]
    ] },

  { id: "food", title: ["Еда животных", "Animal food"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["food/squirrel", "Орехи и шишки", "Nuts and cones", "a nuts and cones"],
      ["food/hedgehog", "Жуки и червяки", "Beetles and worms", "a beetles and worms"],
      ["food/hare", "Трава и кора", "Grass and bark", "a grass and bark"],
      ["food/bear", "Малина и рыба", "Berries and fish", "a berries and fish"],
      ["food/panda", "Бамбук", "Bamboo", "a bamboo"],
      ["food/frog", "Комары и мухи", "Mosquitoes and flies", "a mosquitoes and flies"],
      ["food/owl", "Мыши", "Mice", "a mice"],
      ["food/koala", "Листья эвкалипта", "Eucalyptus leaves", "a eucalyptus leaves"],
      ["food/whale", "Криль", "Krill", "a krill"],
      ["food/beaver", "Ветки и кора", "Twigs and bark", "a twigs and bark"],
      ["food/bee", "Нектар цветов", "Flower nectar", "a flower nectar"],
      ["food/woodpecker", "Личинки в коре", "Grubs in bark", "a grubs in bark"]
    ] },

  { id: "my", title: ["Свой лес", "My Forest"], kind: "item", ratio: "1:1", prio: 1,
    items: [
      ["my/fir", "Ель", "Fir", "a fir"],
      ["my/oak", "Дуб", "Oak", "a oak"],
      ["my/birch", "Берёза", "Birch", "a birch"],
      ["my/apple", "Яблоня", "Apple tree", "a apple tree"],
      ["my/bush", "Куст", "Bush", "a bush"],
      ["my/flowers", "Цветы", "Flowers", "a flowers"],
      ["my/mushroom", "Гриб", "Mushroom", "a mushroom"],
      ["my/pond", "Пруд", "Pond", "a pond"],
      ["my/stone", "Камень", "Stone", "a stone"],
      ["my/birdhouse", "Скворечник", "Birdhouse", "a birdhouse"],
      ["my/butterfly", "Бабочки", "Butterflies", "a butterflies"],
      ["my/hedgehog", "Ёж", "Hedgehog", "a hedgehog"],
      ["my/hare", "Заяц", "Hare", "a hare"],
      ["my/squirrel", "Белка", "Squirrel", "a squirrel"],
      ["my/owl", "Сова", "Owl", "a owl"],
      ["my/fox", "Лиса", "Fox", "a fox"],
      ["my/deer", "Олень", "Deer", "a deer"]
    ] }
];

/* Все ключи одним списком + удобные функции */
FON.allKeys = () => FON.MANIFEST.flatMap(s => s.items.map(i => i[0]));
FON.entry = key => { for (const s of FON.MANIFEST) for (const i of s.items) if (i[0] === key) return { sec: s, item: i }; return null; };
FON.promptFor = (sec, item) => FON.STYLE[sec.kind] + ". Subject: " + item[3] + "." + (sec.kind === "scene" ? " Aspect ratio " + sec.ratio + "." : "");
FON.fileName = key => key.replace(/\//g, "-");
