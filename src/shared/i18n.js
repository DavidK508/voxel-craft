/**
 * Tiny, dependency-free localisation layer.
 *
 * The game ships with Russian and English. Registry names (blocks, items,
 * creatures, biomes, professions…) keep their Russian `name` as the canonical
 * fallback, and this module translates the display string without mutating the
 * frozen registries. UI chrome uses short keys resolved through `t()`.
 */

const STORAGE_KEY = 'voxelcraft.language';
const SUPPORTED = Object.freeze(['ru', 'en']);
const DEFAULT_LANGUAGE = 'ru';

/** [Russian, English] pairs. Keep keys stable: they are stored in HTML too. */
const STRINGS = {
  // Main menu
  'menu.newWorld': ['Создать новый мир', 'Create New World'],
  'menu.network': ['Играть по сети', 'Play Online'],
  'menu.character': ['Персонаж', 'Character'],
  'menu.settings': ['Настройки', 'Settings'],
  'menu.quit': ['Выйти', 'Quit'],
  'menu.myWorlds': ['Мои миры', 'My Worlds'],
  'menu.worldHint': ['Выбери мир и нажми «Играть»', 'Select a world and click "Play"'],
  'menu.empty': ['Пока нет миров. Нажми «Создать новый мир».', 'No worlds yet. Click "Create New World".'],
  'menu.play': ['Играть', 'Play'],
  'menu.deleteWorld': ['Удалить мир', 'Delete World'],
  'menu.controls': ['Управление', 'Controls'],
  'menu.move': ['движение', 'move'],
  'menu.jump': ['прыжок / плыть', 'jump / swim'],
  'menu.sneak': ['красться', 'sneak'],
  'menu.sprint': ['бежать', 'sprint'],
  'menu.break': ['ломать', 'break'],
  'menu.place': ['ставить / есть', 'place / eat'],
  'menu.slot': ['слот', 'slot'],
  'menu.inventory': ['инвентарь', 'inventory'],
  'menu.debug': ['отладка', 'debug'],
  'menu.pause': ['пауза', 'pause'],

  // New world
  'newWorld.title': ['Новый мир', 'New World'],
  'newWorld.name': ['Название мира', 'World Name'],
  'newWorld.namePlaceholder': ['Мир 1', 'World 1'],
  'newWorld.seed': ['Сид мира', 'World Seed'],
  'newWorld.seedPlaceholder': ['оставьте пустым для случайного', 'leave empty for a random seed'],
  'newWorld.mode': ['Режим игры', 'Game Mode'],
  'newWorld.survival': ['Выживание', 'Survival'],
  'newWorld.survivalHint': ['Здоровье, голод, добыча ресурсов и крафт.', 'Health, hunger, gathering and crafting.'],
  'newWorld.creative': ['Креатив', 'Creative'],
  'newWorld.creativeHint': ['Полёт, бессмертие, мгновенная добыча и все блоки в каталоге.', 'Flight, invincibility, instant mining and every block in the catalog.'],
  'newWorld.renderDistance': ['Дальность прорисовки', 'Render Distance'],
  'newWorld.sensitivity': ['Чувствительность мыши', 'Mouse Sensitivity'],
  'newWorld.create': ['Создать и играть', 'Create and Play'],
  'common.back': ['Назад', 'Back'],

  // Character
  'character.title': ['Твой персонаж', 'Your Character'],
  'character.hint': ['Имя и внешность увидят другие игроки в сети.', 'Other players online will see your name and appearance.'],
  'character.preview': ['Предпросмотр персонажа', 'Character Preview'],
  'character.name': ['Имя', 'Name'],
  'character.player': ['Игрок', 'Player'],
  'character.outfit': ['Одежда', 'Outfit'],
  'character.skin': ['Внешность', 'Skin'],
  'character.hairStyle': ['Стрижка', 'Hairstyle'],
  'character.hairColor': ['Цвет волос', 'Hair Color'],
  'character.continue': ['В мир', 'Enter World'],
  'character.save': ['Сохранить', 'Save'],

  // Network
  'network.title': ['Играть по сети', 'Play Online'],
  'network.hint': ['Один игрок создаёт сервер, остальные подключаются по его адресу в локальной сети.', 'One player hosts a server; others join using its local network address.'],
  'network.yourName': ['Ваше имя', 'Your Name'],
  'network.player': ['Игрок', 'Player'],
  'network.port': ['Порт', 'Port'],
  'network.host': ['Создать сервер', 'Host Server'],
  'network.orJoin': ['или подключиться', 'or join a server'],
  'network.address': ['Адрес сервера', 'Server Address'],
  'network.join': ['Подключиться', 'Join'],
  'network.statusIdle': ['Сервер ещё не запущен.', 'Server is not running yet.'],

  // Loading / HUD
  'loading.title': ['Загрузка мира', 'Loading World'],
  'loading.status': ['Создаём чанки…', 'Building chunks…'],
  'loading.hint': ['Бесконечный мир собирается по кусочкам. Подожди немного — уже почти готово.', 'The endless world is built piece by piece. Hang on — almost ready.'],
  'hud.online': ['Онлайн', 'Online'],
  'hud.map': ['КАРТА', 'MAP'],
  'hud.spawn': ['спавн', 'spawn'],
  'hud.death': ['смерть', 'death'],
  'hud.players': ['игроки', 'players'],
  'hud.hint': ['ЛКМ — ломать · ПКМ — ставить · E — инвентарь', 'LMB — break · RMB — place · E — inventory'],
  'hud.you': ['(вы)', '(you)'],
  'hud.bossFallback': ['Босс', 'Boss'],
  'hud.north': ['С', 'N'],
  'hud.creativeHint': ['Креатив · ЛКМ — мгновенно ломать · ПКМ — ставить · двойной Space — полёт · E — каталог', 'Creative · LMB — instant break · RMB — place · double Space — flight · E — catalog'],
  'hud.cookHint': ['ПКМ — открыть сковороду и готовить · E — инвентарь', 'RMB — open the frying pan and cook · E — inventory'],
  'hud.hoeHint': ['ПКМ — вспахать землю · семена сажаются на пашню · E — инвентарь', 'RMB — till soil · seeds can be planted on farmland · E — inventory'],
  'hud.plantHint': ['ПКМ — посадить {crop} на пашню · E — инвентарь', 'RMB — plant {crop} on farmland · E — inventory'],
  'hud.toolHint': ['ЛКМ — ломать ({tool}) · ПКМ — ставить · E — инвентарь', 'LMB — break ({tool}) · RMB — place · E — inventory'],
  'hud.breakHint': ['ЛКМ — ломать · ПКМ — ставить · E — инвентарь', 'LMB — break · RMB — place · E — inventory'],
  'tool.pickaxe': ['Кирка', 'Pickaxe'],
  'tool.axe': ['Топор', 'Axe'],
  'tool.shovel': ['Лопата', 'Shovel'],
  'tool.sword': ['Меч', 'Sword'],
  'tool.spear': ['Копьё', 'Spear'],
  'tool.hoe': ['Мотыга', 'Hoe'],
  'tool.bow': ['Лук', 'Bow'],
  'tool.shears': ['Ножницы', 'Shears'],

  // Inventory
  'inv.title': ['Инвентарь', 'Inventory'],
  'inv.subtitle': ['2×2 крафт. Открой верстак для сетки 3×3.', '2×2 crafting. Open a crafting table for a 3×3 grid.'],
  'inv.close': ['Закрыть (E)', 'Close (E)'],
  'inv.character': ['Ваш персонаж и надет броня', 'Your character and equipped armor'],
  'inv.armor': ['Броня', 'Armor'],
  'inv.chestTitle': ['Сундук · 27 слотов', 'Chest · 27 slots'],
  'inv.product': ['Продукт', 'Input'],
  'inv.fuel': ['Топливо', 'Fuel'],
  'inv.cooking': ['Готовка', 'Cooking'],
  'inv.cookingStatus': ['Положите еду и топливо', 'Add food and fuel'],
  'inv.creativeTitle': ['Каталог креатива', 'Creative Catalog'],
  'inv.creativeHint': ['ЛКМ — стак, ПКМ — один', 'LMB — stack, RMB — one'],
  'inv.recipes': ['Рецепты', 'Recipes'],
  'inv.recipeHint': ['Нажми на рецепт — ингредиенты разложатся в сетку', 'Click a recipe to place its ingredients'],
  'inv.recipeAll': ['Все', 'All'],
  'inv.recipeBuilding': ['Блоки', 'Blocks'],
  'inv.recipeRedstone': ['Редстоун', 'Redstone'],
  'inv.recipeFood': ['Еда', 'Food'],
  'inv.recipeGear': ['Снаряжение', 'Gear'],
  'inv.recipeMisc': ['Разное', 'Misc'],
  'inv.cookingBookTitle': ['Что можно пожарить', 'What Can Be Cooked'],
  'inv.cookingBookHint': ['Нажми на блюдо — продукт и топливо добавятся автоматически', 'Click a dish to add the food and fuel automatically'],
  'inv.tip': ['ЛКМ — взять/положить · ПКМ — половина/один · Shift+ЛКМ — быстро переместить', 'LMB — take/put · RMB — half/one · Shift+LMB — quick move'],
  'inv.slotTitle': ['{name} · ЛКМ — стак, ПКМ — один', '{name} · LMB — stack, RMB — one'],
  'inv.itemsCount': ['{count} предметов · ЛКМ — стак, ПКМ — один', '{count} items · LMB — stack, RMB — one'],
  'inv.noRecipesGrid': ['Для этой сетки рецептов нет.', 'No recipes for this grid.'],
  'inv.noRecipesTab': ['В этой вкладке для текущей сетки рецептов нет.', 'No recipes in this tab for the current grid.'],
  'inv.recipeCount': ['{count} рецептов · нажми, чтобы разложить', '{count} recipes · click to place'],
  'inv.openTable': ['Открой верстак, чтобы увидеть рецепты 3×3', 'Open a crafting table to see 3×3 recipes'],
  'inv.seconds': ['{count} сек', '{count} sec'],
  'inv.cookTitle': ['Пожарить: {name}', 'Cook: {name}'],
  'inv.createTitle': ['Создать: {name}', 'Craft: {name}'],
  'inv.chest': ['Сундук', 'Chest'],
  'inv.chestSubtitle': ['Перетаскивайте предметы между сундуком и инвентарём.', 'Move items between the chest and your inventory.'],
  'inv.pan': ['Сковорода', 'Frying Pan'],
  'inv.furnace': ['Печь', 'Furnace'],
  'inv.cookingSubtitle': ['Положи продукт и топливо. Готовка идёт, пока это окно открыто.', 'Add food and fuel. Cooking runs while this window is open.'],
  'inv.creative': ['Креатив', 'Creative'],
  'inv.creativeSubtitle': ['Все блоки и предметы доступны. Нажми на предмет, чтобы добавить его в инвентарь.', 'Every block and item is available. Click an item to add it to your inventory.'],
  'inv.table': ['Верстак', 'Crafting Table'],
  'inv.grid3': ['Сетка 3×3. Собирай инструменты, блоки и еду.', '3×3 grid. Craft tools, blocks and food.'],
  'inv.statusNeedFuel': ['Нужно топливо: уголь, доски, бревно или палка', 'Fuel needed: coal, planks, logs or sticks'],
  'inv.statusFreeOutput': ['Освободите слот готовки', 'Free the cooking slot'],
  'inv.statusCooking': ['Жарим: {name}', 'Cooking: {name}'],
  'inv.unknown': ['Неизвестный предмет', 'Unknown Item'],
  'inv.toolLine': ['Инструмент · уровень {tier} · скорость ×{speed}', 'Tool · tier {tier} · speed ×{speed}'],
  'inv.durability': ['Прочность: {value} / {max}', 'Durability: {value} / {max}'],
  'inv.armorLine': ['Броня · {slot} · защита +{defense}', 'Armor · {slot} · protection +{defense}'],
  'inv.foodLine': ['Еда · насыщение +{nutrition}', 'Food · nutrition +{nutrition}'],
  'inv.regenLine': ['Регенерация +{value}', 'Regeneration +{value}'],
  'inv.buildingBlock': ['Строительный блок', 'Building Block'],
  'inv.cookingInput': ['Продукт для жарки', 'Item to cook'],
  'inv.fuelLine': ['Топливо · {seconds} сек за штуку', 'Fuel · {seconds} sec each'],
  'inv.cookingOutput': ['Готовое блюдо', 'Cooked dish'],
  'inv.count': ['Количество: {count}', 'Amount: {count}'],
  'armor.head': ['Шлем', 'Helmet'],
  'armor.chest': ['Нагрудник', 'Chestplate'],
  'armor.legs': ['Поножи', 'Leggings'],
  'armor.feet': ['Ботинки', 'Boots'],

  // Trading
  'trade.title': ['Торговля: {name}', 'Trading: {name}'],
  'trade.subtitle': ['Нажми на предложение, чтобы обменять предметы.', 'Click an offer to trade.'],
  'trade.close': ['Закрыть (E)', 'Close (E)'],
  'trade.tip': ['Серые предложения — не хватает предметов. Закрытие: E или Esc.', 'Gray offers need more items. Close: E or Esc.'],
  'trade.villager': ['Житель', 'Villager'],
  'trade.offer': ['{giveCount} × {give} → {getCount} × {get}', '{giveCount} × {give} → {getCount} × {get}'],
  'trade.notEnough': ['Не хватает предметов для обмена', 'Not enough items to trade'],
  'trade.done': ['Обмен выполнен', 'Trade complete'],

  // Pause / settings
  'pause.title': ['Пауза', 'Paused'],
  'pause.resume': ['Продолжить', 'Resume'],
  'pause.save': ['Сохранить мир', 'Save World'],
  'pause.settings': ['Настройки', 'Settings'],
  'pause.mainMenu': ['Выйти в главное меню', 'Save and Quit to Title'],
  'pause.quit': ['Выйти из игры', 'Quit Game'],
  'settings.title': ['Настройки', 'Settings'],
  'settings.renderDistance': ['Дальность прорисовки', 'Render Distance'],
  'settings.fov': ['Угол обзора (FOV)', 'Field of View (FOV)'],
  'settings.sensitivity': ['Чувствительность мыши', 'Mouse Sensitivity'],
  'settings.volume': ['Громкость', 'Volume'],
  'settings.debug': ['Показывать FPS и отладку', 'Show FPS and Debug Info'],
  'settings.language': ['Язык', 'Language'],
  'settings.done': ['Готово', 'Done'],

  // Death / fatal
  'death.title': ['Вы погибли!', 'You Died!'],
  'death.cause': ['Мир оказался сильнее.', 'The world was stronger.'],
  'death.respawn': ['Возродиться', 'Respawn'],
  'death.lastWorld': ['Вы не пережили прошлую встречу с этим миром.', 'You did not survive your last encounter with this world.'],
  'death.causeLine': ['Причина: {cause}. Инвентарь остался на месте гибели.', 'Cause: {cause}. Your inventory stayed where you died.'],
  'fatal.title': ['Не удалось запустить VoxelCraft', 'VoxelCraft Could Not Start'],

  // Dynamic game messages
  'common.player': ['Игрок', 'Player'],
  'common.error': ['Ошибка: {error}', 'Error: {error}'],
  'common.unknownError': ['Неизвестная ошибка', 'Unknown error'],
  'common.unhandledRejection': ['Необработанный Promise rejection', 'Unhandled promise rejection'],
  'world.missing': ['Пока нет миров. Нажми «Создать новый мир».', 'No worlds yet. Click "Create New World".'],
  'world.first': ['Создай первый мир', 'Create your first world'],
  'world.meta': ['{mode} · Сид {seed} · создан {date}', '{mode} · Seed {seed} · created {date}'],
  'world.hintCount': ['{count} · выбери и нажми «Играть»', '{count} · choose a world and press "Play"'],
  'world.count': ['{count} миров', '{count} worlds'],
  'world.defaultName': ['Мир {number}', 'World {number}'],
  'world.defaultOne': ['Мир 1', 'World 1'],
  'world.unnamed': ['Новый мир', 'New World'],
  'world.deleteConfirm': ['Удалить мир «{name}»? Это действие нельзя отменить.', 'Delete world "{name}"? This cannot be undone.'],
  'toast.rangeReduced': ['Дальность снижена для плавности', 'Render distance lowered for performance'],
  'toast.worldSaved': ['Мир сохранён', 'World saved'],
  'toast.saveFailed': ['Не удалось сохранить мир', 'Could not save the world'],
  'save.saving': ['Сохранение…', 'Saving…'],
  'save.saved': ['Сохранено!', 'Saved!'],
  'save.error': ['Ошибка сохранения', 'Save failed'],

  'lan.notStarted': ['Сервер ещё не запущен.', 'Server is not running yet.'],
  'lan.electronOnly': ['Сетевой режим доступен только в Electron-приложении.', 'Online play is only available in the Electron app.'],
  'lan.starting': ['Запуск сервера…', 'Starting server…'],
  'lan.hosted': ['Сервер запущен. Адрес для друзей: {addresses}', 'Server running. Share this address: {addresses}'],
  'lan.hostFailed': ['Не удалось запустить сервер: {error}', 'Could not start the server: {error}'],
  'lan.needAddress': ['Введите адрес сервера, например 192.168.1.10.', 'Enter a server address, for example 192.168.1.10.'],
  'lan.connecting': ['Подключение к {address}:{port}…', 'Connecting to {address}:{port}…'],
  'lan.connectedWaiting': ['Подключено. Ожидание мира от хоста…', "Connected. Waiting for the host's world…"],
  'lan.joinFailed': ['Не удалось подключиться: {error}', 'Could not connect: {error}'],
  'lan.clientJoined': ['{name} подключился', '{name} joined'],
  'lan.peerLeft': ['{name} вышел из игры', '{name} left the game'],
  'lan.killedYou': ['{killer} убил вас', '{killer} killed you'],
  'lan.killedPlayer': ['{killer} убил {victim}', '{killer} killed {victim}'],
  'lan.networkError': ['Ошибка сети: {message}', 'Network error: {message}'],
  'lan.connectionLost': ['Соединение с сервером потеряно', 'Lost connection to the server'],
  'lan.disconnected': ['Соединение потеряно.', 'Connection lost.'],
  'lan.worldName': ['LAN-мир', 'LAN World'],
  'lan.hostStarted': ['LAN-сервер запущен · порт {port}', 'LAN server running · port {port}'],
  'lan.joined': ['Подключено к LAN-миру', 'Joined the LAN world'],
  'lan.portHint': ['Онлайн · подключайтесь на порт {port}', 'Online · join on port {port}'],
  'lan.enableFailed': ['Не удалось включить сеть: {error}', 'Could not enable networking: {error}'],
  'lan.onlinePort': ['Онлайн · порт {port}', 'Online · port {port}'],
  'lan.onlineLan': ['Онлайн · LAN', 'Online · LAN'],
  'lan.online': ['Онлайн', 'Online'],

  'loading.world': ['{name} · {state}', '{name} · {state}'],
  'loading.loading': ['загрузка', 'loading'],
  'loading.generating': ['генерация', 'generating'],
  'loading.loadWorld': ['Загрузка мира', 'Loading World'],
  'loading.generateWorld': ['Генерация мира', 'Generating World'],
  'loading.prepareChunks': ['Подготовка чанков…', 'Preparing chunks…'],
  'loading.generateTerrain': ['Генерация рельефа…', 'Generating terrain…'],
  'loading.safeSpot': ['Поиск безопасного места · {ready}/{total} чанков', 'Finding a safe spot · {ready}/{total} chunks'],
  'loading.safeSpotShort': ['Поиск безопасного места…', 'Finding a safe spot…'],
  'loading.dimensionTravel': ['Переход между измерениями · {ready}/{total} чанков', 'Travelling between dimensions · {ready}/{total} chunks'],
  'loading.dimensionTravelShort': ['Переход между измерениями…', 'Travelling between dimensions…'],
  'loading.chunks': ['Чанки {ready}/{total} · генерация {gen} · меши {mesh}', 'Chunks {ready}/{total} · generation {gen} · meshes {mesh}'],
  'toast.respawn': ['Возрождение', 'Respawned'],
  'dimension.new': ['Новое измерение', 'New Dimension'],
  'toast.worldLoaded': ['{name} загружен · {mode} · сид {seed}', '{name} loaded · {mode} · seed {seed}'],
  'toast.worldCreated': ['{name} · {mode} · сид {seed}', '{name} · {mode} · seed {seed}'],
  'toast.clickToCapture': ['Нажмите на мир, чтобы захватить мышь', 'Click the world to capture the mouse'],
  'pause.mode': ['Режим', 'Mode'],
  'pause.seed': ['Сид', 'Seed'],
  'pause.network': ['Сеть', 'Network'],
  'pause.position': ['Позиция', 'Position'],
  'pause.time': ['Время', 'Time'],
  'pause.chunks': ['Чанки', 'Chunks'],
  'pause.chunksValue': ['{ready} готово / {loaded} загружено', '{ready} ready / {loaded} loaded'],
  'pause.triangles': ['Треугольники', 'Triangles'],
  'pause.distance': ['Дальность', 'Distance'],
  'pause.distanceValue': ['{count} чанков', '{count} chunks'],
  'pause.timeValue': ['{clock} · день {day}м / ночь {night}м', '{clock} · day {day}m / night {night}m'],
  'pause.server': ['LAN-сервер', 'LAN Server'],
  'pause.client': ['LAN-клиент', 'LAN Client'],
  'pause.local': ['Локальная игра', 'Local Game'],
  'camera.first': ['Вид от первого лица', 'First Person'],
  'camera.third': ['Вид от третьего лица', 'Third Person Back'],
  'camera.front': ['Вид спереди', 'Third Person Front'],

  'toast.toolBroken': ['Инструмент сломан', 'Tool broke'],
  'toast.petSit': ['Питомец сидит', 'Your pet is sitting'],
  'toast.petFollow': ['Питомец идёт за вами', 'Your pet follows you'],
  'toast.shearsBroken': ['Ножницы сломаны', 'Shears broke'],
  'toast.sheared': ['Шерсть сострижена', 'Wool sheared'],
  'toast.day': ['день', 'day'],
  'toast.night': ['ночь', 'night'],
  'toast.map': ['Карта: X {x} · Z {z}', 'Map: X {x} · Z {z}'],
  'toast.saddled': ['{name} оседлан', 'Saddled: {name}'],
  'toast.horseArmor': ['Конская броня надета на {name}', 'Horse armor equipped on {name}'],
  'toast.summoned': ['{name} призван', 'Summoned: {name}'],
  'toast.minecartRail': ['Вагонетка ставится только на рельсы', 'Minecarts can only be placed on rails'],
  'toast.boatWater': ['Лодка ставится только на воду', 'Boats can only be placed on water'],
  'toast.entityHere': ['Здесь уже стоит сущность', 'An entity is already here'],
  'toast.vehiclePlaced': ['{name} поставлена · ПКМ — сесть', '{name} placed · RMB to ride'],
  'toast.youStandHere': ['Здесь стоите вы', 'You are standing here'],
  'toast.sleepNight': ['Спать можно только ночью', 'You can only sleep at night'],
  'toast.slept': ['Вы проспали ночь. Точка возрождения — у кровати.', 'You slept through the night. Your respawn point is at the bed.'],
  'toast.portalLit': ['Портал в Ад зажжён', 'Nether portal lit'],
  'toast.mounted': ['Вы оседлали {name} · Shift — слезть', 'You mounted {name} · Shift to dismount'],
  'toast.needArrows': ['Нужны стрелы', 'You need arrows'],
  'toast.defeated': ['{name} побеждён', '{name} defeated'],
  'toast.golemAngry': ['Железный голем разъярён!', 'The iron golem is enraged!'],
  'toast.hoeBroken': ['Мотыга сломана', 'Hoe broke'],
  'toast.notHungry': ['Вы не голодны', 'You are not hungry'],
  'toast.flightOn': ['Полёт включён', 'Flight enabled'],
  'toast.flightOff': ['Полёт выключен', 'Flight disabled'],
  'toast.animalFed': ['Животное накормлено', 'Animal fed'],
  'feed.grown': ['Малыш подрос', 'The baby grew up'],
  'feed.tamed': ['Животное приручено', 'Animal tamed'],
  'feed.tame-failed': ['Животное пока не доверяет', 'The animal does not trust you yet'],
  'feed.fed': ['Животное накормлено', 'Animal fed'],
  'feed.loved': ['Животное готово к размножению', 'The animal is ready to breed'],
  'feed.bred': ['Родился детёныш', 'A baby was born'],
  'boss.awakened': ['{name} пробудился в Крае!', '{name} has awoken in the End!'],
  'boss.defeated': ['{name} побеждён!', '{name} defeated!'],
  'debug.dimension': ['Измерение: {dimension} · существ: {count}', 'Dimension: {dimension} · entities: {count}'],
  'debug.time': ['Time: {clock} · {state} · день {day}м / ночь {night}м', 'Time: {clock} · {state} · day {day}m / night {night}m'],
  'direction.east': ['восток', 'east'],
  'direction.west': ['запад', 'west'],
  'direction.south': ['юг', 'south'],
  'direction.north': ['север', 'north'],
  'dimension.overworld': ['Верхний мир', 'Overworld'],
  'dimension.nether': ['Ад', 'Nether'],
  'dimension.end': ['Край', 'End'],
  'cause.fall': ['падение с высоты', 'fall damage'],
  'cause.hunger': ['голод', 'hunger'],
  'cause.drown': ['утопление', 'drowning'],
  'cause.lava': ['лава', 'lava'],
  'cause.explosion': ['взрыв', 'explosion'],
  'cause.tnt': ['взрыв динамита', 'TNT explosion'],
  'cause.creeper': ['взрыв крипера', 'creeper explosion'],
  'cause.unknown': ['неизвестная причина', 'unknown cause'],
  'cause.player': ['игрок {name}', 'player {name}'],
  'cause.attack': ['атака ({name})', 'attack ({name})'],
  'map.spawn': ['Спавн', 'Spawn'],
  'map.death': ['Смерть', 'Death'],
  'map.player': ['Игрок', 'Player'],
};

