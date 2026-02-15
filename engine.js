// ============================================
// HUSTLE RPG v3 — GAME ENGINE
// ============================================

const DEFAULT_STATE = {
    level: 1, xp: 0,
    totalEarned: 0, projects: 0,
    streak: 0, bestStreak: 0, lastActiveDate: null,
    streakFreezes: 3,
    // Quests
    quests: [],              // user-created active quests
    completedQuests: [],     // completed quest objects (for achievements)
    dailyQuests: {},         // { "2026-02-15": { quests: [...], completed: [] } }
    // Goals
    goals: [],
    // Habits (rituals)
    habits: [],
    habitLog: {},
    antiHabits: [],
    // Journal
    journal: [],
    // Income
    incomeLog: [],
    // Events feed
    eventLog: [],            // { text, icon, date, time }
    // Energy
    energyLog: {},
    // Morning
    morningStartupDone: {},
    morningStreak: 0,
    dailyPledge: {},
    // Loot
    lootHistory: [],
    legendaryLoot: false,
    doubleXPUntil: null,
    // Achievements
    unlockedAchievements: [],
    // Activity
    activityLog: {},
    // AI Coach
    chatHistory: [],
    aiApiKey: '',
    aiModel: 'claude-sonnet-4-5-20250929',
};

let state;

function loadState() {
    try {
        const saved = localStorage.getItem('hustleRPGv2');
        if (saved) {
            const p = JSON.parse(saved);
            state = deepMerge(structuredClone(DEFAULT_STATE), p);
        } else {
            state = structuredClone(DEFAULT_STATE);
        }
    } catch (e) {
        state = structuredClone(DEFAULT_STATE);
    }
    // Ensure arrays
    if (!Array.isArray(state.habits)) state.habits = [];
    if (!Array.isArray(state.quests)) state.quests = [];
    if (!Array.isArray(state.completedQuests)) state.completedQuests = [];
    if (!Array.isArray(state.goals)) state.goals = [];
    if (!Array.isArray(state.journal)) state.journal = [];
    if (!Array.isArray(state.incomeLog)) state.incomeLog = [];
    if (!Array.isArray(state.eventLog)) state.eventLog = [];
    if (!Array.isArray(state.antiHabits)) state.antiHabits = [];
    if (!Array.isArray(state.lootHistory)) state.lootHistory = [];
    if (!Array.isArray(state.unlockedAchievements)) state.unlockedAchievements = [];
    if (!Array.isArray(state.chatHistory)) state.chatHistory = [];
    if (typeof state.aiApiKey !== 'string') state.aiApiKey = '';
    if (typeof state.aiModel !== 'string') state.aiModel = 'claude-sonnet-4-5-20250929';
    if (!state.habitLog) state.habitLog = {};
    if (!state.energyLog) state.energyLog = {};
    if (!state.morningStartupDone) state.morningStartupDone = {};
    if (!state.dailyPledge) state.dailyPledge = {};
    if (!state.dailyQuests) state.dailyQuests = {};
    if (!state.activityLog) state.activityLog = {};
    if (typeof state.streakFreezes !== 'number') state.streakFreezes = 3;
}

function saveState() {
    localStorage.setItem('hustleRPGv2', JSON.stringify(state));
}

function deepMerge(target, source) {
    for (const key of Object.keys(source)) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && typeof target[key] === 'object' && !Array.isArray(target[key])) {
            target[key] = deepMerge(target[key], source[key]);
        } else {
            target[key] = source[key];
        }
    }
    return target;
}

// ---- XP & LEVEL ----
function addXP(amount) {
    if (state.doubleXPUntil && Date.now() < state.doubleXPUntil) amount *= 2;
    state.xp += amount;
    let needed = xpForLevel(state.level);
    let leveledUp = false;
    while (state.xp >= needed) {
        state.xp -= needed;
        state.level++;
        needed = xpForLevel(state.level);
        leveledUp = true;
    }
    if (leveledUp) showLevelUp(state.level);
    bumpActivity();
    saveState();
}

// ---- STREAK ----
function updateStreak() {
    const t = today();
    if (state.lastActiveDate === t) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (state.lastActiveDate === yesterday) {
        state.streak++;
    } else if (state.lastActiveDate !== t) {
        const daysMissed = state.lastActiveDate ? daysBetween(state.lastActiveDate, t) : 999;
        if (daysMissed <= 3 && state.streakFreezes > 0) {
            state.streakFreezes--;
            state.streak++;
            showNotif('🛡️', `Streak Shield использован! Осталось: ${state.streakFreezes}`);
        } else {
            state.streak = 1;
        }
    }
    state.lastActiveDate = t;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    saveState();
}

