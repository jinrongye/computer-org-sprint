/* 《计算机组成原理》闭卷90+冲刺讲义 - 交互引擎 */
(function () {
  const STORAGE_KEY = "co_sprint_90_state_v1";
  const defaultState = {
    activeModule: "mod0",
    doneModules: {},
    masteredCards: {},
    dark: false,
    cloze: false,
    focus: false,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Object.assign({}, defaultState, JSON.parse(raw)) : Object.assign({}, defaultState);
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  const moduleIds = ["mod0", "mod1", "mod2", "mod3", "mod4", "mod5", "mod6", "mod7"];

  function switchModule(id, scrollTop = true) {
    if (!moduleIds.includes(id)) id = "mod0";
    state.activeModule = id;
    saveState();

    document.querySelectorAll(".module-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === id);
    });
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.target === id);
    });

    const idx = moduleIds.indexOf(id);
    const prevBtn = document.getElementById("btnPrevMod");
    const nextBtn = document.getElementById("btnNextMod");
    if (prevBtn) {
      prevBtn.disabled = idx <= 0;
      prevBtn.dataset.target = idx > 0 ? moduleIds[idx - 1] : "";
    }
    if (nextBtn) {
      nextBtn.disabled = idx >= moduleIds.length - 1;
      nextBtn.dataset.target = idx < moduleIds.length - 1 ? moduleIds[idx + 1] : "";
    }

    closeDrawer();
    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateProgress() {
    const doneCount = moduleIds.filter((id) => state.doneModules[id]).length;
    const pct = Math.round((doneCount / moduleIds.length) * 100);
    const fill = document.getElementById("progressFill");
    const text = document.getElementById("progressText");
    if (fill) fill.style.width = pct + "%";
    if (text) text.textContent = `${doneCount} / ${moduleIds.length} 模块 (${pct}%)`;
  }

  function applyModes() {
    document.body.classList.toggle("dark", !!state.dark);
    document.body.classList.toggle("cloze-mode", !!state.cloze);
    document.body.classList.toggle("focus-mode", !!state.focus);

    const btnTheme = document.getElementById("btnTheme");
    const btnCloze = document.getElementById("btnCloze");
    const btnFocus = document.getElementById("btnFocus");

    if (btnTheme) btnTheme.textContent = state.dark ? "☀️ 浅色" : "🌙 夜间";
    if (btnCloze) {
      btnCloze.classList.toggle("cloze-active", !!state.cloze);
      btnCloze.textContent = state.cloze ? "👁️ 退出遮罩" : "🧠 闭卷遮罩";
    }
    if (btnFocus) {
      btnFocus.classList.toggle("active", !!state.focus);
      btnFocus.textContent = state.focus ? "📌 全部内容" : "⚡ 只看重点";
    }
  }

  function closeDrawer() {
    const sb = document.getElementById("sidebar");
    const ov = document.getElementById("sidebarOverlay");
    if (sb) sb.classList.remove("open");
    if (ov) ov.classList.remove("show");
  }

  function updateMasteryUI() {
    let q24Done = 0;
    const q24Cards = document.querySelectorAll(".q24-card");
    q24Cards.forEach((card) => {
      const id = card.dataset.cardId;
      const isM = !!state.masteredCards[id];
      card.classList.toggle("mastered", isM);
      const btn = card.querySelector(".master-btn");
      if (btn) btn.textContent = isM ? "✓ 已背熟" : "标记已背熟";
      if (isM) q24Done++;
    });
    const q24Stat = document.getElementById("q24Stat");
    if (q24Stat) q24Stat.textContent = `已背熟 ${q24Done} / ${q24Cards.length} 题`;

    let quizDone = 0;
    const quizCards = document.querySelectorAll(".quiz-item");
    quizCards.forEach((card) => {
      const id = card.dataset.cardId;
      const isM = !!state.masteredCards[id];
      card.classList.toggle("mastered", isM);
      const btn = card.querySelector(".quiz-master-btn");
      if (btn) btn.textContent = isM ? "✓ 已掌握" : "标记已掌握";
      if (isM) quizDone++;
    });
    const quizStat = document.getElementById("quizStat");
    if (quizStat) quizStat.textContent = `已掌握 ${quizDone} / ${quizCards.length} 题`;
  }

  function renderMath() {
    if (typeof renderMathInElement === "function") {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Render KaTeX synchronously first
    renderMath();

    // 2. Restore state
    applyModes();
    document.querySelectorAll(".nav-item").forEach((item) => {
      const id = item.dataset.target;
      const cb = item.querySelector('input[type="checkbox"]');
      if (cb) {
        cb.checked = !!state.doneModules[id];
        cb.addEventListener("click", (e) => e.stopPropagation());
        cb.addEventListener("change", () => {
          state.doneModules[id] = cb.checked;
          saveState();
          updateProgress();
        });
      }
      item.addEventListener("click", () => switchModule(id, true));
    });
    updateProgress();
    updateMasteryUI();

    // Support URL hash jump e.g. #mod3 or #sec-1-2
    const hashId = (location.hash || "").replace("#", "");
    if (moduleIds.includes(hashId)) {
      switchModule(hashId, false);
    } else if (hashId) {
      const targetEl = document.getElementById(hashId);
      const parentMod = targetEl?.closest(".module-section");
      switchModule(parentMod ? parentMod.id : state.activeModule, false);
      if (targetEl) setTimeout(() => targetEl.scrollIntoView({ behavior: "smooth" }), 60);
    } else {
      switchModule(state.activeModule, false);
    }

    // 3. Topbar buttons
    document.getElementById("btnMenu")?.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.toggle("open");
      document.getElementById("sidebarOverlay")?.classList.toggle("show");
    });
    document.getElementById("sidebarOverlay")?.addEventListener("click", closeDrawer);

    document.getElementById("btnCloze")?.addEventListener("click", () => {
      state.cloze = !state.cloze;
      if (!state.cloze) {
        document.querySelectorAll(".revealed").forEach((el) => el.classList.remove("revealed"));
      }
      saveState();
      applyModes();
    });

    document.getElementById("btnFocus")?.addEventListener("click", () => {
      state.focus = !state.focus;
      saveState();
      applyModes();
    });

    document.getElementById("btnTheme")?.addEventListener("click", () => {
      state.dark = !state.dark;
      saveState();
      applyModes();
    });

    let allExpanded = false;
    document.getElementById("btnToggleSolutions")?.addEventListener("click", function () {
      allExpanded = !allExpanded;
      const activeSec = document.querySelector(".module-section.active");
      const scope = activeSec || document;
      scope.querySelectorAll("details.solution").forEach((d) => {
        d.open = allExpanded;
      });
      this.textContent = allExpanded ? "📂 折叠解析" : "📖 展开解析";
    });

    // 4. Pager
    document.getElementById("btnPrevMod")?.addEventListener("click", function () {
      if (this.dataset.target) switchModule(this.dataset.target, true);
    });
    document.getElementById("btnNextMod")?.addEventListener("click", function () {
      if (this.dataset.target) switchModule(this.dataset.target, true);
    });

    // 5. Click-to-reveal in Cloze Mode
    document.body.addEventListener("click", (e) => {
      if (!state.cloze) return;
      const target = e.target.closest("mark.kw, .cloze");
      if (target) {
        target.classList.toggle("revealed");
      }
    });

    // 6. Q24 Mastery & Filter
    document.querySelectorAll(".master-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".q24-card");
        const id = card.dataset.cardId;
        state.masteredCards[id] = !state.masteredCards[id];
        saveState();
        updateMasteryUI();
      });
    });

    let hideMasteredQ24 = false;
    document.getElementById("btnFilterQ24")?.addEventListener("click", function () {
      hideMasteredQ24 = !hideMasteredQ24;
      this.classList.toggle("active", hideMasteredQ24);
      this.textContent = hideMasteredQ24 ? "显示全部 24 题" : "仅看未背熟题";
      document.querySelectorAll(".q24-card").forEach((c) => {
        c.style.display = hideMasteredQ24 && c.classList.contains("mastered") ? "none" : "";
      });
    });

    document.getElementById("btnRevealAllQ24")?.addEventListener("click", () => {
      document.querySelectorAll("#mod6 mark.kw, #mod6 .cloze").forEach((el) => el.classList.add("revealed"));
    });
    document.getElementById("btnHideAllQ24")?.addEventListener("click", () => {
      if (!state.cloze) {
        state.cloze = true;
        saveState();
        applyModes();
      }
      document.querySelectorAll("#mod6 mark.kw, #mod6 .cloze").forEach((el) => el.classList.remove("revealed"));
    });

    // 7. Quiz 45 Reveal & Filter
    document.querySelectorAll(".quiz-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".quiz-item");
        item.classList.toggle("open");
        btn.textContent = item.classList.contains("open") ? "隐藏答案" : "揭晓答案";
      });
    });
    document.querySelectorAll(".quiz-master-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".quiz-item");
        const id = item.dataset.cardId;
        state.masteredCards[id] = !state.masteredCards[id];
        saveState();
        updateMasteryUI();
      });
    });

    let hideMasteredQuiz = false;
    document.getElementById("btnFilterQuiz")?.addEventListener("click", function () {
      hideMasteredQuiz = !hideMasteredQuiz;
      this.classList.toggle("active", hideMasteredQuiz);
      this.textContent = hideMasteredQuiz ? "显示全部 45 题" : "仅看未掌握题";
      document.querySelectorAll(".quiz-item").forEach((c) => {
        c.style.display = hideMasteredQuiz && c.classList.contains("mastered") ? "none" : "";
      });
    });
    document.getElementById("btnOpenAllQuiz")?.addEventListener("click", () => {
      document.querySelectorAll(".quiz-item").forEach((item) => {
        item.classList.add("open");
        const b = item.querySelector(".quiz-toggle-btn");
        if (b) b.textContent = "隐藏答案";
      });
    });
    document.getElementById("btnCloseAllQuiz")?.addEventListener("click", () => {
      document.querySelectorAll(".quiz-item").forEach((item) => {
        item.classList.remove("open");
        const b = item.querySelector(".quiz-toggle-btn");
        if (b) b.textContent = "揭晓答案";
      });
    });
  });
})();