const NAME_EN = {
  mob: {
    cow: 'Cow', pig: 'Pig', sheep: 'Sheep', chicken: 'Chicken', rabbit: 'Rabbit',
    horse: 'Horse', camel: 'Camel', wolf: 'Wolf', fox: 'Fox', bee: 'Bee', bird: 'Bird',
    villager: 'Villager', iron_golem: 'Iron Golem', zombie: 'Zombie', skeleton: 'Skeleton',
    spider: 'Spider', creeper: 'Creeper', slime: 'Slime', witch: 'Witch',
    enderman: 'Enderman', blaze: 'Blaze', ghast: 'Ghast', nether_pig: 'Nether Pig',
    ender_dragon: 'Ender Dragon', fish: 'Fish', axolotl: 'Axolotl',
    boat: 'Boat', chest_boat: 'Chest Boat', minecart: 'Minecart',
  },
  biome: {
    ocean: 'Ocean', beach: 'Beach', plains: 'Plains', forest: 'Forest', desert: 'Desert',
    snowy: 'Snowy Plains', mountains: 'Mountains', swamp: 'Swamp', birch: 'Birch Forest',
    taiga: 'Taiga', nether: 'Nether', end: 'End',
  },
  profession: {
    farmer: 'Farmer', librarian: 'Librarian', blacksmith: 'Blacksmith',
    cleric: 'Cleric', butcher: 'Butcher',
  },
  crop: {
    wheat: 'Wheat', carrot: 'Carrot', potato: 'Potato', beetroot: 'Beetroot', millet: 'Millet',
  },
  gamemode: { survival: 'Survival', creative: 'Creative' },
  appearance: {
    light: 'Light', fair: 'Fair', tan: 'Tan', dark: 'Dark',
    blue: 'Blue', green: 'Forest', red: 'Red', purple: 'Purple', sand: 'Sand', charcoal: 'Charcoal',
    short: 'Short', buzz: 'Buzz Cut', long: 'Long', ponytail: 'Ponytail', bald: 'Bald',
    black: 'Black', brown: 'Brown', blond: 'Blond', gray: 'Gray',
  },
};

