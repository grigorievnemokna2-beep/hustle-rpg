// ============================================
// HUSTLE RPG v3 — DATA & CONSTANTS
// Настоящая игра. Твои квесты. Твои правила.
// ============================================

// ---- QUEST CATEGORIES ----
const CATEGORIES = [
    { id: 'health',   name: 'Здоровье',   icon: '💪', color: '#ef4444' },
    { id: 'money',    name: 'Деньги',     icon: '💰', color: '#10b981' },
    { id: 'growth',   name: 'Развитие',   icon: '🧠', color: '#3b82f6' },
    { id: 'social',   name: 'Социальное', icon: '👥', color: '#f59e0b' },
    { id: 'creative', name: 'Творчество', icon: '🎨', color: '#ec4899' },
    { id: 'career',   name: 'Карьера',    icon: '💼', color: '#8b5cf6' },
];

// ---- DIFFICULTY CONFIG ----
const DIFFICULTY = {
    easy:   { label: 'Easy',   color: '#22c55e', xpMin: 15,  xpMax: 25,  xpDefault: 20  },
    medium: { label: 'Medium', color: '#f59e0b', xpMin: 30,  xpMax: 50,  xpDefault: 40  },
    hard:   { label: 'Hard',   color: '#ef4444', xpMin: 60,  xpMax: 100, xpDefault: 75  },
    boss:   { label: 'BOSS',   color: '#8b5cf6', xpMin: 150, xpMax: 300, xpDefault: 200 },
};

// ---- QUEST TEMPLATES ----
const QUEST_TEMPLATES = [
    // Money
    { name: 'Написать 5 сообщений клиентам', icon: '📩', xp: 40, category: 'money', difficulty: 'medium' },
    { name: 'Завершить проект для клиента', icon: '✅', xp: 80, category: 'money', difficulty: 'hard' },
    { name: 'Опубликовать кейс', icon: '📸', xp: 35, category: 'money', difficulty: 'medium' },
    { name: 'Найти 10 бизнесов без сайта', icon: '🔍', xp: 50, category: 'money', difficulty: 'medium' },
    { name: 'Отправить предложение клиенту', icon: '📧', xp: 30, category: 'money', difficulty: 'medium' },
    { name: 'Получить оплату за работу', icon: '💵', xp: 100, category: 'money', difficulty: 'hard' },
    { name: 'Поднять цены на 20%', icon: '📈', xp: 60, category: 'money', difficulty: 'hard' },
    // Health
    { name: 'Тренировка 30 минут', icon: '🏋️', xp: 30, category: 'health', difficulty: 'medium' },
    { name: 'Пробежать 5 км', icon: '🏃', xp: 70, category: 'health', difficulty: 'hard' },
    { name: 'День без сладкого', icon: '🍬', xp: 20, category: 'health', difficulty: 'easy' },
    { name: 'Выпить 8 стаканов воды', icon: '💧', xp: 15, category: 'health', difficulty: 'easy' },
    { name: 'Растяжка 15 минут', icon: '🧘', xp: 15, category: 'health', difficulty: 'easy' },
    { name: 'Лечь спать до 23:00', icon: '🌙', xp: 25, category: 'health', difficulty: 'medium' },
    // Growth
    { name: '1 час обучения', icon: '📚', xp: 35, category: 'growth', difficulty: 'medium' },
    { name: 'Прочитать 30 страниц', icon: '📖', xp: 25, category: 'growth', difficulty: 'easy' },
    { name: 'Пройти урок курса', icon: '🎓', xp: 30, category: 'growth', difficulty: 'medium' },
    { name: '3 часа deep work', icon: '🧠', xp: 75, category: 'growth', difficulty: 'hard' },
    { name: 'Записать 3 благодарности', icon: '🙏', xp: 15, category: 'growth', difficulty: 'easy' },
    { name: '5 минут медитация', icon: '🧘', xp: 15, category: 'growth', difficulty: 'easy' },
    // Social
    { name: 'Написать 3 новым контактам', icon: '💬', xp: 30, category: 'social', difficulty: 'medium' },
    { name: 'Встретиться с другом', icon: '🤝', xp: 25, category: 'social', difficulty: 'easy' },
    { name: 'Помочь кому-то', icon: '❤️', xp: 20, category: 'social', difficulty: 'easy' },
    // Creative
    { name: 'Создать пост/контент', icon: '✏️', xp: 30, category: 'creative', difficulty: 'medium' },
    { name: 'Улучшить портфолио', icon: '🎨', xp: 60, category: 'creative', difficulty: 'hard' },
    { name: 'Сделать дизайн', icon: '🖌️', xp: 40, category: 'creative', difficulty: 'medium' },
    // Career
    { name: '1 час кодинга', icon: '💻', xp: 35, category: 'career', difficulty: 'medium' },
    { name: 'Настроить автоматизацию', icon: '🤖', xp: 50, category: 'career', difficulty: 'medium' },
    { name: 'Завершить мини-проект', icon: '🏆', xp: 80, category: 'career', difficulty: 'hard' },
    { name: 'Убраться на рабочем месте', icon: '🧹', xp: 10, category: 'career', difficulty: 'easy' },
];

