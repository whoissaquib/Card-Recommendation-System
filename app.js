(function () {
  'use strict';

  const Engine = window.CardWiseEngine;
  const STORAGE_KEY = 'cardwise_state_v1';

  let state = loadState();
  let currentMode = 'pos';
  let currentCategory = 'general_mall';
  let currentAmount = 1500;
  let searchQuery = '';
  let deferredInstallPrompt = null;

  // DOM Elements
  const pureCashToggle = document.getElementById('pureCashToggle');
  const amountInput = document.getElementById('amountInput');
  const clearAmountBtn = document.getElementById('clearAmountBtn');
  const amountHint = document.getElementById('amountHint');
  const categorySearch = document.getElementById('categorySearch');
  const categoryContainer = document.getElementById('categoryContainer');
  const activePackBadge = document.getElementById('activePackBadge');
  const winnerBox = document.getElementById('winnerBox');
  const rankedList = document.getElementById('rankedList');
  const preferenceIndicator = document.getElementById('preferenceIndicator');
  const pixelPacksContainer = document.getElementById('pixelPacksContainer');
  const pixelEcomContainer = document.getElementById('pixelEcomContainer');
  const packCountLabel = document.getElementById('packCountLabel');
  const kotakAbove2LToggle = document.getElementById('kotakAbove2LToggle');
  const capsContainer = document.getElementById('capsContainer');
  const installBtn = document.getElementById('installBtn');
  const toastEl = document.getElementById('toast');

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Engine.mergeState(Engine.DEFAULT_STATE);
      return Engine.mergeState(JSON.parse(raw));
    } catch (e) {
      return Engine.mergeState(Engine.DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function renderCategories() {
    const groups = ['Shops & Malls', 'Specific Brands', 'Bills & Special'];
    const q = searchQuery.trim().toLowerCase();
    categoryContainer.innerHTML = '';

    groups.forEach((groupName) => {
      const items = Engine.CATEGORIES.filter((c) => {
        if (c.group !== groupName) return false;
        if (!q) return true;
        return (
          c.label.toLowerCase().includes(q) ||
          c.hint.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        );
      });
      if (!items.length) return;

      const wrap = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'cat-group-title';
      title.textContent = groupName;
      wrap.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'cat-grid';
      items.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-chip' + (cat.id === currentCategory ? ' active' : '');
        btn.title = cat.hint;
        btn.innerHTML = `<span>${cat.icon}</span><span>${cat.label}</span>`;
        btn.addEventListener('click', () => {
          currentCategory = cat.id;
          // Auto-switch to online if online-only brand clicked while in POS
          if (['flipkart', 'amazon', 'myntra', 'cleartrip', 'makemytrip', 'scapia_travel', 'blinkit', 'swiggy', 'zomato', 'bms'].includes(cat.id) && currentMode === 'pos') {
            setMode('online');
          }
          renderCategories();
          renderRecommendations();
        });
        grid.appendChild(btn);
      });

      wrap.appendChild(grid);
      categoryContainer.appendChild(wrap);
    });

    const packNames = state.pixelPacks
      .map((id) => Engine.PIXEL_PACKS.find((p) => p.id === id)?.label.split(' ')[0])
      .filter(Boolean)
      .join(' + ');
    activePackBadge.textContent = `Pixel 5%: ${packNames || 'None'}`;
  }

  function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.seg-btn[data-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
  }

  function rewardBadgeHtml(card) {
    const cls = card.rewardType === 'cash'
      ? 'type-cash'
      : (card.rewardType === 'travel' ? 'type-travel' : 'type-points');
    return `<span class="reward-type-pill ${cls}">${card.rewardBadge}</span>`;
  }

  function renderRecommendations() {
    const res = Engine.recommendCards({
      mode: currentMode,
      category: currentCategory,
      amount: currentAmount
    }, state);

    amountHint.textContent = currentMode === 'upi' && currentAmount > 0 && currentAmount < 500
      ? 'Below ₹500: Scapia RuPay = 0%'
      : '';

    preferenceIndicator.textContent = state.preferPureCash ? 'Sorted: Real Cash First' : 'Sorted: Highest Value First';

    const w = res.winner;
    const isZero = !w || w.ratePct === 0 || !w.supported;

    winnerBox.className = 'winner-card' + (isZero ? ' zero-winner' : '');
    winnerBox.innerHTML = `
      <div class="winner-top">
        <div>
          <div class="winner-kicker">${isZero ? 'No Rewards Available Here' : '🏆 Best Card To Use Now'}</div>
          <h2 class="winner-name">${w.name}</h2>
          <span class="winner-network">${w.network}</span>
        </div>
        <div class="winner-reward-box">
          <div class="winner-amount">${formatINR(w.rewardValue)}</div>
          <div class="winner-rate">${w.ratePct}% effective back</div>
        </div>
      </div>
      <p class="winner-reason">${w.reason}</p>
      ${w.warning ? `<div class="winner-warning">⚠️ ${w.warning}</div>` : ''}
      <div class="winner-actions">
        ${rewardBadgeHtml(w)}
        <button id="logSpendBtn" type="button" class="log-btn" ${currentAmount <= 0 || isZero ? 'disabled' : ''}>
          + Log ${formatINR(currentAmount)} to Cap
        </button>
      </div>
    `;

    const logBtn = document.getElementById('logSpendBtn');
    if (logBtn) {
      logBtn.addEventListener('click', () => logSpendForWinner(w));
    }

    // Backups
    rankedList.innerHTML = '';
    res.ranked.slice(1).forEach((card, idx) => {
      const div = document.createElement('div');
      div.className = 'rank-item' + (!card.supported ? ' unsupported' : '');
      div.innerHTML = `
        <div class="rank-head">
          <div>
            <span class="rank-title">#${idx + 2} ${card.name}</span>
            <span class="rank-net">(${card.network})</span>
          </div>
          <div class="rank-val">
            ${card.supported ? `${formatINR(card.rewardValue)} <span class="rank-net">(${card.ratePct}%)</span>` : 'N/A'}
          </div>
        </div>
        <div class="rank-sub">${card.reason}</div>
        ${card.warning ? `<div class="rank-warn">⚠️ ${card.warning}</div>` : ''}
      `;
      rankedList.appendChild(div);
    });
  }

  function logSpendForWinner(winner) {
    if (!winner || currentAmount <= 0) return;
    const amt = currentAmount;

    if (winner.id === 'scapia-visa' || winner.id === 'scapia-rupay') {
      state.usage.scapiaCycleSpend += amt;
      if (currentCategory === 'utility') {
        state.usage.scapiaUtilitySpendUsed += amt;
      }
    } else if (winner.id === 'flipkart-axis') {
      if (currentCategory === 'myntra') state.usage.flipkartAxisMyntraCbUsed += Math.round(winner.rewardValue);
      if (currentCategory === 'flipkart') state.usage.flipkartAxisFlipkartCbUsed += Math.round(winner.rewardValue);
      if (currentCategory === 'cleartrip') state.usage.flipkartAxisCleartripCbUsed += Math.round(winner.rewardValue);
    } else if (winner.id === 'pixel-rupay') {
      state.usage.pixelUpiPtsUsed += Math.round(winner.rewardValue);
    } else if (winner.id === 'pixel-visa') {
      const isPack = state.pixelPacks.some((pid) => {
        const p = Engine.PIXEL_PACKS.find((x) => x.id === pid);
        return p && p.categories.includes(currentCategory);
      });
      if (isPack) {
        state.usage.pixelPackPtsUsed += Math.round(Math.min(winner.rewardValue, Math.max(0, 500 - state.usage.pixelPackPtsUsed)));
      } else if (currentCategory === state.pixelEcom) {
        state.usage.pixelEcomPtsUsed += Math.round(Math.min(winner.rewardValue, Math.max(0, 500 - state.usage.pixelEcomPtsUsed)));
      } else if (currentCategory === 'insurance') {
        state.usage.pixelInsurancePtsUsed += Math.round(winner.rewardValue);
      }
    }

    saveState();
    renderCaps();
    renderRecommendations();
    showToast(`Logged ${formatINR(amt)} on ${winner.name}`);
  }

  function renderSetup() {
    pureCashToggle.checked = state.preferPureCash;
    kotakAbove2LToggle.checked = state.kotakAbove2L;
    packCountLabel.textContent = `${state.pixelPacks.length}/2`;

    pixelPacksContainer.innerHTML = '';
    Engine.PIXEL_PACKS.forEach((pack) => {
      const active = state.pixelPacks.includes(pack.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-btn' + (active ? ' active' : '');
      btn.innerHTML = `
        <div>
          <div class="pack-name">${pack.label}</div>
          <div class="pack-merchants">${pack.merchantsLabel}</div>
        </div>
        <span>${active ? '✓ Selected' : 'Select'}</span>
      `;
      btn.addEventListener('click', () => {
        if (active) {
          if (state.pixelPacks.length === 1) {
            showToast('Keep at least 1 pack selected');
            return;
          }
          state.pixelPacks = state.pixelPacks.filter((x) => x !== pack.id);
        } else {
          if (state.pixelPacks.length >= 2) {
            state.pixelPacks = [state.pixelPacks[1], pack.id];
          } else {
            state.pixelPacks.push(pack.id);
          }
        }
        saveState();
        renderSetup();
        renderCategories();
        renderRecommendations();
      });
      pixelPacksContainer.appendChild(btn);
    });

    pixelEcomContainer.innerHTML = '';
    Engine.PIXEL_ECOM_CHOICES.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn' + (state.pixelEcom === choice.id ? ' active' : '');
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        state.pixelEcom = choice.id;
        saveState();
        renderSetup();
        renderRecommendations();
      });
      pixelEcomContainer.appendChild(btn);
    });
  }

  function renderCaps() {
    const capDefs = [
      { key: 'pixelPackPtsUsed', label: 'HDFC Pixel Play — 5% Packs (Monthly)', max: 500, unit: 'pts' },
      { key: 'pixelEcomPtsUsed', label: 'HDFC Pixel Play — 3% E-Com (Monthly)', max: 500, unit: 'pts' },
      { key: 'pixelUpiPtsUsed', label: 'HDFC Pixel Play — 1% RuPay UPI (Monthly)', max: 500, unit: 'pts' },
      { key: 'scapiaUtilitySpendUsed', label: 'Scapia BOB — Utility Spend (Monthly)', max: 20000, unit: '₹' },
      { key: 'scapiaCycleSpend', label: 'Scapia BOB — Lounge Unlock Target (Cycle)', max: 20000, unit: '₹' },
      { key: 'flipkartAxisMyntraCbUsed', label: 'Flipkart Axis — Myntra 7.5% (Quarterly)', max: 4000, unit: '₹' },
      { key: 'flipkartAxisFlipkartCbUsed', label: 'Flipkart Axis — Flipkart 5% (Quarterly)', max: 4000, unit: '₹' },
      { key: 'flipkartAxisCleartripCbUsed', label: 'Flipkart Axis — Cleartrip 5% (Quarterly)', max: 4000, unit: '₹' }
    ];

    capsContainer.innerHTML = '';
    capDefs.forEach((cap) => {
      const val = Number(state.usage[cap.key] || 0);
      const pct = Math.min(100, Math.round((val / cap.max) * 100));
      const row = document.createElement('div');
      row.className = 'cap-row';
      row.innerHTML = `
        <div class="row-between" style="margin-bottom:0">
          <strong style="font-size:12px">${cap.label}</strong>
          <span class="mini-hint">${pct}%</span>
        </div>
        <div class="cap-bar-bg">
          <div class="cap-bar-fill ${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="cap-edit-row">
          <span>Used (${cap.unit}) out of ${cap.max.toLocaleString('en-IN')}</span>
          <input class="cap-input" type="number" min="0" value="${val}" data-cap-key="${cap.key}" />
        </div>
      `;
      const input = row.querySelector('input');
      input.addEventListener('change', () => {
        state.usage[cap.key] = Math.max(0, Number(input.value) || 0);
        saveState();
        renderCaps();
        renderRecommendations();
      });
      capsContainer.appendChild(row);
    });
  }

  // Event Listeners
  document.querySelectorAll('.seg-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.mode);
      renderRecommendations();
    });
  });

  document.querySelectorAll('.amt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const amt = Number(chip.dataset.amt);
      currentAmount = amt;
      amountInput.value = amt;
      document.querySelectorAll('.amt-chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderRecommendations();
    });
  });

  amountInput.addEventListener('input', () => {
    currentAmount = Math.max(0, Number(amountInput.value) || 0);
    document.querySelectorAll('.amt-chip').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.amt) === currentAmount);
    });
    renderRecommendations();
  });

  clearAmountBtn.addEventListener('click', () => {
    currentAmount = 0;
    amountInput.value = '';
    document.querySelectorAll('.amt-chip').forEach((c) => c.classList.remove('active'));
    amountInput.focus();
    renderRecommendations();
  });

  categorySearch.addEventListener('input', () => {
    searchQuery = categorySearch.value;
    renderCategories();
  });

  pureCashToggle.addEventListener('change', () => {
    state.preferPureCash = pureCashToggle.checked;
    saveState();
    renderRecommendations();
  });

  kotakAbove2LToggle.addEventListener('change', () => {
    state.kotakAbove2L = kotakAbove2LToggle.checked;
    saveState();
    renderRecommendations();
  });

  document.getElementById('resetMonthlyBtn').addEventListener('click', () => {
    state.usage.pixelPackPtsUsed = 0;
    state.usage.pixelEcomPtsUsed = 0;
    state.usage.pixelUpiPtsUsed = 0;
    state.usage.pixelInsurancePtsUsed = 0;
    state.usage.scapiaUtilitySpendUsed = 0;
    state.usage.scapiaCycleSpend = 0;
    saveState();
    renderCaps();
    renderRecommendations();
    showToast('Monthly caps reset');
  });

  document.getElementById('resetQuarterlyBtn').addEventListener('click', () => {
    state.usage.flipkartAxisMyntraCbUsed = 0;
    state.usage.flipkartAxisFlipkartCbUsed = 0;
    state.usage.flipkartAxisCleartripCbUsed = 0;
    saveState();
    renderCaps();
    renderRecommendations();
    showToast('Quarterly Flipkart Axis caps reset');
  });

  // Bottom tabs
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.classList.toggle('active', p.id === `tab-${target}`);
      });
    });
  });

  // PWA Service Worker & Install Prompt
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });

  // Initial render
  renderSetup();
  renderCategories();
  renderCaps();
  renderRecommendations();
})();