// ---- ACTIVITY ----
function bumpActivity() {
    const t = today();
    state.activityLog[t] = (state.activityLog[t] || 0) + 1;
}

// ---- EVENT LOG ----
function addEvent(icon, text) {
    state.eventLog.unshift({ icon, text, date: today(), time: new Date().toISOString() });
    if (state.eventLog.length > 50) state.eventLog = state.eventLog.slice(0, 50);
    saveState();
}

// ======== QUESTS ========

function createQuest(data) {
    const quest = {
        id: 'q_' + Date.now(),
        name: data.name,
        desc: data.desc || '',
        icon: data.icon || '⚔️',
        xp: data.xp || DIFFICULTY[data.difficulty || 'medium'].xpDefault,
        category: data.category || 'career',
        difficulty: data.difficulty || 'medium',
        steps: (data.steps || []).map(s => typeof s === 'string' ? { text: s, done: false } : s),
        deadline: data.deadline || null,
        goalId: data.goalId || null,
        createdAt: today(),
        completedAt: null,
        isDaily: false,
        archived: false,
    };
    state.quests.push(quest);
    addEvent('⚔️', `Новый квест: ${quest.name}`);
    saveState();
    return quest;
}

function completeQuest(questId) {
    const quest = state.quests.find(q => q.id === questId);
    if (!quest || quest.completedAt) return;

    quest.completedAt = today();
    state.completedQuests.push({ id: quest.id, name: quest.name, difficulty: quest.difficulty, date: today() });
    state.quests = state.quests.filter(q => q.id !== questId);

    addXP(quest.xp);
    addEvent('✅', `Квест выполнен: ${quest.name} (+${quest.xp} XP)`);
    showNotif('⚔️', `${quest.name} — выполнено! +${quest.xp} XP`);
    tryLootDrop();

    // Update goal progress
    if (quest.goalId) {
        const goal = state.goals.find(g => g.id === quest.goalId);
        if (goal) checkGoalCompletion(goal.id);
    }

    bumpActivity();
    saveState();
    fireConfetti();
}

function deleteQuest(questId) {
    state.quests = state.quests.filter(q => q.id !== questId);
    saveState();
}

function updateQuestStep(questId, stepIndex, done) {
    const quest = state.quests.find(q => q.id === questId);
    if (!quest || !quest.steps[stepIndex]) return;
    quest.steps[stepIndex].done = done;
    saveState();
}

// ---- DAILY QUESTS ----
function generateDailyQuests() {
    const t = today();
    if (state.dailyQuests[t]) return state.dailyQuests[t];

    const dateNum = parseInt(t.replace(/-/g, ''));
    const pick = (arr, seed) => arr[Math.floor(seededRandom(seed) * arr.length)];

    const quests = [
        { ...pick(DAILY_QUEST_POOL.easy, dateNum * 7 + 1), slot: 0, isDaily: true },
        { ...pick(DAILY_QUEST_POOL.medium, dateNum * 13 + 3), slot: 1, isDaily: true },
        { ...pick(DAILY_QUEST_POOL.hard, dateNum * 19 + 7), slot: 2, isDaily: true },
    ];

    state.dailyQuests[t] = { quests, completed: [] };
    saveState();
    return state.dailyQuests[t];
}

function completeDailyQuest(slot) {
    const t = today();
    const dq = state.dailyQuests[t];
    if (!dq || dq.completed.includes(slot)) return;

    dq.completed.push(slot);
    const quest = dq.quests[slot];
    addXP(quest.xp);
    state.completedQuests.push({ id: 'dq_' + Date.now(), name: quest.name, difficulty: quest.difficulty, date: today() });
    addEvent('🎯', `Дейли: ${quest.name} (+${quest.xp} XP)`);
    showNotif('🎯', `Дейли: ${quest.name}! +${quest.xp} XP`);
    tryLootDrop();
    bumpActivity();
    saveState();
    fireConfetti();
}

// ======== GOALS ========

