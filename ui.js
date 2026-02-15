// ============================================
// HUSTLE RPG v3 — UI RENDERING
// 3 tabs: Hero, Quests, Rituals
// ============================================

let currentQuestFilter = 'all';
let currentTplFilter = 'all';

// ---- RENDER ALL ----
function renderAll() {
    renderTopBar();
    renderHero();
    renderQuestBoard();
    renderRituals();
    checkAchievements();
    saveState();
}

// ---- TOP BAR ----
function renderTopBar() {
    document.getElementById('topStreakVal').textContent = state.streak;
    document.getElementById('topLvl').textContent = 'LVL ' + state.level;
}

// ======== HERO SCREEN ========

function renderHero() {
    const cls = getCharacterClass(state.level);
    const needed = xpForLevel(state.level);
    const pct = Math.min(100, Math.round((state.xp / needed) * 100));
    const todayPledge = state.dailyPledge[today()];
    const energyToday = state.energyLog[today()];
    const questsDone = (state.completedQuests || []).length;

    const el = document.getElementById('heroCard');
    el.innerHTML = `
        <div class="hero-avatar">
            <div class="hero-avatar__ring"></div>
            ${cls.icon}
        </div>
        <div class="hero-class">${cls.name}</div>
        <div class="hero-name">LVL ${state.level}</div>
        <div class="hero-xp">
            <div class="hero-xp__track"><div class="hero-xp__fill" style="width:${pct}%"></div></div>
            <div class="hero-xp__text">${state.xp} / ${needed} XP ${state.doubleXPUntil && Date.now() < state.doubleXPUntil ? '<span class="double-xp-badge">2x XP</span>' : ''}</div>
        </div>
        <div class="hero-stats">
            <div class="hs"><span class="hs__val">${state.totalEarned}</span><span class="hs__label">BYN</span></div>
            <div class="hs"><span class="hs__val">${questsDone}</span><span class="hs__label">Квестов</span></div>
            <div class="hs"><span class="hs__val">${getTodayHabitCompletion()}%</span><span class="hs__label">Ритуалы</span></div>
            <div class="hs"><span class="hs__val">${state.streak}</span><span class="hs__label">Серия</span></div>
        </div>
    `;

    // Pledge
    const pledgeEl = document.getElementById('pledgeCard');
    if (todayPledge) {
        pledgeEl.style.display = '';
        pledgeEl.innerHTML = `
            <div class="pledge-card__tag">&#127919; ЦЕЛЬ ДНЯ</div>
            <div class="pledge-card__text">${escHtml(todayPledge)}</div>
        `;
    } else {
        pledgeEl.style.display = 'none';
    }

    // Energy
    renderEnergy(energyToday);

    // Event log
    renderEventLog();
}

function renderEnergy(current) {
    const el = document.getElementById('energyQuick');
    el.innerHTML = ENERGY_LEVELS.map(e =>
        `<button class="energy-btn ${current === e.value ? 'active' : ''}" data-energy="${e.value}" title="${e.label}">${e.icon}</button>`
    ).join('');
}

function renderEventLog() {
    const el = document.getElementById('eventLog');
    const events = (state.eventLog || []).slice(0, 15);
    if (events.length === 0) {
        el.innerHTML = '<div class="empty"><span class="empty__icon">&#128240;</span>Пока нет событий. Начни действовать!</div>';
        return;
    }
    el.innerHTML = events.map(ev => {
        const time = ev.time ? new Date(ev.time).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }) : '';
        return `<div class="ev">
            <span class="ev__icon">${ev.icon}</span>
            <span class="ev__text">${escHtml(ev.text)}</span>
            <span class="ev__time">${formatDate(ev.date)} ${time}</span>
        </div>`;
    }).join('');
}

// ======== QUEST BOARD ========

function renderQuestBoard() {
    renderCatFilter();
    renderDailyQuests();
    renderGoals();
    renderMyQuests();
    renderTemplatesSection();
    updateFAB();
}

