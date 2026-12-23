/* ==========================================================================
   HussHuss Detector — Modular Application Logic
   Created by Hemanth
   Sections:
     1. Constants & Default Data
     2. Application State & Persistence
     3. Scoring & Fallacy Detection Logic
     4. DOM Rendering Helpers
     5. Effects & Event Handlers
     6. Initialization
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Constants & Default Data
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'husshuss_detector_state_v1';
  const HISTORY_STORAGE_KEY = 'husshuss_detector_history_v1';
  const GAUGE_ARC_LENGTH = 270.18;

  const MODE_LABELS = {
    sweat: '💦 Sweat Radar',
    chat: '💬 Chat Decoder',
    footprint: '💻 Footprint Audit',
  };

  const DEFAULT_TEAM = [
    {
      id: 'you',
      name: 'You (Inventor)',
      avatar: '🛠️',
      avatarBg: '#e0f4ff',
      researchTabs: 6,
      aiProductive: 4,
      aiCopyPaste: 0,
      commits: 5,
      hussCount: 0,
    },
    {
      id: 'nobita',
      name: 'Teammate 1 (Nobita-mode)',
      avatar: '😴',
      avatarBg: '#fff0f4',
      researchTabs: 2,
      aiProductive: 1,
      aiCopyPaste: 2,
      commits: 1,
      hussCount: 1,
    },
    {
      id: 'shizuka',
      name: 'Teammate 2 (Shizuka-sync)',
      avatar: '✨',
      avatarBg: '#fff6cc',
      researchTabs: 5,
      aiProductive: 4,
      aiCopyPaste: 0,
      commits: 4,
      hussCount: 0,
    },
    {
      id: 'suneo',
      name: 'Teammate 3 (Suneo-flex)',
      avatar: '🦊',
      avatarBg: '#f3e8ff',
      researchTabs: 8,
      aiProductive: 1,
      aiCopyPaste: 2,
      commits: 2,
      hussCount: 1,
    },
  ];

  const CLASSIC_EXCUSES = [
    'Bro I spent 4 hours researching architecture, just didn\'t push yet.',
    'My VS Code crashed and wiped my local branch right before the meet!',
    'I\'m refactoring the folder structure right now so it\'ll be cleaner.',
    'Trust me bro, it works on my machine — I\'ll screen share tomorrow.',
    'Almost done! Just tweaking one tiny CSS margin and then final testing.',
    'I had 37 tabs open reading docs, my brain is basically compiling the solution.',
    'Sorry my mic and cam broke simultaneously, I\'ll update after dinner.',
    'I asked AI to optimize everything, just waiting to integrate it into main.',
  ];

  const RANK_STICKERS = [
    { label: '👑 Dorayaki MVP', className: 'sticker-1' },
    { label: '⚡ Gadget Builder', className: 'sticker-2' },
    { label: '💤 Nobita Napper', className: 'sticker-3' },
    { label: '🎭 Chief LARPer', className: 'sticker-4' },
  ];

  // Keyword heuristics for Mode 2: Group Chat Fallacy Decoder
  const FALLACY_RULES = [
    {
      pattern: /(didn'?t push|not pushed|local branch|push later|push tomorrow|wiped|crashed)/i,
      points: 26,
      flag: 'Phantom Commit Fallacy: claims work exists only on an unpushed local machine.',
      tone: 'danger',
    },
    {
      pattern: /(researching|architecture|reading docs|brainstorm|tabs? open|planning|figuring out)/i,
      points: 18,
      flag: 'Analysis Paralysis Shield: hiding zero deliverables behind "deep research."',
      tone: 'warn',
    },
    {
      pattern: /(refactor|folder structure|reorganiz|clean(?:ing)? up code|renam(?:e|ing))/i,
      points: 20,
      flag: 'Productivity Theater: shuffling folders to sound busy instead of shipping features.',
      tone: 'warn',
    },
    {
      pattern: /(almost done|nearly done|99%|just tweaking|one tiny|soon|tomorrow|after dinner|tonight)/i,
      points: 18,
      flag: 'Perpetual "Almost Done" Loop: vague ETA with no verifiable milestone.',
      tone: 'warn',
    },
    {
      pattern: /(works on my machine|trust me bro|promise|bro i swear|genuinely)/i,
      points: 22,
      flag: 'Appeal to Vibes ("Trust Me Bro"): confidence high, screenshots zero.',
      tone: 'danger',
    },
    {
      pattern: /(wifi|mic|cam(?:era)?|battery|power cut|laptop|vs ?code|windows update|internet)/i,
      points: 20,
      flag: 'Hardware Scapegoat: blaming innocent tech gadgets for missed deliverables.',
      tone: 'danger',
    },
    {
      pattern: /(ai|chatgpt|claude|gemini|copilot).*(everything|whole|fix|optimize|generate)/i,
      points: 16,
      flag: 'Copy-Paste Gamble: delegating core logic to AI without verifying output.',
      tone: 'warn',
    },
  ];

  // Evidence phrases that LOWER the Huss score in Mode 2
  const RECEIPT_RULES = [
    {
      pattern: /(pr\s*#?\d+|pull request|merged|pushed|commit|deployed|live link|vercel|netlify|github)/i,
      points: -26,
      flag: 'Real Receipt Found: mentions an actual PR, commit, or live deployment!',
    },
    {
      pattern: /(test(?:s|ed)? passing|unit test|screenshot|demo video|fixed bug|resolved issue)/i,
      points: -20,
      flag: 'Solid Verification: includes concrete testing or visual proof.',
    },
  ];

  /* ------------------------------------------------------------------------
     2. Application State & Persistence
     ------------------------------------------------------------------------ */
  const cloneDefaultTeam = () => DEFAULT_TEAM.map((m) => ({ ...m }));

  function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.team) && parsed.team.length === 4) {
          return {
            team: parsed.team.map((m, idx) => ({
              id: m.id || DEFAULT_TEAM[idx].id,
              name: typeof m.name === 'string' && m.name.trim() ? m.name.trim() : DEFAULT_TEAM[idx].name,
              avatar: m.avatar || DEFAULT_TEAM[idx].avatar,
              avatarBg: m.avatarBg || DEFAULT_TEAM[idx].avatarBg,
              researchTabs: clampNonNegInt(m.researchTabs),
              aiProductive: clampNonNegInt(m.aiProductive),
              aiCopyPaste: clampNonNegInt(m.aiCopyPaste),
              commits: clampNonNegInt(m.commits),
              hussCount: clampNonNegInt(m.hussCount),
            })),
            selectedMemberId: parsed.selectedMemberId || parsed.team[0].id,
          };
        }
      }
    } catch (_) {
      // Ignore storage errors (e.g., private mode / blocked file:// storage)
    }
    return {
      team: cloneDefaultTeam(),
      selectedMemberId: 'nobita',
    };
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry) =>
          entry &&
          typeof entry.memberName === 'string' &&
          typeof entry.score === 'number' &&
          typeof entry.timestamp === 'string'
      );
    } catch (_) {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    } catch (_) {
      // Safe no-op if storage unavailable
    }
  }

  const persisted = loadInitialState();

  const state = {
    team: persisted.team,
    selectedMemberId: persisted.selectedMemberId,
    activeMode: 'sweat',
    excuseIndex: 0,
    isScanning: false,
    lastScan: null, // { memberId, memberName, mode, score, verdict, flags, reply }
    history: loadHistory(),
    audit: {
      researchTabs: 8,
      aiCopyPaste: 5,
      aiThinking: 2,
      gitCommits: 1,
    },
    flashMemberId: null,
  };

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          team: state.team,
          selectedMemberId: state.selectedMemberId,
        })
      );
    } catch (_) {
      // Safe no-op if storage unavailable
    }
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function clampNonNegInt(val) {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
  }

  function getSelectedMember() {
    return state.team.find((m) => m.id === state.selectedMemberId) || state.team[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* ------------------------------------------------------------------------
     3. Scoring & Fallacy Detection Logic
     ------------------------------------------------------------------------ */

  /**
   * Computes a teammate's Net Hustle Score (0–100).
   * - Research Tabs: +2.5 each (capped at +20)
   * - Productive AI Chat Analysis: +3 each (capped at +18)
   * - Blind Copy-Paste AI: -4 each (penalizes lazy copy-pasting)
   * - Real Commits / Tasks: +8 each (highest positive boost)
   * - Huss / Fake Excuses: -12 each (major deduction)
   */
  function calculateNetHustleScore(member) {
    const base = 25;
    const researchBoost = Math.min(20, member.researchTabs * 2.5);
    const aiBoost = Math.min(18, member.aiProductive * 3);
    const copyPastePenalty = member.aiCopyPaste * 4;
    const commitBoost = member.commits * 8;
    const hussPenalty = member.hussCount * 12;

    const raw = base + researchBoost + aiBoost + commitBoost - copyPastePenalty - hussPenalty;
    return Math.round(clamp(raw, 0, 100));
  }

  function getSortedTeam() {
    return [...state.team]
      .map((member) => ({
        ...member,
        netScore: calculateNetHustleScore(member),
      }))
      .sort((a, b) => {
        if (b.netScore !== a.netScore) return b.netScore - a.netScore;
        if (b.commits !== a.commits) return b.commits - a.commits;
        return a.hussCount - b.hussCount;
      });
  }

  function getVerdictMeta(score) {
    if (score <= 30) {
      return {
        tier: 'good',
        badge: '🌟 Certified Dorayaki Hustler',
        badgeClass: 'verdict-good',
        note: 'Golden Bell barely chimed — receipts look genuinely solid!',
        sfx: 'Poro-ron! ✨',
        isAlert: false,
      };
    }
    if (score <= 65) {
      return {
        tier: 'sus',
        badge: '🎭 Sus LARPing Detected',
        badgeClass: 'verdict-sus',
        note: 'Time-Furoshiki sensors detect mild excuse energy. Ask for a quick peek at the repo!',
        sfx: 'Bzzzt-sus! 🎭',
        isAlert: false,
      };
    }
    return {
      tier: 'bluff',
      badge: '🚨 LARP Alert! Gian-Level Bluff!',
      badgeClass: 'verdict-bluff',
      note: 'Emergency! Collar Bell is ringing nonstop — maximum theatrical bluffing detected!',
      sfx: 'Krin-KRING!! 🚨',
      isAlert: true,
    };
  }

  function analyzeSweatMode() {
    const sweat = Number(els.sweatSlider.value); // 0–100
    const eyes = Number(els.eyeDartSlider.value); // 0–10
    const camOff = Number(els.camOffSlider.value); // 0–10

    const rawScore = sweat * 0.45 + eyes * 3.2 + camOff * 3.3;
    const score = Math.round(clamp(rawScore, 0, 100));
    const flags = [];

    if (sweat >= 65) {
      flags.push({
        text: `Forehead Flood (${sweat}%): Sweat levels spiking right when standup reached their task.`,
        tone: 'danger',
      });
    } else if (sweat >= 35) {
      flags.push({
        text: `Mild Standup Glow (${sweat}%): Slightly warm under the "did you push?" spotlight.`,
        tone: 'warn',
      });
    }

    if (eyes >= 6) {
      flags.push({
        text: `Rapid Eye-Darting (${eyes}/10): Quietly hunting for a believable tab to share.`,
        tone: 'danger',
      });
    } else if (eyes >= 3) {
      flags.push({
        text: `Sideways Glance Pattern (${eyes}/10): Periodic peeks toward the mute button.`,
        tone: 'warn',
      });
    }

    if (camOff >= 4) {
      flags.push({
        text: `Stealth Mode Activated (${camOff}x): Suspiciously high streak of "bad wifi" camera excuses.`,
        tone: 'danger',
      });
    } else if (camOff >= 2) {
      flags.push({
        text: `Camera Shyness (${camOff}x): Turning video off during accountability checkpoints.`,
        tone: 'warn',
      });
    }

    if (flags.length === 0) {
      flags.push({
        text: 'Calm & Collected Posture: Steady eye contact and cool forehead readings.',
        tone: 'good',
      });
      flags.push({
        text: 'Open Camera Vibes: Ready to share screen with zero hesitation.',
        tone: 'good',
      });
    } else if (flags.length === 1 && score > 30) {
      flags.push({
        text: 'Micro-Pause Detected: 2.3-second freeze before saying "yeah, mostly done!"',
        tone: 'warn',
      });
    }

    return { score, flags: flags.slice(0, 3) };
  }

  function analyzeChatMode() {
    const text = els.excuseInput.value.trim();

    if (!text) {
      return {
        score: 52,
        flags: [
          {
            text: 'Radio Silence Fallacy: Blank message submitted — suspiciously mysterious!',
            tone: 'warn',
          },
          {
            text: 'Tip: Paste a real chat excuse or hit "Load Classic LARP Excuse" above.',
            tone: 'warn',
          },
        ],
      };
    }

    let score = 22; // gentle baseline for any unverified text update
    const flags = [];

    for (const rule of FALLACY_RULES) {
      if (rule.pattern.test(text)) {
        score += rule.points;
        flags.push({ text: rule.flag, tone: rule.tone });
      }
    }

    for (const receipt of RECEIPT_RULES) {
      if (receipt.pattern.test(text)) {
        score += receipt.points;
        flags.push({ text: receipt.flag, tone: 'good' });
      }
    }

    // Extra nuance: short vague updates with no link or number
    const hasLinkOrNumber = /(https?:\/\/|\d+|#\d+)/i.test(text);
    if (!hasLinkOrNumber && text.length < 75 && score >= 20) {
      score += 12;
      flags.push({
        text: 'Zero Metrics / No Link: No ticket number, branch name, or timestamp included.',
        tone: 'warn',
      });
    }

    // Ensure at least 2 helpful findings
    if (flags.length === 0) {
      flags.push({
        text: 'Clean Tone Check: No obvious excuse clichés spotted in this message.',
        tone: 'good',
      });
      flags.push({
        text: 'Follow-Up Suggestion: Attach a quick screenshot or commit link for 100% Dorayaki status.',
        tone: 'good',
      });
    } else if (flags.length === 1 && score > 30) {
      flags.push({
        text: 'Low Verifiability: Statement sounds plausible but needs a quick git link to confirm.',
        tone: 'warn',
      });
    }

    return {
      score: Math.round(clamp(score, 4, 98)),
      flags: flags.slice(0, 3),
    };
  }

  function analyzeFootprintMode() {
    const { researchTabs, aiCopyPaste, aiThinking, gitCommits } = state.audit;

    let score = 15;
    const flags = [];

    // Tabs without commits = productivity theater
    if (researchTabs >= 10 && gitCommits <= 1) {
      score += 28;
      flags.push({
        text: `Tab-Hoarding Mirage: ${researchTabs} research tabs open but only ${gitCommits} commit pushed!`,
        tone: 'danger',
      });
    } else if (researchTabs >= 6 && gitCommits <= 2) {
      score += 16;
      flags.push({
        text: `Heavy Browsing Ratio: ${researchTabs} tabs vs ${gitCommits} commit(s) — time to convert reading into code.`,
        tone: 'warn',
      });
    }

    // Blind AI copy-paste vs thinking ratio
    if (aiCopyPaste > aiThinking + 2) {
      score += 34;
      flags.push({
        text: `Copy-Paste Overload: ${aiCopyPaste} blind AI prompts vs only ${aiThinking} thinking prompt(s).`,
        tone: 'danger',
      });
    } else if (aiCopyPaste >= 3) {
      score += 18;
      flags.push({
        text: `AI Shortcut Habit: ${aiCopyPaste} copy-paste prompts flagged — double-check you understand the code!`,
        tone: 'warn',
      });
    }

    // Commits balance everything out strongly
    score += aiCopyPaste * 4 - aiThinking * 3 - gitCommits * 10;

    if (gitCommits === 0) {
      score += 24;
      flags.push({
        text: 'Zero Verified Commits: Repo is completely quiet — Gadget #404 wants receipts!',
        tone: 'danger',
      });
    } else if (gitCommits >= 4) {
      flags.push({
        text: `Strong Commit Streak (${gitCommits} pushed): Concrete code beating all LARP allegations!`,
        tone: 'good',
      });
    }

    if (aiThinking >= 3 && aiThinking >= aiCopyPaste) {
      flags.push({
        text: `Smart AI Collaboration: ${aiThinking} real-thinking prompts used for learning & debugging.`,
        tone: 'good',
      });
    }

    if (flags.length === 0) {
      flags.push({
        text: 'Balanced Digital Footprint: Healthy mix of research, AI guidance, and shipped commits.',
        tone: 'good',
      });
      flags.push({
        text: 'Steady Momentum: Keep pushing bite-sized commits so the whole squad stays synced!',
        tone: 'good',
      });
    }

    return {
      score: Math.round(clamp(score, 2, 99)),
      flags: flags.slice(0, 3),
    };
  }

  function buildDiplomaticReply(memberName, mode, tier) {
    const shortName = memberName.split('(')[0].trim() || memberName;

    if (tier === 'good') {
      return `Awesome work ${shortName}! ✨ Everything looks super solid and well-documented. Ready for our next mini-milestone whenever you are—dorayaki break earned! 🥞`;
    }
    if (tier === 'sus') {
      if (mode === 'chat') {
        return `Hey ${shortName}! Love the momentum 🙌 Whenever you get 2 mins, could you push your current WIP branch or drop a quick screenshot so we can stay synced? No rush, just want to help unblock anything early! ✨`;
      }
      if (mode === 'footprint') {
        return `Hey ${shortName}! Looks like you've been deep in research 📚 Want to pair for 10 mins and turn one of those tabs into a quick starter commit together? Teamwork boost! 🚀`;
      }
      return `Hey ${shortName}! Hope the setup/wifi is behaving today 💙 When you're free, drop a tiny 2-line update or draft PR so the team knows how we can pitch in!`;
    }

    // Bluff tier (66–100%)
    if (mode === 'chat') {
      return `Hey ${shortName}! Totally feel you on tech drama 😅 Just so we don't fall behind on the deadline, let's hop on a quick 10-min call today and push even a tiny working skeleton together! We've got this! 💪🔔`;
    }
    if (mode === 'footprint') {
      return `Hey ${shortName}! Let's pause the tab marathon for a bit and ship one small real commit first so our repo stays healthy 🚀 Happy to review your AI-generated snippet with you so we both understand it 100%!`;
    }
    return `Hey ${shortName}! No stress if today's standup felt hectic 🌟 Let's pick one tiny concrete task you can push before tonight and keep cameras optional until it's done—rooting for you! ✨`;
  }

  /* ------------------------------------------------------------------------
     4. DOM References & Rendering Helpers
     ------------------------------------------------------------------------ */
  const els = {
    headerBellEmblem: document.getElementById('headerBellEmblem'),
    sfxPopLayer: document.getElementById('sfxPopLayer'),
    toast: document.getElementById('toast'),

    teammateSelect: document.getElementById('teammateSelect'),
    targetSelectRow: document.getElementById('targetSelectRow'),
    targetEditRow: document.getElementById('targetEditRow'),
    editNameBtn: document.getElementById('editNameBtn'),
    editNameInput: document.getElementById('editNameInput'),
    saveNameBtn: document.getElementById('saveNameBtn'),
    cancelNameBtn: document.getElementById('cancelNameBtn'),

    modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
    modePanels: {
      sweat: document.getElementById('panel-sweat'),
      chat: document.getElementById('panel-chat'),
      footprint: document.getElementById('panel-footprint'),
    },

    sweatSlider: document.getElementById('sweatSlider'),
    eyeDartSlider: document.getElementById('eyeDartSlider'),
    camOffSlider: document.getElementById('camOffSlider'),
    sweatValue: document.getElementById('sweatValue'),
    eyeDartValue: document.getElementById('eyeDartValue'),
    camOffValue: document.getElementById('camOffValue'),

    excuseInput: document.getElementById('excuseInput'),
    loadExcuseBtn: document.getElementById('loadExcuseBtn'),
    clearExcuseBtn: document.getElementById('clearExcuseBtn'),
    excuseCycleHint: document.getElementById('excuseCycleHint'),

    auditResearchTabs: document.getElementById('auditResearchTabs'),
    auditAiCopyPaste: document.getElementById('auditAiCopyPaste'),
    auditAiThinking: document.getElementById('auditAiThinking'),
    auditGitCommits: document.getElementById('auditGitCommits'),

    runScanBtn: document.getElementById('runScanBtn'),
    scanProgressWrap: document.getElementById('scanProgressWrap'),
    scanFill: document.getElementById('scanFill'),
    scanPocketRunner: document.getElementById('scanPocketRunner'),

    scanResultBox: document.getElementById('scanResultBox'),
    gaugeArc: document.getElementById('gaugeArc'),
    gaugePercentText: document.getElementById('gaugePercentText'),
    resultTargetName: document.getElementById('resultTargetName'),
    verdictBadge: document.getElementById('verdictBadge'),
    verdictNote: document.getElementById('verdictNote'),
    flagsHeading: document.getElementById('flagsHeading'),
    flagsList: document.getElementById('flagsList'),
    diplomaticReply: document.getElementById('diplomaticReply'),
    copyReplyBtn: document.getElementById('copyReplyBtn'),

    logScanBtn: document.getElementById('logScanBtn'),
    resetTeamBtn: document.getElementById('resetTeamBtn'),
    leaderboardList: document.getElementById('leaderboardList'),

    historyCountBadge: document.getElementById('historyCountBadge'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    historyEmptyState: document.getElementById('historyEmptyState'),
    historyList: document.getElementById('historyList'),
  };

  function renderTeammateSelect() {
    els.teammateSelect.innerHTML = '';
    for (const member of state.team) {
      const opt = document.createElement('option');
      opt.value = member.id;
      opt.textContent = `${member.avatar} ${member.name}`;
      if (member.id === state.selectedMemberId) {
        opt.selected = true;
      }
      els.teammateSelect.appendChild(opt);
    }
  }

  function updateSliderReadouts() {
    const sweat = Number(els.sweatSlider.value);
    const eyes = Number(els.eyeDartSlider.value);
    const camOff = Number(els.camOffSlider.value);

    els.sweatValue.textContent = `${sweat}%`;
    els.eyeDartValue.textContent = `${eyes} / 10`;
    els.camOffValue.textContent = `${camOff} ${camOff === 1 ? 'excuse' : 'excuses'}`;
  }

  function updateAuditReadouts() {
    els.auditResearchTabs.textContent = String(state.audit.researchTabs);
    els.auditAiCopyPaste.textContent = String(state.audit.aiCopyPaste);
    els.auditAiThinking.textContent = String(state.audit.aiThinking);
    els.auditGitCommits.textContent = String(state.audit.gitCommits);
  }

  function renderScanResult(scan) {
    els.scanResultBox.classList.remove('is-hidden');

    // Animate SVG semicircle arc & counter
    const offset = GAUGE_ARC_LENGTH * (1 - scan.score / 100);
    els.gaugeArc.style.strokeDashoffset = String(GAUGE_ARC_LENGTH);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.gaugeArc.style.strokeDashoffset = String(offset);
      });
    });

    animateNumber(els.gaugePercentText, 0, scan.score, 680, '%');

    els.resultTargetName.textContent = scan.memberName;
    els.verdictBadge.textContent = scan.verdict.badge;
    els.verdictBadge.className = `verdict-badge ${scan.verdict.badgeClass}`;
    els.verdictNote.textContent = scan.verdict.note;

    els.flagsHeading.textContent =
      scan.verdict.tier === 'good'
        ? '🌟 Verified Hustle Signals'
        : '🔎 Detected Red Flags & Fallacies';

    els.flagsList.innerHTML = '';
    for (const item of scan.flags) {
      const li = document.createElement('li');
      const toneClass =
        item.tone === 'danger'
          ? 'flag-danger'
          : item.tone === 'warn'
          ? 'flag-warn'
          : 'flag-good';
      li.className = toneClass;
      li.textContent = `${item.tone === 'good' ? '✅' : item.tone === 'danger' ? '🚨' : '⚠️'} ${item.text}`;
      els.flagsList.appendChild(li);
    }

    els.diplomaticReply.textContent = scan.reply;
    els.copyReplyBtn.textContent = '📋 Copy Cute Diplomatic Reply';
  }

  function renderLeaderboard() {
    const ranked = getSortedTeam();
    els.leaderboardList.innerHTML = '';

    ranked.forEach((member, idx) => {
      const rank = idx + 1;
      const sticker = RANK_STICKERS[idx] || RANK_STICKERS[RANK_STICKERS.length - 1];
      const card = document.createElement('article');
      card.className = `member-card rank-${rank}${state.flashMemberId === member.id ? ' is-flash' : ''}`;
      card.dataset.memberId = member.id;

      const aiPenaltyText =
        member.aiCopyPaste > 0
          ? `<span class="ai-penalty-tag">Copy-paste: ${member.aiCopyPaste} (−${member.aiCopyPaste * 4})</span>`
          : `<span class="ai-clean-tag">No blind paste! ✨</span>`;

      card.innerHTML = `
        <div class="member-top">
          <div class="member-identity">
            <span class="rank-num" aria-label="Rank ${rank}">#${rank}</span>
            <span class="member-avatar" style="background:${escapeHtml(member.avatarBg)}" aria-hidden="true">${escapeHtml(member.avatar)}</span>
            <div class="member-name-wrap">
              <span class="member-name" title="${escapeHtml(member.name)}">${escapeHtml(member.name)}</span>
              <span class="rank-sticker ${sticker.className}">${sticker.label}</span>
            </div>
          </div>
          <div class="score-pill-wrap">
            <div class="net-score">${member.netScore}</div>
            <div class="score-sub">Hustle / 100</div>
          </div>
        </div>

        <div class="member-bar-track" role="progressbar" aria-valuenow="${member.netScore}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(member.name)} hustle score">
          <div class="member-bar-fill" style="width:${member.netScore}%"></div>
        </div>

        <div class="metrics-grid">
          <div class="metric-pill">
            <span class="metric-label">📚 Tabs</span>
            <span class="metric-stepper">
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="researchTabs" data-delta="-1" aria-label="Decrease research tabs for ${escapeHtml(member.name)}">−</button>
              <span class="metric-count">${member.researchTabs}</span>
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="researchTabs" data-delta="1" aria-label="Increase research tabs for ${escapeHtml(member.name)}">+</button>
            </span>
          </div>

          <div class="metric-pill">
            <span class="metric-label">🤖 AI Chat</span>
            <span class="metric-stepper">
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="aiProductive" data-delta="-1" aria-label="Decrease productive AI chats for ${escapeHtml(member.name)}">−</button>
              <span class="metric-count">${member.aiProductive}</span>
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="aiProductive" data-delta="1" aria-label="Increase productive AI chats for ${escapeHtml(member.name)}">+</button>
            </span>
          </div>

          <div class="metric-pill is-commit">
            <span class="metric-label">🚀 Commits</span>
            <span class="metric-stepper">
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="commits" data-delta="-1" aria-label="Decrease real commits for ${escapeHtml(member.name)}">−</button>
              <span class="metric-count">${member.commits}</span>
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="commits" data-delta="1" aria-label="Increase real commits for ${escapeHtml(member.name)}">+</button>
            </span>
          </div>

          <div class="metric-pill is-huss">
            <span class="metric-label">🤥 LARP</span>
            <span class="metric-stepper">
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="hussCount" data-delta="-1" aria-label="Decrease fake excuses for ${escapeHtml(member.name)}">−</button>
              <span class="metric-count">${member.hussCount}</span>
              <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="hussCount" data-delta="1" aria-label="Increase fake excuses for ${escapeHtml(member.name)}">+</button>
            </span>
          </div>
        </div>

        <div class="ai-style-row">
          <span>${aiPenaltyText}</span>
          <span class="ai-style-controls">
            <span>📋 Paste:</span>
            <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="aiCopyPaste" data-delta="-1" aria-label="Decrease blind copy-paste AI penalty for ${escapeHtml(member.name)}">−</button>
            <strong class="metric-count">${member.aiCopyPaste}</strong>
            <button type="button" class="mini-btn" data-id="${escapeHtml(member.id)}" data-field="aiCopyPaste" data-delta="1" aria-label="Increase blind copy-paste AI penalty for ${escapeHtml(member.name)}">+</button>
          </span>
        </div>
      `;

      els.leaderboardList.appendChild(card);
    });

    if (state.flashMemberId) {
      const clearId = state.flashMemberId;
      window.setTimeout(() => {
        if (state.flashMemberId === clearId) {
          state.flashMemberId = null;
        }
      }, 950);
    }
  }

  function buildExcuseSnippet(mode) {
    if (mode === 'sweat') {
      const sweat = Number(els.sweatSlider.value);
      const eyes = Number(els.eyeDartSlider.value);
      const camOff = Number(els.camOffSlider.value);
      return `Sweat ${sweat}% • Eye-darting ${eyes}/10 • Cam-off ${camOff}x`;
    }
    if (mode === 'chat') {
      const raw = els.excuseInput.value.trim().replace(/\s+/g, ' ');
      if (!raw) {
        return '(Empty message — radio silence excuse!)';
      }
      const maxLen = 120;
      return raw.length > maxLen ? `"${raw.slice(0, maxLen).trim()}…"` : `"${raw}"`;
    }
    const { researchTabs, aiCopyPaste, aiThinking, gitCommits } = state.audit;
    return `${researchTabs} tabs • ${aiCopyPaste} paste AI • ${aiThinking} think AI • ${gitCommits} commit${gitCommits === 1 ? '' : 's'}`;
  }

  function formatReceiptTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    try {
      return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch (_) {
      return date.toLocaleString();
    }
  }

  function renderHistory() {
    const count = state.history.length;
    els.historyCountBadge.textContent = String(count);
    els.clearHistoryBtn.disabled = count === 0;

    if (count === 0) {
      els.historyEmptyState.classList.remove('is-hidden');
      els.historyList.innerHTML = '';
      return;
    }

    els.historyEmptyState.classList.add('is-hidden');
    els.historyList.innerHTML = '';

    for (const entry of state.history) {
      const tier =
        entry.tier === 'good' || entry.tier === 'sus' || entry.tier === 'bluff'
          ? entry.tier
          : entry.score <= 30
          ? 'good'
          : entry.score <= 65
          ? 'sus'
          : 'bluff';

      const card = document.createElement('article');
      card.className = `receipt-card tier-${tier}`;

      const modeLabel = MODE_LABELS[entry.mode] || '🔍 LARP Scan';
      const badgeEmoji = tier === 'good' ? '🌟' : tier === 'sus' ? '🎭' : '🚨';

      card.innerHTML = `
        <div class="receipt-top">
          <div class="receipt-who">
            <span class="receipt-name">${escapeHtml(entry.memberName)}</span>
            <span class="receipt-mode-chip">${escapeHtml(modeLabel)}</span>
          </div>
          <span class="receipt-huss-badge tier-${tier}">${badgeEmoji} ${entry.score}% LARP</span>
        </div>
        <p class="receipt-snippet">${escapeHtml(entry.snippet || '')}</p>
        <div class="receipt-meta">
          <span>${escapeHtml(entry.verdictLabel || '')}</span>
          <span>🕒 ${escapeHtml(formatReceiptTimestamp(entry.timestamp))}</span>
        </div>
      `;

      els.historyList.appendChild(card);
    }
  }

  function animateNumber(el, from, to, duration, suffix = '') {
    const start = performance.now();
    function tick(now) {
      const progress = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     5. Effects & Event Handlers
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2600);
  }

  function triggerSfxPop(text, isAlert = false) {
    const pop = document.createElement('div');
    pop.className = `sfx-pop${isAlert ? ' is-alert' : ''}`;
    pop.textContent = text;
    els.sfxPopLayer.innerHTML = '';
    els.sfxPopLayer.appendChild(pop);
    window.setTimeout(() => {
      pop.remove();
    }, 1300);
  }

  function ringHeaderBell() {
    els.headerBellEmblem.classList.remove('is-ringing');
    // Force reflow to restart animation cleanly
    void els.headerBellEmblem.offsetWidth;
    els.headerBellEmblem.classList.add('is-ringing');
  }

  function switchMode(mode) {
    if (!els.modePanels[mode]) return;
    state.activeMode = mode;

    els.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    Object.entries(els.modePanels).forEach(([key, panel]) => {
      const active = key === mode;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  function openInlineRename() {
    const member = getSelectedMember();
    els.editNameInput.value = member.name;
    els.targetSelectRow.classList.add('is-hidden');
    els.targetEditRow.classList.remove('is-hidden');
    els.editNameInput.focus();
    els.editNameInput.select();
  }

  function closeInlineRename() {
    els.targetEditRow.classList.add('is-hidden');
    els.targetSelectRow.classList.remove('is-hidden');
  }

  function saveInlineRename() {
    const newName = els.editNameInput.value.trim();
    if (!newName) {
      showToast('Please enter a cute teammate name first!');
      els.editNameInput.focus();
      return;
    }

    const member = getSelectedMember();
    member.name = newName;
    if (state.lastScan && state.lastScan.memberId === member.id) {
      state.lastScan.memberName = newName;
      els.resultTargetName.textContent = newName;
    }

    saveState();
    renderTeammateSelect();
    renderLeaderboard();
    closeInlineRename();
    showToast(`Renamed teammate to "${newName}"! ✨`);
  }

  function runScan() {
    if (state.isScanning) return;
    state.isScanning = true;

    const member = getSelectedMember();
    els.runScanBtn.disabled = true;
    els.scanResultBox.classList.add('is-hidden');
    els.scanProgressWrap.classList.remove('is-hidden');

    // Reset progress bar before animating to 100% over 1s
    els.scanFill.style.transition = 'none';
    els.scanPocketRunner.style.transition = 'none';
    els.scanFill.style.width = '0%';
    els.scanPocketRunner.style.left = '0%';
    void els.scanFill.offsetWidth;

    els.scanFill.style.transition = 'width 1s cubic-bezier(0.22, 0.85, 0.3, 1)';
    els.scanPocketRunner.style.transition = 'left 1s cubic-bezier(0.22, 0.85, 0.3, 1)';
    els.scanFill.style.width = '100%';
    els.scanPocketRunner.style.left = '96%';

    ringHeaderBell();

    window.setTimeout(() => {
      let analysis;
      if (state.activeMode === 'sweat') {
        analysis = analyzeSweatMode();
      } else if (state.activeMode === 'chat') {
        analysis = analyzeChatMode();
      } else {
        analysis = analyzeFootprintMode();
      }

      const verdict = getVerdictMeta(analysis.score);
      const reply = buildDiplomaticReply(member.name, state.activeMode, verdict.tier);
      const snippet = buildExcuseSnippet(state.activeMode);

      state.lastScan = {
        memberId: member.id,
        memberName: member.name,
        mode: state.activeMode,
        score: analysis.score,
        verdict,
        flags: analysis.flags,
        reply,
      };

      // Auto-log receipt to 4D Pocket Scan History & persist in localStorage
      state.history.unshift({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        memberName: member.name,
        mode: state.activeMode,
        snippet,
        score: analysis.score,
        tier: verdict.tier,
        verdictLabel: verdict.badge,
        timestamp: new Date().toISOString(),
      });
      saveHistory();
      renderHistory();

      els.scanProgressWrap.classList.add('is-hidden');
      renderScanResult(state.lastScan);
      triggerSfxPop(verdict.sfx, verdict.isAlert);

      els.runScanBtn.disabled = false;
      state.isScanning = false;
    }, 1020);
  }

  function logScanToLeaderboard() {
    if (!state.lastScan) {
      showToast('🔔 Run a scan first, then log the result!');
      return;
    }

    const member = state.team.find((m) => m.id === state.lastScan.memberId);
    if (!member) return;

    const { score, mode } = state.lastScan;
    let feedbackMsg = '';

    if (score >= 66) {
      member.hussCount += 2;
      feedbackMsg = `🚨 Logged +2 LARP Alert penalty to ${member.name}!`;
      triggerSfxPop('Busted! −24 pts', true);
    } else if (score >= 31) {
      member.hussCount += 1;
      feedbackMsg = `🎭 Logged +1 LARP Alert penalty to ${member.name}!`;
      triggerSfxPop('Sus logged! −12 pts', true);
    } else {
      member.commits += 1;
      feedbackMsg = `🌟 Clean hustle! Rewarded +1 Commit to ${member.name}!`;
      triggerSfxPop('Dorayaki +1! ✨', false);
    }

    // If Mode 3 audit was used with heavy blind copy-pasting, reflect it gently
    if (mode === 'footprint' && state.audit.aiCopyPaste >= 4 && score >= 31) {
      member.aiCopyPaste += 1;
      feedbackMsg += ' (+1 Copy-Paste AI)';
    }

    state.flashMemberId = member.id;
    saveState();
    renderLeaderboard();
    showToast(feedbackMsg);

    // Smoothly scroll the leaderboard into view on smaller single-column screens
    if (window.innerWidth <= 980) {
      const targetCard = els.leaderboardList.querySelector(`[data-member-id="${member.id}"]`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  function resetTeamData() {
    state.team = cloneDefaultTeam();
    state.selectedMemberId = 'nobita';
    state.flashMemberId = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Ignore storage errors
    }

    renderTeammateSelect();
    renderLeaderboard();
    triggerSfxPop('Reset! ✨', false);
    showToast('🔄 Team Hustle Leaderboard restored to default!');
  }

  function clearHistory() {
    if (state.history.length === 0) return;
    state.history = [];
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (_) {
      // Ignore storage errors
    }
    renderHistory();
    triggerSfxPop('Poof! Cleared ✨', false);
    showToast('🗑️ All 4D Pocket excuse receipts cleared!');
  }

  function copyReplyToClipboard() {
    const text = els.diplomaticReply.textContent.trim();
    if (!text) return;

    const markCopied = () => {
      els.copyReplyBtn.textContent = 'Copied! ✨';
      showToast('Copied cute diplomatic reply to clipboard! 💌');
      window.setTimeout(() => {
        els.copyReplyBtn.textContent = '📋 Copy Cute Diplomatic Reply';
      }, 2000);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, onSuccess) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (_) {
      showToast('Press Ctrl+C to copy the reply manually!');
    }
    document.body.removeChild(temp);
  }

  function bindEvents() {
    // Clicking the cute header bell rings it for fun!
    els.headerBellEmblem.addEventListener('click', () => {
      ringHeaderBell();
      triggerSfxPop('Krin-kring! 🔔', false);
    });

    // Teammate selector
    els.teammateSelect.addEventListener('change', (e) => {
      state.selectedMemberId = e.target.value;
      saveState();
    });

    // Inline rename controls
    els.editNameBtn.addEventListener('click', openInlineRename);
    els.cancelNameBtn.addEventListener('click', closeInlineRename);
    els.saveNameBtn.addEventListener('click', saveInlineRename);
    els.editNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveInlineRename();
      } else if (e.key === 'Escape') {
        closeInlineRename();
      }
    });

    // Mode tabs
    els.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchMode(tab.dataset.mode));
    });

    // Mode 1 sliders
    [els.sweatSlider, els.eyeDartSlider, els.camOffSlider].forEach((slider) => {
      slider.addEventListener('input', updateSliderReadouts);
    });

    // Mode 2 classic excuse loader
    els.loadExcuseBtn.addEventListener('click', () => {
      const excuse = CLASSIC_EXCUSES[state.excuseIndex % CLASSIC_EXCUSES.length];
      els.excuseInput.value = excuse;
      state.excuseIndex = (state.excuseIndex + 1) % CLASSIC_EXCUSES.length;
      els.excuseCycleHint.textContent = `Loaded excuse #${state.excuseIndex === 0 ? CLASSIC_EXCUSES.length : state.excuseIndex} of ${CLASSIC_EXCUSES.length} — click again for another!`;
      triggerSfxPop('Excuse Loaded! 🎲', false);
    });

    els.clearExcuseBtn.addEventListener('click', () => {
      els.excuseInput.value = '';
      els.excuseInput.focus();
    });

    // Mode 3 digital footprint steppers
    document.querySelectorAll('.stepper').forEach((stepper) => {
      const key = stepper.dataset.audit;
      stepper.addEventListener('click', (e) => {
        const btn = e.target.closest('.step-btn');
        if (!btn) return;
        const delta = Number(btn.dataset.step);
        state.audit[key] = clamp(state.audit[key] + delta, 0, 99);
        updateAuditReadouts();
      });
    });

    // Run scan & copy reply
    els.runScanBtn.addEventListener('click', runScan);
    els.copyReplyBtn.addEventListener('click', copyReplyToClipboard);

    // Leaderboard & history actions
    els.logScanBtn.addEventListener('click', logScanToLeaderboard);
    els.resetTeamBtn.addEventListener('click', resetTeamData);
    els.clearHistoryBtn.addEventListener('click', clearHistory);

    // Delegated +/- clicks on leaderboard metric pills
    els.leaderboardList.addEventListener('click', (e) => {
      const btn = e.target.closest('.mini-btn');
      if (!btn) return;

      const memberId = btn.dataset.id;
      const field = btn.dataset.field;
      const delta = Number(btn.dataset.delta);

      const member = state.team.find((m) => m.id === memberId);
      if (!member || !(field in member)) return;

      const nextVal = clamp(member[field] + delta, 0, 99);
      if (nextVal === member[field]) return;

      member[field] = nextVal;
      state.flashMemberId = member.id;
      saveState();
      renderLeaderboard();
    });
  }

  /* ------------------------------------------------------------------------
     6. Initialization
     ------------------------------------------------------------------------ */
  function init() {
    renderTeammateSelect();
    updateSliderReadouts();
    updateAuditReadouts();
    renderLeaderboard();
    renderHistory();
    bindEvents();
  }

  init();
})();