function createGoal(data) {
    const goal = {
        id: 'g_' + Date.now(),
        name: data.name,
        icon: data.icon || '🎯',
        desc: data.desc || '',
        createdAt: today(),
        completedAt: null,
    };
    state.goals.push(goal);
    addEvent('🎯', `Новая цель: ${goal.name}`);
    saveState();
    return goal;
}

function deleteGoal(goalId) {
    state.goals = state.goals.filter(g => g.id !== goalId);
    // Unlink quests from this goal
    state.quests.forEach(q => { if (q.goalId === goalId) q.goalId = null; });
    saveState();
}

function completeGoal(goalId) {
    const goal = state.goals.find(g => g.id === goalId);
    if (!goal || goal.completedAt) return;
    goal.completedAt = today();
    addXP(100);
    addEvent('🏆', `Цель достигнута: ${goal.name}! +100 XP`);
    showNotif('🎯', `ЦЕЛЬ ДОСТИГНУТА: ${goal.name}! +100 XP`);
    bumpActivity();
    saveState();
    fireConfetti();
}

function checkGoalCompletion(goalId) {
    const linkedQuests = state.quests.filter(q => q.goalId === goalId);
    const completedLinked = state.completedQuests.filter(q => {
        // Check by goalId if available in completed quests
        return false; // We don't track goalId in completedQuests, so manual completion only
    });
}

function getGoalProgress(goalId) {
    const allLinked = [...state.quests.filter(q => q.goalId === goalId)];
    const completedCount = state.completedQuests.filter(q => q.goalId === goalId).length;
    const total = allLinked.length + completedCount;
    if (total === 0) return 0;
    return Math.round((completedCount / total) * 100);
}

// ======== HABITS (RITUALS) ========

function addHabit(habit) {
    state.habits.push({
        id: 'h_' + Date.now(),
        name: habit.name,
        icon: habit.icon || '⚡',
        timeOfDay: habit.timeOfDay || 'morning', // morning, afternoon, evening
        type: habit.type || 'boolean',
        target: habit.target || 1,
        frequency: habit.frequency || 'daily',
        createdAt: today(),
    });
    addEvent('⚡', `Новый ритуал: ${habit.name}`);
    saveState();
}

function deleteHabit(id) {
    state.habits = state.habits.filter(h => h.id !== id);
    saveState();
}

function logHabit(habitId, date, value) {
    if (!state.habitLog[date]) state.habitLog[date] = {};
    const prev = state.habitLog[date][habitId];
    state.habitLog[date][habitId] = value;

    const habit = state.habits.find(h => h.id === habitId);
    if (habit && value === 'yes' && prev !== 'yes') {
        addXP(15);
        addEvent('✅', `Ритуал: ${habit.name} (+15 XP)`);
        showNotif('⚡', `${habit.name} — выполнено! +15 XP`);
        tryLootDrop();
    } else if (habit && typeof value === 'number' && value >= habit.target && (typeof prev !== 'number' || prev < habit.target)) {
        addXP(20);
        addEvent('✅', `Ритуал: ${habit.name} — цель! (+20 XP)`);
        showNotif('⚡', `${habit.name} — цель достигнута! +20 XP`);
        tryLootDrop();
    }

    bumpActivity();
    saveState();
}

function getHabitStatus(habitId, date) {
    return state.habitLog[date]?.[habitId] ?? null;
}

function getHabitStrength(habitId) {
    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) return 0;
    const start = habit.createdAt;
    const t = today();
    const days = Math.max(1, daysBetween(start, t) + 1);
    const completions = [];
    for (let i = 0; i < days; i++) {
        const d = new Date(new Date(start).getTime() + i * 86400000).toISOString().split('T')[0];
        const v = state.habitLog[d]?.[habitId];
        completions.push(v === 'yes' || (typeof v === 'number' && v >= (habit.target || 1)));
    }
    return calcHabitStrength(completions, days);
}

function getTodayHabitCompletion() {
    const t = today();
    const activeHabits = state.habits.filter(h => isHabitScheduledToday(h));
    if (activeHabits.length === 0) return 0;
    let done = 0;
    activeHabits.forEach(h => {
        const v = state.habitLog[t]?.[h.id];
        if (v === 'yes' || (typeof v === 'number' && v >= h.target)) done++;
    });
    return Math.round((done / activeHabits.length) * 100);
}