function renderCatFilter() {
    const el = document.getElementById('catFilter');
    const cats = [{ id: 'all', name: 'Все', icon: '&#9876;&#65039;' }, ...CATEGORIES];
    el.innerHTML = cats.map(c =>
        `<button class="cat-btn ${currentQuestFilter === c.id ? 'active' : ''}" data-cat="${c.id}">${c.icon || ''} ${c.name}</button>`
    ).join('');
}

function renderDailyQuests() {
    const el = document.getElementById('dailyQuestsSection');
    const dq = generateDailyQuests();
    const completedSlots = dq.completed || [];

    el.innerHTML = `
        <div class="section-title">&#127919; Дейли квесты <span class="section-title__count">${completedSlots.length}/3</span></div>
        ${dq.quests.map((q, i) => {
            const done = completedSlots.includes(i);
            const diff = DIFFICULTY[q.difficulty] || DIFFICULTY.medium;
            return `<div class="quest-card ${done ? 'done' : ''}" data-diff="${q.difficulty}">
                <div class="qc-top">
                    <span class="qc-icon">${q.icon}</span>
                    <div class="qc-info">
                        <div class="qc-name">${escHtml(q.name)}</div>
                        <div class="qc-meta">
                            <span class="qc-xp">+${q.xp} XP</span>
                            <span class="qc-diff" style="color:${diff.color}">${diff.label}</span>
                            <span class="dq-badge">DAILY</span>
                        </div>
                    </div>
                    <div class="qc-actions">
                        ${done ? '<span style="color:var(--green);font-size:18px">&#10003;</span>' :
                        `<button class="qc-btn qc-btn--done" onclick="completeDailyQuest(${i}); renderAll();">&#10003;</button>`}
                    </div>
                </div>
            </div>`;
        }).join('')}
    `;
}

function renderGoals() {
    const el = document.getElementById('goalsSection');
    const activeGoals = state.goals.filter(g => !g.completedAt);
    if (activeGoals.length === 0) {
        el.innerHTML = '';
        return;
    }

    el.innerHTML = `
        <div class="section-title">&#127919; Цели <span class="section-title__count">${activeGoals.length}</span></div>
        ${activeGoals.map(g => {
            const linked = state.quests.filter(q => q.goalId === g.id);
            const completedLinked = state.completedQuests.filter(q => q.goalId === g.id);
            const total = linked.length + completedLinked.length;
            const pct = total > 0 ? Math.round((completedLinked.length / total) * 100) : 0;
            return `<div class="goal-card">
                <div class="gc-top">
                    <span class="gc-icon">${g.icon}</span>
                    <span class="gc-name">${escHtml(g.name)}</span>
                    <div class="gc-actions">
                        <button class="qc-btn qc-btn--done" onclick="completeGoal('${g.id}'); renderAll();" title="Завершить цель">&#10003;</button>
                        <button class="qc-btn qc-btn--del" onclick="if(confirm('Удалить цель?')){deleteGoal('${g.id}'); renderAll();}" title="Удалить">&#128465;</button>
                    </div>
                </div>
                ${g.desc ? `<div style="font-size:12px;color:var(--text3);margin-bottom:6px">${escHtml(g.desc)}</div>` : ''}
                <div class="gc-progress"><div class="gc-progress__fill" style="width:${pct}%"></div></div>
                <div class="gc-progress__text">${completedLinked.length}/${total} квестов (${pct}%)</div>
                ${linked.map(q => renderQuestCard(q)).join('')}
                <button class="gc-add-quest" onclick="openQuestCreatorForGoal('${g.id}')">+ Добавить квест к цели</button>
            </div>`;
        }).join('')}
    `;
}