const BLOCK_EN = {
  air: 'Air', stone: 'Stone', grass_block: 'Grass Block', dirt: 'Dirt',
  cobblestone: 'Cobblestone', oak_planks: 'Oak Planks', oak_log: 'Oak Log',
  oak_leaves: 'Oak Leaves', sand: 'Sand', sandstone: 'Sandstone', gravel: 'Gravel',
  water: 'Water', glass: 'Glass', bedrock: 'Bedrock', coal_ore: 'Coal Ore',
  iron_ore: 'Iron Ore', gold_ore: 'Gold Ore', diamond_ore: 'Diamond Ore',
  snow_block: 'Snow Block', ice: 'Ice', cactus: 'Cactus', crafting_table: 'Crafting Table',
  furnace: 'Furnace', bricks: 'Bricks', clay: 'Clay', obsidian: 'Obsidian',
  deepslate: 'Deepslate', mossy_cobblestone: 'Mossy Cobblestone', stone_bricks: 'Stone Bricks',
  glowstone: 'Glowstone', lava: 'Lava', iron_block: 'Block of Iron', gold_block: 'Block of Gold',
  diamond_block: 'Block of Diamond', birch_log: 'Birch Log', birch_leaves: 'Birch Leaves',
  spruce_log: 'Spruce Log', spruce_leaves: 'Spruce Leaves', red_sand: 'Red Sand',
  terracotta: 'Terracotta', pumpkin: 'Pumpkin', melon: 'Melon', white_wool: 'White Wool',
  red_wool: 'Red Wool', blue_wool: 'Blue Wool', green_wool: 'Green Wool',
  yellow_wool: 'Yellow Wool', black_wool: 'Black Wool', bookshelf: 'Bookshelf',
  snowy_grass_block: 'Snowy Grass Block', netherrack: 'Netherrack', soul_sand: 'Soul Sand',
  nether_bricks: 'Nether Bricks', magma: 'Magma Block', quartz_ore: 'Nether Quartz Ore',
  nether_portal: 'Nether Portal', end_stone: 'End Stone', end_portal_frame: 'End Portal Frame',
  end_portal: 'End Portal', purpur_block: 'Purpur Block', hay_block: 'Hay Bale',
  emerald_ore: 'Emerald Ore', emerald_block: 'Block of Emerald', torch: 'Torch',
  wheat_crop: 'Wheat', carrot_crop: 'Carrots', potato_crop: 'Potatoes', beetroot_crop: 'Beetroots',
  oak_fence: 'Oak Fence', farmland: 'Farmland', wheat_crop_young: 'Wheat (Sprouts)',
  wheat_crop_growing: 'Wheat (Growing)', wheat_crop_ripe: 'Wheat (Ripe)',
  carrot_crop_young: 'Carrots (Sprouts)', carrot_crop_growing: 'Carrots (Growing)',
  carrot_crop_ripe: 'Carrots (Ripe)', potato_crop_young: 'Potatoes (Sprouts)',
  potato_crop_growing: 'Potatoes (Growing)', potato_crop_ripe: 'Potatoes (Ripe)',
  beetroot_crop_young: 'Beetroots (Sprouts)', beetroot_crop_growing: 'Beetroots (Growing)',
  beetroot_crop_ripe: 'Beetroots (Ripe)', millet_crop_young: 'Millet (Sprouts)',
  millet_crop_growing: 'Millet (Growing)', millet_crop_ripe: 'Millet (Ripe)',
  millet_crop: 'Millet', chest: 'Chest', tall_grass: 'Tall Grass', dandelion: 'Dandelion',
  poppy: 'Poppy', dead_bush: 'Dead Bush', tnt: 'TNT', rail_ns: 'Rail (North—South)',
  rail_ew: 'Rail (West—East)', redstone_block: 'Block of Redstone', redstone_ore: 'Redstone Ore',
  bed_foot_0: 'Bed', bed_head_0: 'Bed (Head)', wall_torch_0: 'Wall Torch',
  door_0_0_0: 'Oak Door', door_0_0_1: 'Door (Top)', lever_0_0: 'Lever', lever_0_1: 'Lever (On)',
  button_0_0: 'Stone Button', button_0_1: 'Button (Pressed)', pressure_plate: 'Pressure Plate',
  pressure_plate_on: 'Pressure Plate (Active)', redstone_wire: 'Redstone Dust',
  redstone_wire_powered: 'Redstone Dust (Powered)', repeater_0_0_1: 'Redstone Repeater',
  repeater_0_1_1: 'Repeater (Active)', redstone_lamp: 'Redstone Lamp',
  redstone_lamp_on: 'Redstone Lamp (Lit)', piston_0_0: 'Piston',
  sticky_piston_0_0: 'Sticky Piston', piston_head_0: 'Piston Head',
};