function isHabitScheduledToday(habit) {
    const dow = new Date().getDay();
    if (habit.frequency === 'daily') return true;
    if (habit.frequency === 'weekdays') return dow >= 1 && dow <= 5;
    if (habit.frequency === 'weekends') return dow === 0 || dow === 6;
    if (habit.frequency === '3pw') return [1, 3, 5].includes(dow);
    return true;
}

// ---- ANTI-HABITS ----
function addAntiHabit(name, icon) {
    state.antiHabits.push({
        id: 'ah_' + Date.now(), name, icon: icon || '🚫',
        startDate: today(), lastReset: today(),
    });
    addEvent('🚫', `Анти-привычка: ${name}`);
    saveState();
}

function resetAntiHabit(id) {
    const ah = state.antiHabits.find(a => a.id === id);
    if (ah) { ah.lastReset = today(); saveState(); }
}

function deleteAntiHabit(id) {
    state.antiHabits = state.antiHabits.filter(a => a.id !== id);
    saveState();
}

function getAntiHabitDays(ah) { return daysBetween(ah.lastReset, today()); }

// ---- ENERGY ----
function logEnergy(level) {
    state.energyLog[today()] = level;
    addXP(5);
    bumpActivity();
    saveState();
}

// ---- FINANCE ----
function addIncome(amount, desc, category) {
    state.incomeLog.push({ id: 'inc_' + Date.now(), amount, desc, category, date: today() });
    state.totalEarned += amount;
    state.projects++;
    const xpGain = Math.floor(amount * 3);
    addXP(xpGain);
    addEvent('💰', `+${amount} BYN: ${desc} (+${xpGain} XP)`);
    showNotif('💰', `+${amount} BYN! +${xpGain} XP`);
    tryLootDrop();
    bumpActivity();
    saveState();
}

function deleteIncome(id) {
    const entry = state.incomeLog.find(e => e.id === id);
    if (entry) {
        state.totalEarned -= entry.amount;
        state.projects = Math.max(0, state.projects - 1);
        state.incomeLog = state.incomeLog.filter(e => e.id !== id);
        saveState();
    }
}

// ---- JOURNAL ----
function addJournalEntry(text) {
    if (!text.trim()) return;
    state.journal.push({ id: 'j_' + Date.now(), text: text.trim(), date: today(), time: new Date().toISOString() });
    addXP(5);
    addEvent('📝', `Запись в журнале (+5 XP)`);
    bumpActivity();
    saveState();
    showNotif('📝', 'Запись сохранена! +5 XP');
}

function deleteJournalEntry(id) {
    state.journal = state.journal.filter(j => j.id !== id);
    saveState();
}

// ---- ACHIEVEMENTS ----
function checkAchievements() {
    ACHIEVEMENTS.forEach(a => {
        if (!state.unlockedAchievements.includes(a.id) && a.check(state)) {
            state.unlockedAchievements.push(a.id);
            addEvent('🏆', `Ачивка: ${a.name}!`);
            showAchievement(a);
            saveState();
            fireConfetti();
        }
    });
}

// ---- LOOT ----
function tryLootDrop() {
    if (Math.random() > 0.35) return;
    let roll = Math.random();
    let tier = null;
    for (const t of LOOT_TABLE) {
        if (roll < t.chance) { tier = t; break; }
        roll -= t.chance;
    }
    if (!tier) tier = LOOT_TABLE[0];
    const item = tier.items[Math.floor(Math.random() * tier.items.length)];
    applyLoot(item, tier.rarity);
}

function applyLoot(item, rarity) {
    state.lootHistory.push({ ...item, rarity, date: today() });
    if (item.effect === 'xp') state.xp += item.value;
    else if (item.effect === 'streakFreeze') state.streakFreezes += item.value;
    else if (item.effect === 'doubleXP') state.doubleXPUntil = Date.now() + item.value * 60000;
    if (rarity === 'legendary') state.legendaryLoot = true;
    saveState();
    showLootDrop(item, rarity);
}

// ---- MORNING ----
function checkMorningStartup() {
    const t = today();
    if (!state.morningStartupDone[t]) {
        if (new Date().getHours() < 12) state.morningStreak = (state.morningStreak || 0) + 1;
        return true;
    }
    return false;
}

function completeMorningStartup(pledge) {
    const t = today();
    state.morningStartupDone[t] = true;
    if (pledge) state.dailyPledge[t] = pledge;
    addXP(10);
    addEvent('🌅', 'Утренний ритуал выполнен (+10 XP)');
    showNotif('🌅', 'Утренний ритуал выполнен! +10 XP');
    bumpActivity();
    saveState();
}