function renderMyQuests() {
    const el = document.getElementById('myQuestsSection');
    let quests = state.quests.filter(q => !q.isDaily && !q.archived);

    // Apply category filter
    if (currentQuestFilter !== 'all') {
        quests = quests.filter(q => q.category === currentQuestFilter);
    }

    // Exclude goal-linked quests (shown under goals)
    const standaloneQuests = quests.filter(q => !q.goalId);

    el.innerHTML = `
        <div class="section-title">&#9876;&#65039; Мои квесты <span class="section-title__count">${standaloneQuests.length}</span></div>
        ${standaloneQuests.length === 0 ?
            '<div class="empty"><span class="empty__icon">&#9876;&#65039;</span>Нет квестов. Создай первый!</div>' :
            standaloneQuests.map(q => renderQuestCard(q)).join('')
        }
    `;
}

function renderQuestCard(q) {
    const diff = DIFFICULTY[q.difficulty] || DIFFICULTY.medium;
    const cat = CATEGORIES.find(c => c.id === q.category);
    const stepsHtml = (q.steps && q.steps.length > 0) ? `
        <div class="qc-steps">
            ${q.steps.map((s, i) => `
                <div class="qc-step ${s.done ? 'done' : ''}" onclick="updateQuestStep('${q.id}', ${i}, ${!s.done}); renderAll();">
                    <div class="qc-step__check">${s.done ? '&#10003;' : ''}</div>
                    <span class="qc-step__text">${escHtml(s.text)}</span>
                </div>
            `).join('')}
            <div class="qc-progress"><div class="qc-progress__fill" style="width:${q.steps.filter(s => s.done).length / q.steps.length * 100}%"></div></div>
        </div>
    ` : '';

    return `<div class="quest-card" data-diff="${q.difficulty}">
        <div class="qc-top">
            <span class="qc-icon">${q.icon}</span>
            <div class="qc-info">
                <div class="qc-name">${escHtml(q.name)}</div>
                ${q.desc ? `<div class="qc-desc">${escHtml(q.desc)}</div>` : ''}
                <div class="qc-meta">
                    <span class="qc-xp">+${q.xp} XP</span>
                    <span class="qc-diff" style="color:${diff.color}">${diff.label}</span>
                    ${cat ? `<span style="color:${cat.color}">${cat.icon}</span>` : ''}
                    ${q.deadline ? `<span class="qc-deadline">&#128197; ${formatDate(q.deadline)}</span>` : ''}
                </div>
            </div>
            <div class="qc-actions">
                <button class="qc-btn qc-btn--done" onclick="completeQuest('${q.id}'); renderAll();">&#10003;</button>
                <button class="qc-btn qc-btn--del" onclick="if(confirm('Удалить квест?')){deleteQuest('${q.id}'); renderAll();}">&#128465;</button>
            </div>
        </div>
        ${stepsHtml}
    </div>`;
}

function renderTemplatesSection() {
    const el = document.getElementById('templatesSection');
    el.innerHTML = `
        <div class="section-title" style="margin-top:20px">&#128218; Шаблоны</div>
        <button class="btn-secondary btn-full" onclick="openModal('modalTemplates')">&#128218; Выбрать из шаблонов</button>
    `;
}

function renderTemplatesModal(filter) {
    currentTplFilter = filter || 'all';
    const filterEl = document.getElementById('tplCatFilter');
    const cats = [{ id: 'all', name: 'Все', icon: '&#128218;' }, ...CATEGORIES];
    filterEl.innerHTML = cats.map(c =>
        `<button class="cat-btn ${currentTplFilter === c.id ? 'active' : ''}" data-tplcat="${c.id}">${c.icon || ''} ${c.name}</button>`
    ).join('');

    const gridEl = document.getElementById('tplGrid');
    let templates = QUEST_TEMPLATES;
    if (currentTplFilter !== 'all') {
        templates = templates.filter(t => t.category === currentTplFilter);
    }
    gridEl.innerHTML = templates.map((t, i) =>
        `<button class="template-btn" data-tpl="${i}">
            <span class="template-btn__icon">${t.icon}</span>
            <span>${escHtml(t.name)}</span>
            <span class="template-btn__xp">+${t.xp}</span>
        </button>`
    ).join('');
}

function updateFAB() {
    const activeTab = document.querySelector('.tab.active');
    const fab = document.getElementById('fab');
    if (activeTab && activeTab.id === 'tab-quests') {
        fab.classList.add('visible');
    } else {
        fab.classList.remove('visible');
    }
}

// ======== RITUALS SCREEN ========

function renderRituals() {
    renderRitualsCompletion();
    renderRitualGroups();
    renderAntiHabits();
}

function renderRitualsCompletion() {
    const el = document.getElementById('ritualsCompletion');
    const pct = getTodayHabitCompletion();
    el.innerHTML = `
        <span style="font-size:14px">&#9889;</span>
        <div class="rc-bar"><div class="rc-fill" style="width:${pct}%"></div></div>
        <span class="rc-text">${pct}%</span>
    `;
}

function renderRitualGroups() {
    const el = document.getElementById('ritualsGroups');
    const t = today();
    const groups = [
        { key: 'morning', label: '&#127749; Утро', icon: '&#127749;' },
        { key: 'afternoon', label: '&#9728;&#65039; День', icon: '&#9728;&#65039;' },
        { key: 'evening', label: '&#127769; Вечер', icon: '&#127769;' },
    ];

    let html = '';
    groups.forEach(group => {
        const habits = state.habits.filter(h => h.timeOfDay === group.key && isHabitScheduledToday(h));
        if (habits.length === 0) return;

        html += `<div class="time-group">
            <div class="time-group__hdr">
                <span class="time-group__icon">${group.icon}</span> ${group.label}
            </div>
            ${habits.map(h => renderRitualRow(h, t)).join('')}
        </div>`;
    });

    // Habits without matching timeOfDay
    const unassigned = state.habits.filter(h =>
        !['morning', 'afternoon', 'evening'].includes(h.timeOfDay) && isHabitScheduledToday(h)
    );
    if (unassigned.length > 0) {
        html += `<div class="time-group">
            <div class="time-group__hdr">&#9889; Другое</div>
            ${unassigned.map(h => renderRitualRow(h, t)).join('')}
        </div>`;
    }

    if (state.habits.length === 0) {
        html = '<div class="empty"><span class="empty__icon">&#128260;</span>Добавь свой первый ритуал!</div>';
    }

    el.innerHTML = html;
}

function renderRitualRow(habit, date) {
    const status = getHabitStatus(habit.id, date);
    const strength = getHabitStrength(habit.id);
    const strengthColor = strength > 70 ? 'var(--green)' : strength > 30 ? 'var(--orange)' : 'var(--red)';

    if (habit.type === 'counter') {
        const val = typeof status === 'number' ? status : 0;
        const done = val >= habit.target;
        return `<div class="ritual-row">
            <span class="ritual-icon">${habit.icon}</span>
            <div class="ritual-info">
                <div class="ritual-name">${escHtml(habit.name)}</div>
                <div class="ritual-str">
                    <div class="ritual-str__bar"><div class="ritual-str__fill" style="width:${strength}%;background:${strengthColor}"></div></div>
                    ${strength}%
                </div>
            </div>
            <div class="counter-ctrl">
                <button class="counter-btn" onclick="logHabit('${habit.id}','${date}',Math.max(0,${val}-1)); renderAll();">-</button>
                <span class="counter-val" style="color:${done ? 'var(--green)' : 'var(--text)'}">${val}/${habit.target}</span>
                <button class="counter-btn" onclick="logHabit('${habit.id}','${date}',${val}+1); renderAll();">+</button>
            </div>
            <button class="ritual-del" onclick="if(confirm('Удалить ритуал?')){deleteHabit('${habit.id}'); renderAll();}">&times;</button>
        </div>`;
    }

    // Boolean type
    return `<div class="ritual-row">
        <span class="ritual-icon">${habit.icon}</span>
        <div class="ritual-info">
            <div class="ritual-name">${escHtml(habit.name)}</div>
            <div class="ritual-str">
                <div class="ritual-str__bar"><div class="ritual-str__fill" style="width:${strength}%;background:${strengthColor}"></div></div>
                ${strength}%
            </div>
        </div>
        <div class="ritual-actions">
            <button class="ritual-btn ritual-btn--yes ${status === 'yes' ? 'active' : ''}" onclick="logHabit('${habit.id}','${date}','yes'); renderAll();">&#10003;</button>
            <button class="ritual-btn ritual-btn--skip ${status === 'skip' ? 'active' : ''}" onclick="logHabit('${habit.id}','${date}','skip'); renderAll();">&#8212;</button>
        </div>
        <button class="ritual-del" onclick="if(confirm('Удалить ритуал?')){deleteHabit('${habit.id}'); renderAll();}">&times;</button>
    </div>`;
}

function renderAntiHabits() {
    const el = document.getElementById('antiHabitsSection');
    if (state.antiHabits.length === 0) {
        el.innerHTML = '';
        return;
    }

    el.innerHTML = `
        <div class="section-title" style="margin-top:16px">&#128683; Анти-привычки</div>
        ${state.antiHabits.map(ah => {
            const days = getAntiHabitDays(ah);
            const statusClass = days >= 14 ? 'safe' : days >= 3 ? 'warning' : 'danger';
            return `<div class="ah-row">
                <span class="ah-icon">${ah.icon}</span>
                <div class="ah-info">
                    <div class="ah-name">${escHtml(ah.name)}</div>
                    <div class="ah-start">c ${formatDate(ah.lastReset)}</div>
                </div>
                <div class="ah-days ${statusClass}">
                    <span class="ah-days__num">${days}</span>
                    <span class="ah-days__label">дней</span>
                </div>
                <div class="ah-actions">
                    <button class="ah-btn" onclick="if(confirm('Сбросить счётчик?')){resetAntiHabit('${ah.id}'); renderAll();}" title="Сбросить">&#128260;</button>
                    <button class="ah-btn" onclick="if(confirm('Удалить?')){deleteAntiHabit('${ah.id}'); renderAll();}" title="Удалить">&#128465;</button>
                </div>
            </div>`;
        }).join('')}
    `;
}

// ======== JOURNAL (Modal) ========

function renderJournal() {
    const logEl = document.getElementById('journalLog');
    const entries = [...state.journal].reverse().slice(0, 20);
    if (entries.length === 0) {
        logEl.innerHTML = '<div class="empty" style="padding:16px"><span class="empty__icon">&#128221;</span>Пока нет записей</div>';
        return;
    }
    logEl.innerHTML = entries.map(j =>
        `<div class="j-entry">
            <div class="j-entry__date">${formatDate(j.date)}</div>
            <div class="j-entry__text">${escHtml(j.text)}</div>
            <button class="j-entry__del" onclick="if(confirm('Удалить?')){deleteJournalEntry('${j.id}'); renderJournal();}">&times;</button>
        </div>`
    ).join('');
}

function renderJournalPrompt() {
    const el = document.getElementById('journalPrompt');
    const prompt = JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)];
    el.innerHTML = `<span class="jp-icon">&#128161;</span><span class="jp-text">${prompt}</span>`;
    el.onclick = () => { document.getElementById('journalText').value = prompt + '\n'; };
}