const ITEM_EN = {
  flint_and_steel: 'Flint and Steel',
  cooked_beef: 'Steak',
  slime_ball: 'Slimeball',
  cooked_potato: 'Baked Potato',
  raw_fish: 'Raw Fish',
  cooked_fish: 'Cooked Fish',
  redstone: 'Redstone',
  tnt: 'TNT',
};

const MATERIAL_EN = {
  wood: 'Wooden', stone: 'Stone', iron: 'Iron', diamond: 'Diamond',
  gold: 'Golden', netherite: 'Netherite', leather: 'Leather',
};
const TOOL_EN = {
  pickaxe: 'Pickaxe', axe: 'Axe', shovel: 'Shovel', sword: 'Sword',
  spear: 'Spear', hoe: 'Hoe',
};
const ARMOR_EN = {
  helmet: 'Helmet', chestplate: 'Chestplate', leggings: 'Leggings', boots: 'Boots',
};

const MINOR_WORDS = new Set(['and', 'of', 'the', 'on', 'in', 'to']);

function humanize(key) {
  const words = String(key ?? '').split('_').filter(Boolean);
  if (!words.length) return String(key ?? '');
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (word === 'TNT') return 'TNT';
      if (index > 0 && MINOR_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

let language = null;
let initialized = false;
const listeners = new Set();

function normalizeLanguage(value) {
  return SUPPORTED.includes(value) ? value : null;
}

function detectLanguage() {
  if (typeof localStorage !== 'undefined') {
    try {
      const stored = normalizeLanguage(localStorage.getItem(STORAGE_KEY));
      if (stored) return stored;
    } catch {
      /* Storage may be unavailable; fall through to the browser hint. */
    }
  }
  const candidates = typeof navigator !== 'undefined'
    ? [navigator.language, ...(Array.isArray(navigator.languages) ? navigator.languages : [])]
    : [];
  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue;
    const base = candidate.toLowerCase().split('-')[0];
    if (SUPPORTED.includes(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

export function getLanguage() {
  if (!language) language = detectLanguage();
  return language;
}

export function getSupportedLanguages() {
  return SUPPORTED.map((id) => ({
    id,
    label: id === 'ru' ? 'Русский' : 'English',
  }));
}

/** Replaces `{name}` placeholders. Missing keys return the key itself. */
export function t(key, params = {}) {
  const pair = STRINGS[key];
  if (!pair) return key;
  const index = getLanguage() === 'en' ? 1 : 0;
  return String(pair[index] ?? pair[0]).replace(/\{(\w+)\}/g, (match, name) => (
    params[name] == null ? match : String(params[name])
  ));
}

/** Count of worlds with correct Russian pluralisation and a simple English form. */
export function worldCount(count) {
  const number = Number(count) || 0;
  if (getLanguage() === 'en') return t('world.count', { count: number });
  const mod10 = number % 10;
  const mod100 = number % 100;
  if (mod10 === 1 && mod100 !== 11) return `${number} мир`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${number} мира`;
  return `${number} миров`;
}

/** Translates a registry entry by category and stable key. */
export function localizeName(kind, key, fallback = '') {
  if (getLanguage() !== 'en') return fallback || key || '';
  const id = String(key ?? '');
  const mapped = NAME_EN[kind]?.[id];
  if (mapped) return mapped;

  if (kind === 'block') return BLOCK_EN[id] ?? humanize(id);
  if (kind === 'item') return itemKeyName(id);
  return humanize(id || fallback);
}

function itemKeyName(key) {
  if (key.startsWith('block_')) {
    const blockKey = key.slice('block_'.length);
    return BLOCK_EN[blockKey] ?? humanize(blockKey);
  }
  if (key.startsWith('spawn_egg_')) {
    const mob = key.slice('spawn_egg_'.length);
    return `${NAME_EN.mob[mob] ?? humanize(mob)} Spawn Egg`;
  }
  const tool = key.match(/^(wood|stone|iron|diamond|gold|netherite)_(pickaxe|axe|shovel|sword|spear|hoe)$/);
  if (tool) return `${MATERIAL_EN[tool[1]] ?? humanize(tool[1])} ${TOOL_EN[tool[2]] ?? humanize(tool[2])}`;
  const armor = key.match(/^(leather|iron|diamond|gold|netherite)_(helmet|chestplate|leggings|boots)$/);
  if (armor) return `${MATERIAL_EN[armor[1]] ?? humanize(armor[1])} ${ARMOR_EN[armor[2]] ?? humanize(armor[2])}`;
  if (ITEM_EN[key]) return ITEM_EN[key];
  return humanize(key);
}

/** Display name for an item registry object (accepts null safely). */
export function itemName(item) {
  if (!item) return '';
  return localizeName('item', item.key, item.name);
}

/** Display name for a block registry object. */
export function blockName(block) {
  if (!block) return '';
  return localizeName('block', block.key, block.name);
}

/** Display name for a living entity/vehicle, preferring its stable type key. */
export function entityName(entity) {
  if (!entity) return '';
  return localizeName('mob', entity.type ?? entity.key, entity.name);
}

export function biomeName(infoOrCategory, fallback = '') {
  const category = typeof infoOrCategory === 'string'
    ? infoOrCategory
    : (infoOrCategory?.category ?? '');
  return localizeName('biome', category, fallback || infoOrCategory?.name || category);
}

export function professionName(profession) {
  if (!profession) return '';
  return localizeName('profession', profession.key, profession.name);
}

export function cropName(crop) {
  if (!crop) return '';
  return localizeName('crop', crop.key, crop.name);
}

export function gameModeName(mode, fallback = '') {
  return localizeName('gamemode', mode, fallback);
}

export function appearanceName(option) {
  if (!option) return '';
  return localizeName('appearance', option.id ?? option.key, option.name);
}

export function directionName(direction) {
  return t(`direction.${direction}`);
}

export function causeName(cause) {
  if (!cause) return t('cause.unknown');
  const text = String(cause);
  const exact = {
    'падение с высоты': 'cause.fall',
    'голод': 'cause.hunger',
    'утопление': 'cause.drown',
    'лава': 'cause.lava',
    'взрыв': 'cause.explosion',
    'взрыв динамита': 'cause.tnt',
    'взрыв крипера': 'cause.creeper',
    'неизвестная причина': 'cause.unknown',
  }[text];
  if (exact) return t(exact);
  const player = text.match(/^игрок (.+)$/);
  if (player) return t('cause.player', { name: player[1] });
  const attack = text.match(/^атака \((.+)\)$/);
  if (attack) return t('cause.attack', { name: attack[1] });
  return text;
}

/** Rewrites nodes carrying data-i18n attributes. Russian originals stay in the HTML. */
export function applyStaticTranslations(root = null) {
  const scope = root ?? (typeof document !== 'undefined' ? document : null);
  if (!scope) return;
  for (const node of scope.querySelectorAll('[data-i18n]')) {
    const key = node.dataset.i18n;
    node.textContent = t(key);
  }
  for (const node of scope.querySelectorAll('[data-i18n-title]')) {
    node.title = t(node.dataset.i18nTitle);
  }
  for (const node of scope.querySelectorAll('[data-i18n-placeholder]')) {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  }
  for (const node of scope.querySelectorAll('[data-i18n-aria-label]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
  }
}

export function onLanguageChange(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLanguage(next) {
  const value = normalizeLanguage(next);
  if (!value || value === getLanguage()) {
    if (value && typeof document !== 'undefined') {
      document.documentElement.lang = value;
      applyStaticTranslations();
    }
    return getLanguage();
  }
  language = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* The choice still applies for this session. */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = value;
    applyStaticTranslations();
  }
  for (const listener of [...listeners]) {
    try {
      listener(value);
    } catch (error) {
      console.error('Language listener failed', error);
    }
  }
  return value;
}

/** Called once from main.js before the game is built. */
export function initI18n() {
  if (initialized) return getLanguage();
  initialized = true;
  language = detectLanguage();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
    applyStaticTranslations();
  }
  return language;
}