// ---- DAILY QUEST POOL (auto-generated each day) ----
const DAILY_QUEST_POOL = {
    easy: QUEST_TEMPLATES.filter(q => q.difficulty === 'easy'),
    medium: QUEST_TEMPLATES.filter(q => q.difficulty === 'medium'),
    hard: QUEST_TEMPLATES.filter(q => q.difficulty === 'hard'),
};

// ---- ENERGY LEVELS ----
const ENERGY_LEVELS = [
    { value: 1, label: 'Убит',   icon: '💀', color: '#ef4444' },
    { value: 2, label: 'Устал',  icon: '😴', color: '#f97316' },
    { value: 3, label: 'Норм',   icon: '😐', color: '#eab308' },
    { value: 4, label: 'Бодрый', icon: '💪', color: '#22c55e' },
    { value: 5, label: 'ОГОНЬ',  icon: '⚡', color: '#8b5cf6' },
];

// ---- CHARACTER CLASSES ----
const CHARACTER_CLASSES = [
    { id: 'hustler',       name: 'Digital Hustler',   icon: '💻', minLevel: 1,  desc: 'Начинающий цифровой воин' },
    { id: 'builder',       name: 'Web Builder',       icon: '🏗️', minLevel: 5,  desc: 'Строитель цифровых продуктов' },
    { id: 'marketer',      name: 'Growth Hacker',     icon: '📈', minLevel: 10, desc: 'Мастер роста и продвижения' },
    { id: 'automator',     name: 'Automator',         icon: '🤖', minLevel: 15, desc: 'Повелитель автоматизации' },
    { id: 'entrepreneur',  name: 'Entrepreneur',      icon: '🚀', minLevel: 20, desc: 'Предприниматель нового поколения' },
    { id: 'mogul',         name: 'Digital Mogul',     icon: '👑', minLevel: 30, desc: 'Цифровой магнат' },
];

// ---- LOOT TABLE ----
const LOOT_TABLE = [
    { rarity: 'common', chance: 0.60, items: [
        { name: '+5 XP Бонус', icon: '✨', effect: 'xp', value: 5 },
        { name: '+10 XP Бонус', icon: '✨', effect: 'xp', value: 10 },
        { name: 'Мотивация', icon: '🔥', effect: 'motivation', value: 'Ты на правильном пути! Не останавливайся.' },
    ]},
    { rarity: 'uncommon', chance: 0.25, items: [
        { name: '+25 XP Бонус', icon: '💎', effect: 'xp', value: 25 },
        { name: 'Двойной XP (1 час)', icon: '⚡⚡', effect: 'doubleXP', value: 60 },
        { name: 'Streak Shield +1', icon: '🛡️', effect: 'streakFreeze', value: 1 },
    ]},
    { rarity: 'rare', chance: 0.12, items: [
        { name: '+50 XP Бонус', icon: '👑', effect: 'xp', value: 50 },
        { name: 'Мега-мотивация', icon: '🚀', effect: 'motivation', value: 'Ты будущий миллионер. Каждое действие — инвестиция в себя.' },
        { name: 'Streak Shield +2', icon: '🛡️🛡️', effect: 'streakFreeze', value: 2 },
    ]},
    { rarity: 'legendary', chance: 0.03, items: [
        { name: '+100 XP ДЖЕКПОТ', icon: '🌟', effect: 'xp', value: 100 },
        { name: 'ЛЕГЕНДАРНАЯ МОТИВАЦИЯ', icon: '👑', effect: 'motivation', value: 'Ты — один из немногих, кто реально делает, а не мечтает. Это твой мир.' },
    ]},
];