// ======== ACHIEVEMENTS (Modal) ========

function renderAchievements() {
    const unlocked = state.unlockedAchievements.length;
    const total = ACHIEVEMENTS.length;
    document.getElementById('achProgress').textContent = `${unlocked} / ${total} разблокировано`;

    const grid = document.getElementById('achGrid');
    grid.innerHTML = ACHIEVEMENTS.map(a => {
        const isUnlocked = state.unlockedAchievements.includes(a.id);
        return `<div class="ach-card ${isUnlocked ? 'unlocked' : 'locked'}">
            <div class="ach-card__i">${a.icon}</div>
            <div class="ach-card__n">${a.name}</div>
            <div class="ach-card__d">${a.desc}</div>
        </div>`;
    }).join('');
}

// ======== INCOME LOG (Modal) ========

function renderIncomeLog() {
    const el = document.getElementById('incomeLog');
    const entries = [...state.incomeLog].reverse().slice(0, 20);
    if (entries.length === 0) {
        el.innerHTML = '<div class="empty" style="padding:16px"><span class="empty__icon">&#128176;</span>Пока нет записей</div>';
        return;
    }
    el.innerHTML = entries.map(e =>
        `<div class="fin-entry">
            <span class="fin-entry__amt">+${e.amount} BYN</span>
            <span class="fin-entry__desc">${escHtml(e.desc)}</span>
            <span class="fin-entry__date">${formatDate(e.date)}</span>
            <button class="fin-entry__del" onclick="if(confirm('Удалить?')){deleteIncome('${e.id}'); renderIncomeLog(); renderHero();}">&times;</button>
        </div>`
    ).join('');
}

