// ============================================
// HUSTLE RPG v3 — APP INIT & EVENT BINDING
// 3 tabs. Your quests. Your rules.
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    // ---- LOAD STATE ----
    loadState();
    updateStreak();
    saveState();

    // ---- BOTTOM NAV (3 tabs) ----
    document.querySelectorAll('.bnav').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.bnav').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
            updateFAB();
        });
    });

    // ---- FAB (create quest) ----
    document.getElementById('fab').addEventListener('click', () => {
        openModal('modalQuestCreator');
        populateQuestCreator();
        // Reset form
        document.getElementById('qcName').value = '';
        document.getElementById('qcDesc').value = '';
        document.getElementById('qcXP').value = '';
        document.getElementById('qcIcon').value = '';
        document.getElementById('qcDeadline').value = '';
        document.getElementById('qcGoal').value = '';
        document.getElementById('qcSteps').innerHTML = '';
        // Reset difficulty to medium
        document.querySelectorAll('#qcDiff .diff-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('#qcDiff .diff-btn[data-diff="medium"]').classList.add('active');
    });

    // ---- QUEST CREATOR: Difficulty buttons ----
    document.getElementById('qcDiff').addEventListener('click', (e) => {
        const btn = e.target.closest('.diff-btn');
        if (!btn) return;
        document.querySelectorAll('#qcDiff .diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Auto-suggest XP
        const diff = btn.dataset.diff;
        const cfg = DIFFICULTY[diff];
        if (cfg) document.getElementById('qcXP').placeholder = cfg.xpDefault;
    });

    // ---- QUEST CREATOR: Category buttons (delegated) ----
    document.getElementById('qcCat').addEventListener('click', (e) => {
        const btn = e.target.closest('.cat-sel-btn');
        if (!btn) return;
        document.querySelectorAll('#qcCat .cat-sel-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });

    // ---- QUEST CREATOR: Add step ----
    document.getElementById('qcAddStep').addEventListener('click', () => {
        const stepsEl = document.getElementById('qcSteps');
        const row = document.createElement('div');
        row.className = 'step-row';
        row.innerHTML = '<input type="text" placeholder="Шаг..." class="qc-step-input"><button class="step-remove" type="button">&times;</button>';
        row.querySelector('.step-remove').addEventListener('click', () => row.remove());
        stepsEl.appendChild(row);
        row.querySelector('input').focus();
    });

    // ---- QUEST CREATOR: Submit ----
    document.getElementById('btnCreateQuest').addEventListener('click', () => {
        const name = document.getElementById('qcName').value.trim();
        if (!name) { showNotif('&#9876;&#65039;', 'Введи название квеста!'); return; }

        const activeDiff = document.querySelector('#qcDiff .diff-btn.active');
        const difficulty = activeDiff ? activeDiff.dataset.diff : 'medium';

        const activeCat = document.querySelector('#qcCat .cat-sel-btn.active');
        const category = activeCat ? activeCat.dataset.cat : 'career';

        const xpInput = document.getElementById('qcXP').value;
        const xp = xpInput ? parseInt(xpInput) : DIFFICULTY[difficulty].xpDefault;

        const steps = [];
        document.querySelectorAll('#qcSteps .qc-step-input').forEach(input => {
            const text = input.value.trim();
            if (text) steps.push(text);
        });

        createQuest({
            name,
            desc: document.getElementById('qcDesc').value.trim(),
            icon: document.getElementById('qcIcon').value || '⚔️',
            xp,
            category,
            difficulty,
            steps,
            deadline: document.getElementById('qcDeadline').value || null,
            goalId: document.getElementById('qcGoal').value || null,
        });

        closeModal('modalQuestCreator');
        showNotif('⚔️', `Квест создан: ${name}`);
        renderAll();
    });

    // ---- GOAL CREATOR: Submit ----
    document.getElementById('btnCreateGoal').addEventListener('click', () => {
        const name = document.getElementById('gcName').value.trim();
        if (!name) { showNotif('🎯', 'Введи название цели!'); return; }

        createGoal({
            name,
            desc: document.getElementById('gcDesc').value.trim(),
            icon: document.getElementById('gcIcon').value || '🎯',
        });

        document.getElementById('gcName').value = '';
        document.getElementById('gcDesc').value = '';
        closeModal('modalGoalCreator');
        showNotif('🎯', `Цель создана: ${name}`);
        renderAll();
    });

    // ---- CATEGORY FILTER (Quest tab) ----
    document.getElementById('catFilter').addEventListener('click', (e) => {
        const btn = e.target.closest('.cat-btn');
        if (!btn) return;
        currentQuestFilter = btn.dataset.cat;
        renderQuestBoard();
    });

    // ---- TEMPLATES MODAL ----
    document.getElementById('tplCatFilter').addEventListener('click', (e) => {
        const btn = e.target.closest('.cat-btn');
        if (!btn) return;
        renderTemplatesModal(btn.dataset.tplcat);
    });

    document.getElementById('tplGrid').addEventListener('click', (e) => {
        const btn = e.target.closest('.template-btn');
        if (!btn) return;
        const idx = parseInt(btn.dataset.tpl);
        const tpl = QUEST_TEMPLATES[idx];
        if (!tpl) return;

        createQuest({
            name: tpl.name,
            icon: tpl.icon,
            xp: tpl.xp,
            category: tpl.category,
            difficulty: tpl.difficulty,
        });

        closeModal('modalTemplates');
        showNotif('📋', `Квест из шаблона: ${tpl.name}`);
        renderAll();
    });

    // ---- RITUAL: Add ----
    document.getElementById('btnAddRitual').addEventListener('click', () => openModal('modalAddRitual'));

    document.getElementById('btnConfirmRitual').addEventListener('click', () => {
        const name = document.getElementById('ritualName').value.trim();
        if (!name) { showNotif('⚡', 'Введи название!'); return; }
        addHabit({
            name,
            icon: document.getElementById('ritualIcon').value || '⚡',
            timeOfDay: document.getElementById('ritualTime').value,
            type: document.getElementById('ritualType').value,
            target: parseInt(document.getElementById('ritualTarget').value) || 1,
            frequency: document.getElementById('ritualFreq').value,
        });
        document.getElementById('ritualName').value = '';
        closeModal('modalAddRitual');
        showNotif('⚡', 'Ритуал создан!');
        renderAll();
    });

    // ---- ANTI-HABIT: Add ----
    document.getElementById('btnAddAntiHabit').addEventListener('click', () => openModal('modalAddAntiHabit'));

    document.getElementById('btnConfirmAntiHabit').addEventListener('click', () => {
        const name = document.getElementById('newAntiHabitName').value.trim();
        if (!name) return;
        addAntiHabit(name, document.getElementById('newAntiHabitIcon').value || '🚫');
        document.getElementById('newAntiHabitName').value = '';
        closeModal('modalAddAntiHabit');
        showNotif('🚫', 'Анти-привычка создана!');
        renderAll();
    });

    // ---- HERO: Energy buttons ----
    document.getElementById('energyQuick').addEventListener('click', (e) => {
        const btn = e.target.closest('.energy-btn');
        if (!btn) return;
        logEnergy(parseInt(btn.dataset.energy));
        renderEnergy(parseInt(btn.dataset.energy));
        showNotif('⚡', 'Энергия записана! +5 XP');
    });

    // ---- HERO: AI Coach ----
    document.getElementById('btnAICoach').addEventListener('click', () => {
        if (!state.aiApiKey) {
            openModal('modalAISettings');
            document.getElementById('aiKeyInput').value = '';
            showNotif('🤖', 'Сначала введи API-ключ!');
            return;
        }
        openModal('modalChat');
        renderChat();
    });

    // ---- HERO: Action buttons ----
    document.getElementById('btnJournal').addEventListener('click', () => {
        openModal('modalJournal');
        renderJournalPrompt();
        renderJournal();
    });

    document.getElementById('btnAchievements').addEventListener('click', () => {
        openModal('modalAchievements');
        renderAchievements();
    });

    document.getElementById('btnIncome').addEventListener('click', () => {
        openModal('modalIncome');
        renderIncomeLog();
    });

    // ---- JOURNAL: Save ----
    document.getElementById('btnSaveJournal').addEventListener('click', () => {
        const text = document.getElementById('journalText').value;
        if (text.trim()) {
            addJournalEntry(text);
            document.getElementById('journalText').value = '';
            renderJournal();
            renderAll();
        }
    });

    // ---- INCOME: Add ----
    document.getElementById('btnAddIncome').addEventListener('click', () => {
        const amount = parseFloat(document.getElementById('incAmount').value);
        const desc = document.getElementById('incDesc').value.trim();
        const cat = document.getElementById('incCat').value;
        if (amount > 0 && desc) {
            addIncome(amount, desc, cat);
            document.getElementById('incAmount').value = '';
            document.getElementById('incDesc').value = '';
            renderIncomeLog();
            renderAll();
            fireConfetti();
        } else {
            showNotif('💰', 'Введи сумму и описание!');
        }
    });

    // ---- AI COACH: Send message ----
    let _aiPendingQuests = null;

    async function handleChatSend(text) {
        if (!text.trim()) return;
        const input = document.getElementById('chatInput');
        const sendBtn = document.getElementById('btnChatSend');
        input.value = '';
        sendBtn.disabled = true;

        addChatMessage('user', text);
        showChatTyping();
        document.getElementById('chatSuggestions').innerHTML = '';

        const result = await sendToAI(text);

        hideChatTyping();
        sendBtn.disabled = false;

        if (result.error) {
            addChatMessage('error', result.text);
        } else {
            addChatMessage('assistant', result.text);
            if (result.quests && result.quests.length > 0) {
                _aiPendingQuests = result.quests;
                renderAISuggestedQuests(result.quests);
            }
        }
        input.focus();
    }

    document.getElementById('btnChatSend').addEventListener('click', () => {
        handleChatSend(document.getElementById('chatInput').value);
    });

    document.getElementById('chatInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleChatSend(document.getElementById('chatInput').value);
        }
    });

    // ---- AI COACH: Quick actions ----
    document.querySelector('.chat-quick').addEventListener('click', (e) => {
        const btn = e.target.closest('.chat-quick-btn');
        if (!btn) return;
        if (!state.aiApiKey) {
            openModal('modalAISettings');
            return;
        }
        handleChatSend(btn.dataset.prompt);
    });

    // ---- AI COACH: Add suggested quest ----
    document.getElementById('chatSuggestions').addEventListener('click', (e) => {
        const btn = e.target.closest('.csq-add');
        if (!btn || !_aiPendingQuests) return;
        const idx = parseInt(btn.dataset.qi);
        const q = _aiPendingQuests[idx];
        if (!q) return;
        createQuest({
            name: q.name,
            icon: q.icon || '⚔️',
            xp: q.xp || 40,
            category: q.category || 'career',
            difficulty: q.difficulty || 'medium',
            desc: q.desc || '',
        });
        btn.textContent = '✓';
        btn.disabled = true;
        btn.style.background = 'var(--text3)';
        showNotif('⚔️', `Квест добавлен: ${q.name}`);
        renderAll();
    });

    // ---- AI COACH: Clear chat ----
    document.getElementById('btnClearChat').addEventListener('click', () => {
        if (confirm('Очистить историю чата?')) {
            clearChatHistory();
            renderChat();
            document.getElementById('chatSuggestions').innerHTML = '';
        }
    });

    // ---- AI SETTINGS ----
    document.getElementById('btnAISettings').addEventListener('click', () => {
        document.getElementById('aiKeyInput').value = state.aiApiKey || '';
        document.getElementById('aiModelSelect').value = state.aiModel || 'claude-sonnet-4-5-20250929';
        openModal('modalAISettings');
    });

    document.getElementById('btnSaveAISettings').addEventListener('click', () => {
        const key = document.getElementById('aiKeyInput').value.trim();
        const model = document.getElementById('aiModelSelect').value;
        state.aiApiKey = key;
        state.aiModel = model;
        saveState();
        closeModal('modalAISettings');
        showNotif('🤖', 'Настройки AI сохранены!');
        if (key) {
            openModal('modalChat');
            renderChat();
        }
    });

    // ---- MORNING STARTUP: Go ----
    document.getElementById('btnMorningGo').addEventListener('click', () => {
        const pledge = document.getElementById('morningPledge').value.trim();
        completeMorningStartup(pledge);
        closeModal('modalMorning');
        renderAll();
        fireConfetti();
    });

    // ---- LOOT OVERLAY: Click to dismiss ----
    document.getElementById('lootOverlay').addEventListener('click', () => {
        document.getElementById('lootOverlay').classList.remove('show');
    });

    // ---- KEYBOARD (Escape) ----
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLevelUp();
            document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
            document.getElementById('lootOverlay').classList.remove('show');
        }
    });

    // ---- MODAL OVERLAY CLICK (background dismiss) ----
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('open');
        });
    });

    // ---- TEMPLATES MODAL: auto-render on open ----
    const tplModal = document.getElementById('modalTemplates');
    const observer = new MutationObserver(() => {
        if (tplModal.classList.contains('open')) {
            renderTemplatesModal(currentTplFilter);
        }
    });
    observer.observe(tplModal, { attributes: true, attributeFilter: ['class'] });

    // ---- INITIAL RENDER ----
    renderAll();

    // ---- MORNING STARTUP CHECK ----
    if (checkMorningStartup()) {
        setTimeout(() => showMorningStartup(), 800);
    }

    // Welcome message for first visit
    if (state.level === 1 && state.completedQuests.length === 0 && state.quests.length === 0) {
        setTimeout(() => {
            showNotif('⚡', 'Добро пожаловать в HUSTLE RPG! Создай свой первый квест.');
        }, 500);
    }
});