// ---- ACHIEVEMENTS ----
const ACHIEVEMENTS = [
    { id: 'a1',  name: 'Первый квест',     icon: '⚔️',  desc: 'Выполнить первый квест',                check: s => (s.completedQuests || []).length >= 1 },
    { id: 'a2',  name: 'Квестоман',         icon: '🗡️',  desc: 'Выполнить 10 квестов',                   check: s => (s.completedQuests || []).length >= 10 },
    { id: 'a3',  name: 'Легенда квестов',   icon: '🏆',  desc: 'Выполнить 50 квестов',                   check: s => (s.completedQuests || []).length >= 50 },
    { id: 'a4',  name: 'Первая кровь',      icon: '💰',  desc: 'Заработать первые 10 BYN',               check: s => s.totalEarned >= 10 },
    { id: 'a5',  name: 'Полтинник',         icon: '💵',  desc: 'Заработать 50 BYN',                      check: s => s.totalEarned >= 50 },
    { id: 'a6',  name: 'Сотка',             icon: '🔥',  desc: 'Заработать 100 BYN',                     check: s => s.totalEarned >= 100 },
    { id: 'a7',  name: 'Полтыщи',           icon: '💎',  desc: 'Заработать 500 BYN',                     check: s => s.totalEarned >= 500 },
    { id: 'a8',  name: 'БОСС',              icon: '👑',  desc: 'Заработать 1000 BYN',                    check: s => s.totalEarned >= 1000 },
    { id: 'a9',  name: 'Неделька',           icon: '🔥',  desc: '7 дней подряд активности',               check: s => s.streak >= 7 },
    { id: 'a10', name: 'Месяц огня',        icon: '🔥🔥', desc: '30 дней подряд',                        check: s => s.streak >= 30 },
    { id: 'a11', name: 'Марафонец',          icon: '🏃',  desc: '100 дней подряд',                        check: s => s.streak >= 100 },
    { id: 'a12', name: 'Ритуальщик',        icon: '⚡',  desc: 'Создать 5 ритуалов',                     check: s => (s.habits || []).length >= 5 },
    { id: 'a13', name: 'Дневник',            icon: '📝',  desc: 'Написать 10 записей в журнале',          check: s => (s.journal || []).length >= 10 },
    { id: 'a14', name: 'Рефлексия',          icon: '📖',  desc: '30 записей в журнале',                   check: s => (s.journal || []).length >= 30 },
    { id: 'a15', name: 'Цель!',              icon: '🎯',  desc: 'Завершить первую цель',                  check: s => (s.goals || []).some(g => g.completedAt) },
    { id: 'a16', name: 'Визионер',           icon: '🔭',  desc: 'Создать 5 целей',                        check: s => (s.goals || []).length >= 5 },
    { id: 'a17', name: 'Уровень 10',         icon: '⭐',  desc: 'Достичь 10-го уровня',                   check: s => s.level >= 10 },
    { id: 'a18', name: 'Уровень 25',         icon: '👑',  desc: 'Достичь 25-го уровня',                   check: s => s.level >= 25 },
    { id: 'a19', name: 'Чистый',             icon: '🛡️', desc: '30 дней без анти-привычки',               check: s => (s.antiHabits || []).some(a => daysBetween(a.lastReset, today()) >= 30) },
    { id: 'a20', name: 'Сокровище',          icon: '🌟',  desc: 'Получить легендарный лут',                check: s => s.legendaryLoot },
    { id: 'a21', name: 'Ранняя пташка',      icon: '🌅',  desc: '7 утренних ритуалов подряд',             check: s => (s.morningStreak || 0) >= 7 },
    { id: 'a22', name: 'Босс-убийца',        icon: '💀',  desc: 'Выполнить BOSS-квест',                   check: s => (s.completedQuests || []).some(q => q.difficulty === 'boss') },
    { id: 'a23', name: 'Целеустремлённый',   icon: '🎯',  desc: 'Завершить 3 цели',                       check: s => (s.goals || []).filter(g => g.completedAt).length >= 3 },
    { id: 'a24', name: 'Сотня квестов',      icon: '⚔️',  desc: 'Выполнить 100 квестов',                  check: s => (s.completedQuests || []).length >= 100 },
];