// ======== MORNING STARTUP ========

function showMorningStartup() {
    const greetIdx = Math.floor(Math.random() * MORNING_GREETINGS.length);
    document.getElementById('morningGreeting').textContent = MORNING_GREETINGS[greetIdx];

    const quoteIdx = Math.floor(Math.random() * JOURNAL_PROMPTS.length);
    document.getElementById('morningQuote').textContent = '"' + JOURNAL_PROMPTS[quoteIdx] + '"';

    document.getElementById('morningStats').innerHTML = `
        <div class="ms-card"><span class="ms-card__v">${state.level}</span><span class="ms-card__l">Уровень</span></div>
        <div class="ms-card"><span class="ms-card__v">${state.streak}</span><span class="ms-card__l">Серия</span></div>
        <div class="ms-card"><span class="ms-card__v">${state.totalEarned}</span><span class="ms-card__l">BYN</span></div>
        <div class="ms-card"><span class="ms-card__v">${(state.completedQuests || []).length}</span><span class="ms-card__l">Квестов</span></div>
    `;

    openModal('modalMorning');
}

// ======== QUEST CREATOR HELPERS ========

function openQuestCreatorForGoal(goalId) {
    openModal('modalQuestCreator');
    populateQuestCreator();
    document.getElementById('qcGoal').value = goalId || '';
}