function saveDailyPledge(text) {
    state.dailyPledge[today()] = text;
    saveState();
}

// ======== AI COACH ========

function buildSystemPrompt() {
    const cls = getCharacterClass(state.level);
    const activeGoals = state.goals.filter(g => !g.completedAt);
    const activeQuests = state.quests.filter(q => !q.completedAt && !q.archived);
    const todayRituals = state.habits.filter(h => isHabitScheduledToday(h));
    const ritualsDone = todayRituals.filter(h => {
        const v = state.habitLog[today()]?.[h.id];
        return v === 'yes' || (typeof v === 'number' && v >= h.target);
    }).length;

    return `Ты — AI-коуч внутри RPG-игры HUSTLE RPG. Игрок — 20-летний маркетолог из Беларуси, который строит свой бизнес.
Отвечай КОРОТКО (2-4 предложения max), по делу, мотивирующе. Используй игровую терминологию (квесты, XP, уровень, босс).
Обращайся на "ты". Будь как наставник-бро, не формальный.

СОСТОЯНИЕ ИГРОКА:
- Уровень: ${state.level} (${cls.name})
- XP: ${state.xp}/${xpForLevel(state.level)}
- Серия: ${state.streak} дней (лучший: ${state.bestStreak})
- Заработано: ${state.totalEarned} BYN
- Квестов выполнено: ${(state.completedQuests || []).length}
- Ритуалы сегодня: ${ritualsDone}/${todayRituals.length}
${activeGoals.length > 0 ? '\nАКТИВНЫЕ ЦЕЛИ:\n' + activeGoals.map(g => `- ${g.icon} ${g.name}${g.desc ? ': ' + g.desc : ''}`).join('\n') : '\nЦелей пока нет.'}
${activeQuests.length > 0 ? '\nАКТИВНЫЕ КВЕСТЫ:\n' + activeQuests.slice(0, 10).map(q => `- ${q.icon} ${q.name} [${DIFFICULTY[q.difficulty]?.label || q.difficulty}] +${q.xp}XP`).join('\n') : '\nКвестов пока нет.'}

Если просят предложить квесты, ОБЯЗАТЕЛЬНО верни JSON-блок в формате:
\`\`\`quests
[{"name":"...","icon":"...","xp":число,"category":"health|money|growth|social|creative|career","difficulty":"easy|medium|hard|boss","desc":"..."}]
\`\`\`
Предлагай 3-5 квестов, релевантных целям игрока.`;
}

async function sendToAI(userMessage) {
    if (!state.aiApiKey) {
        return { error: 'no_key', text: 'Нужен API-ключ! Нажми ⚙️ чтобы настроить.' };
    }

    state.chatHistory.push({ role: 'user', content: userMessage });
    saveState();

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': state.aiApiKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true',
            },
            body: JSON.stringify({
                model: state.aiModel || 'claude-sonnet-4-5-20250929',
                max_tokens: 1024,
                system: buildSystemPrompt(),
                messages: state.chatHistory.slice(-20),
            }),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            if (response.status === 401) return { error: 'bad_key', text: 'Неверный API-ключ. Проверь настройки ⚙️' };
            if (response.status === 429) return { error: 'rate_limit', text: 'Слишком много запросов. Подожди минутку.' };
            return { error: 'api_error', text: `Ошибка API: ${err.error?.message || response.status}` };
        }

        const data = await response.json();
        const aiText = data.content?.[0]?.text || 'Нет ответа';

        state.chatHistory.push({ role: 'assistant', content: aiText });
        saveState();

        // Check for quest suggestions
        const quests = parseAIQuests(aiText);

        return { text: aiText, quests };
    } catch (e) {
        return { error: 'network', text: 'Ошибка сети. Проверь интернет.' };
    }
}

function parseAIQuests(text) {
    const match = text.match(/```quests\s*\n([\s\S]*?)\n```/);
    if (!match) return null;
    try {
        const quests = JSON.parse(match[1]);
        if (!Array.isArray(quests)) return null;
        return quests.filter(q => q.name && q.xp);
    } catch {
        return null;
    }
}

function clearChatHistory() {
    state.chatHistory = [];
    saveState();
}