// ---- JOURNAL PROMPTS ----
const JOURNAL_PROMPTS = [
    'Что было моей главной победой сегодня?',
    'Какой урок я вынес из сегодняшнего дня?',
    'За что я сегодня благодарен?',
    'Какой один шаг приблизит меня к цели завтра?',
    'Что заставило меня улыбнуться сегодня?',
    'Как я сегодня вложил в себя?',
    'Что я узнал нового?',
    'Что отвлекало меня больше всего?',
    'Если бы я писал книгу своей жизни, как бы я описал сегодняшний день?',
    'Какие 3 вещи я сделаю завтра обязательно?',
    'Как я могу заработать больше на следующей неделе?',
    'Что меня вдохновляет прямо сейчас?',
    'Какой следующий скилл я хочу прокачать?',
    'Чего я избегаю? Почему?',
    'Что бы сказал мне я из будущего?',
];

// ---- MORNING GREETINGS ----
const MORNING_GREETINGS = [
    'Новый день — новые возможности!',
    'Доброе утро, воин! Время действовать!',
    'Каждый день — это шанс стать лучше.',
    'Встал? Значит, уже победил половину.',
    'Сегодня ты станешь сильнее, чем вчера.',
    'Мир принадлежит тем, кто встаёт рано.',
    'Давай сделаем этот день легендарным!',
    'Маленькие шаги → большие результаты.',
];

// ---- INCOME CATEGORIES ----
const INCOME_CATS = {
    landing: 'Сайт / Лендинг',
    ads: 'Настройка рекламы',
    'ads-monthly': 'Ведение рекламы',
    bot: 'Telegram-бот',
    automation: 'Автоматизация',
    consult: 'Консультация',
    other: 'Другое',
};

// ---- XP SYSTEM ----
const BASE_XP = 100;
const XP_GROWTH = 1.4;

function xpForLevel(lvl) {
    return Math.floor(BASE_XP * Math.pow(XP_GROWTH, lvl - 1));
}

function getSkillLevel(xp) {
    let lvl = 1, acc = 0;
    while (acc + xpForLevel(lvl) <= xp) { acc += xpForLevel(lvl); lvl++; }
    return lvl;
}

// ---- HABIT STRENGTH ----
function calcHabitStrength(completions, totalDays) {
    if (totalDays === 0) return 0;
    let strength = 0;
    for (let i = 0; i < totalDays; i++) {
        if (completions[i]) {
            strength = Math.min(100, strength + (15 - strength * 0.1));
        } else {
            strength = Math.max(0, strength * 0.95);
        }
    }
    return Math.round(strength);
}

// ---- CHARACTER CLASS ----
function getCharacterClass(level) {
    let cls = CHARACTER_CLASSES[0];
    for (const c of CHARACTER_CLASSES) {
        if (level >= c.minLevel) cls = c;
    }
    return cls;
}

// ---- HELPERS ----
function today() { return new Date().toISOString().split('T')[0]; }
function daysBetween(a, b) { return Math.floor((new Date(b) - new Date(a)) / 86400000); }

function formatDate(iso) {
    const d = new Date(iso);
    const months = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
}

function seededRandom(seed) {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}