function populateQuestCreator() {
    // Category buttons
    const catEl = document.getElementById('qcCat');
    catEl.innerHTML = CATEGORIES.map(c =>
        `<button class="cat-sel-btn" data-cat="${c.id}">${c.icon} ${c.name}</button>`
    ).join('');

    // Goal dropdown
    const goalSel = document.getElementById('qcGoal');
    goalSel.innerHTML = '<option value="">Без цели</option>' +
        state.goals.filter(g => !g.completedAt).map(g =>
            `<option value="${g.id}">${g.icon} ${g.name}</option>`
        ).join('');

    // Clear steps
    document.getElementById('qcSteps').innerHTML = '';
}

// ======== NOTIFICATIONS / OVERLAYS ========

function showNotif(icon, text) {
    const el = document.getElementById('notif');
    document.getElementById('notifIcon').innerHTML = icon;
    document.getElementById('notifText').innerHTML = text;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3000);
}

function showLevelUp(level) {
    const cls = getCharacterClass(level);
    document.getElementById('levelupLvl').textContent = `Level ${level}`;
    document.getElementById('levelupReward').textContent = cls.name + ' — ' + cls.desc;
    document.getElementById('levelupOverlay').classList.add('active');
}

function closeLevelUp() {
    document.getElementById('levelupOverlay').classList.remove('active');
}

function showAchievement(a) {
    document.getElementById('achPopupIcon').textContent = a.icon;
    document.getElementById('achPopupName').textContent = a.name;
    document.getElementById('achPopupDesc').textContent = a.desc;
    const el = document.getElementById('achOverlay');
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 4000);
}

function showLootDrop(item, rarity) {
    document.getElementById('lootRarity').textContent = rarity.toUpperCase();
    document.getElementById('lootIcon').textContent = item.icon;
    document.getElementById('lootName').textContent = item.name;
    document.getElementById('lootDesc').textContent = item.effect === 'motivation' ? item.value : '';
    const popup = document.getElementById('lootPopup');
    popup.className = 'loot-popup loot-' + rarity;
    document.getElementById('lootOverlay').classList.add('show');
}

// ======== CONFETTI ========

function fireConfetti() {
    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#8b5cf6', '#ec4899', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];

    for (let i = 0; i < 60; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: -10 - Math.random() * 100,
            w: 4 + Math.random() * 6,
            h: 4 + Math.random() * 6,
            vx: (Math.random() - 0.5) * 4,
            vy: 2 + Math.random() * 4,
            rot: Math.random() * 360,
            rotV: (Math.random() - 0.5) * 10,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1,
        });
    }

    let frame = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        particles.forEach(p => {
            if (p.life <= 0) return;
            alive = true;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.rot += p.rotV;
            p.life -= 0.008;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rot * Math.PI) / 180);
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        frame++;
        if (alive && frame < 200) requestAnimationFrame(animate);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animate();
}

// ======== MODAL HELPERS ========

function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

// ======== AI COACH CHAT ========

function renderChat() {
    const el = document.getElementById('chatMessages');
    if (state.chatHistory.length === 0) {
        el.innerHTML = `
            <div class="chat-msg chat-msg--ai">
                &#129302; Привет! Я твой AI-коуч в HUSTLE RPG. Могу предложить квесты, разбить цели на шаги или просто замотивировать. Спрашивай!
            </div>
        `;
        return;
    }
    el.innerHTML = state.chatHistory.map(msg => {
        if (msg.role === 'user') {
            return `<div class="chat-msg chat-msg--user">${escHtml(msg.content)}</div>`;
        }
        // AI message — strip quest JSON block for display
        const displayText = msg.content.replace(/```quests[\s\S]*?```/g, '').trim();
        return `<div class="chat-msg chat-msg--ai">${escHtml(displayText)}</div>`;
    }).join('');
    el.scrollTop = el.scrollHeight;
}

function addChatMessage(role, text) {
    const el = document.getElementById('chatMessages');
    const cls = role === 'user' ? 'chat-msg--user' : role === 'error' ? 'chat-msg--error' : 'chat-msg--ai';
    // For AI, strip quest JSON
    const displayText = role === 'assistant' ? text.replace(/```quests[\s\S]*?```/g, '').trim() : text;
    const div = document.createElement('div');
    div.className = `chat-msg ${cls}`;
    div.textContent = displayText;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
}

function showChatTyping() {
    document.getElementById('chatTyping').classList.add('show');
    const el = document.getElementById('chatMessages');
    el.scrollTop = el.scrollHeight;
}

function hideChatTyping() {
    document.getElementById('chatTyping').classList.remove('show');
}

function renderAISuggestedQuests(quests) {
    const el = document.getElementById('chatSuggestions');
    if (!quests || quests.length === 0) {
        el.innerHTML = '';
        return;
    }
    el.innerHTML = `
        <div class="chat-suggest">
            <div class="chat-suggest__title">&#9876;&#65039; &#1055;&#1088;&#1077;&#1076;&#1083;&#1086;&#1078;&#1077;&#1085;&#1085;&#1099;&#1077; &#1082;&#1074;&#1077;&#1089;&#1090;&#1099;</div>
            ${quests.map((q, i) => {
                const diff = DIFFICULTY[q.difficulty] || DIFFICULTY.medium;
                return `<div class="chat-suggest__quest">
                    <span class="csq-icon">${q.icon || '&#9876;&#65039;'}</span>
                    <div class="csq-info">
                        <div class="csq-name">${escHtml(q.name)}</div>
                        <div class="csq-meta">${diff.label} &middot; +${q.xp} XP</div>
                    </div>
                    <button class="csq-add" data-qi="${i}">+ &#1044;&#1086;&#1073;&#1072;&#1074;&#1080;&#1090;&#1100;</button>
                </div>`;
            }).join('')}
        </div>
    `;
}

// ======== UTILITIES ========

function escHtml(str) {
    const el = document.createElement('span');
    el.textContent = str;
    return el.innerHTML;
}
