    /* =========================================================================
       1. KONSTANTA & DATA DUMMY AWAL (6 Bulan hingga Desember 2026)
    ========================================================================= */
    const STORAGE_KEY = 'catat_cuan_prototype_v2';
    const UI_PREFERENCES_KEY = 'catat_cuan_ui_preferences_v1';
    const DB_NAME = 'catat_cuan_db';
    const DB_VERSION = 1;
    const TODAY = '2026-12-28';

    const CATEGORIES = {
      income: ['Gaji Bulanan', 'Freelance', 'Bonus', 'Investasi', 'Lainnya'],
      expense: ['Makan & Minum', 'Transportasi', 'Tagihan Listrik & WiFi', 'Belanja Bulanan', 'Langganan Digital', 'Tabungan', 'Top Up e-Wallet', 'Lainnya']
    };

    const MONTHS = [
      { key: '2026-07', label: 'Jul' },
      { key: '2026-08', label: 'Agu' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Okt' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Des' }
    ];

    const CAT_COLORS = ['#3D4AF5', '#EF6C35', '#16A34A', '#F59E0B', '#7C3AED', '#06B6D4', '#EC4899', '#64748B'];

    const THEME_LABELS = {
      indigo: 'Indigo Classic',
      emerald: 'Emerald Cuan',
      coral: 'Sunset Coral',
      slate: 'Midnight Slate'
    };

    function createSeedState() {
      return {
        theme: 'light',
        colorTheme: 'indigo',
        hideBalance: false,
        activeTab: 'home',
        selectedMonth: '2026-12',
        wallets: [
          { id: 'w-bca', name: 'BCA', type: 'Bank', account: '•••• 3569', initialBalance: 8500000 },
          { id: 'w-mandiri', name: 'Mandiri', type: 'Bank', account: '•••• 9012', initialBalance: 4200000 },
          { id: 'w-gopay', name: 'GoPay', type: 'E-Wallet', account: '0812 •••• 7420', initialBalance: 650000 },
          { id: 'w-dana', name: 'DANA', type: 'E-Wallet', account: '0812 •••• 7420', initialBalance: 450000 },
          { id: 'w-tunai', name: 'Tunai', type: 'Tunai', account: 'Dompet fisik', initialBalance: 500000 }
        ],
        transactions: [
          // Desember 2026
          { id: 'tx-101', type: 'income', title: 'Gaji Bulanan', amount: 11500000, category: 'Gaji Bulanan', walletId: 'w-bca', date: '2026-12-25', time: '09:05', note: 'Payroll Desember' },
          { id: 'tx-102', type: 'expense', title: 'Kopi & Sarapan', amount: 42000, category: 'Makan & Minum', walletId: 'w-gopay', date: '2026-12-28', time: '08:15', note: 'Kopi susu + roti' },
          { id: 'tx-103', type: 'expense', title: 'Makan Siang', amount: 35000, category: 'Makan & Minum', walletId: 'w-tunai', date: '2026-12-27', time: '12:30', note: 'Nasi padang' },
          { id: 'tx-104', type: 'expense', title: 'Tagihan Listrik & WiFi', amount: 785000, category: 'Tagihan Listrik & WiFi', walletId: 'w-bca', date: '2026-12-27', time: '14:10', note: 'PLN & Indihome' },
          { id: 'tx-105', type: 'expense', title: 'Belanja Bulanan', amount: 940000, category: 'Belanja Bulanan', walletId: 'w-mandiri', date: '2026-12-26', time: '18:45', note: 'Supermarket' },
          { id: 'tx-106', type: 'income', title: 'Freelance UI Design', amount: 2600000, category: 'Freelance', walletId: 'w-bca', date: '2026-12-22', time: '16:20', note: 'Proyek landing page' },
          { id: 'tx-107', type: 'expense', title: 'Langganan Digital', amount: 186000, category: 'Langganan Digital', walletId: 'w-gopay', date: '2026-12-20', time: '10:00', note: 'Spotify & Cloud' },
          { id: 'tx-108', type: 'transfer', title: 'Transfer ke GoPay', amount: 500000, category: 'Top Up e-Wallet', walletId: 'w-bca', toWalletId: 'w-gopay', date: '2026-12-19', time: '11:05', note: 'Top Up mingguan' },
          { id: 'tx-109', type: 'expense', title: 'Setoran Tabungan', amount: 2000000, category: 'Tabungan', walletId: 'w-mandiri', date: '2026-12-15', time: '09:30', note: 'Dana darurat' },
          { id: 'tx-110', type: 'expense', title: 'Transportasi MRT & Ojol', amount: 245000, category: 'Transportasi', walletId: 'w-dana', date: '2026-12-12', time: '07:50', note: 'Perjalanan kerja' },
          // November 2026
          { id: 'tx-201', type: 'income', title: 'Gaji Bulanan', amount: 11200000, category: 'Gaji Bulanan', walletId: 'w-bca', date: '2026-11-25', time: '09:00', note: '' },
          { id: 'tx-202', type: 'expense', title: 'Tagihan Listrik & WiFi', amount: 760000, category: 'Tagihan Listrik & WiFi', walletId: 'w-bca', date: '2026-11-20', time: '13:15', note: '' },
          { id: 'tx-203', type: 'expense', title: 'Belanja Bulanan', amount: 1150000, category: 'Belanja Bulanan', walletId: 'w-mandiri', date: '2026-11-15', time: '17:40', note: '' },
          { id: 'tx-204', type: 'expense', title: 'Makan & Minum', amount: 1680000, category: 'Makan & Minum', walletId: 'w-gopay', date: '2026-11-10', time: '19:00', note: '' },
          // Oktober 2026
          { id: 'tx-301', type: 'income', title: 'Gaji Bulanan', amount: 11200000, category: 'Gaji Bulanan', walletId: 'w-bca', date: '2026-10-25', time: '09:00', note: '' },
          { id: 'tx-302', type: 'income', title: 'Bonus Proyek', amount: 1800000, category: 'Bonus', walletId: 'w-mandiri', date: '2026-10-18', time: '15:20', note: '' },
          { id: 'tx-303', type: 'expense', title: 'Belanja & Tagihan', amount: 4650000, category: 'Belanja Bulanan', walletId: 'w-bca', date: '2026-10-14', time: '18:00', note: '' },
          // September 2026
          { id: 'tx-401', type: 'income', title: 'Gaji Bulanan', amount: 10800000, category: 'Gaji Bulanan', walletId: 'w-bca', date: '2026-09-25', time: '09:00', note: '' },
          { id: 'tx-402', type: 'expense', title: 'Pengeluaran Rutin', amount: 3950000, category: 'Makan & Minum', walletId: 'w-gopay', date: '2026-09-12', time: '12:00', note: '' },
          // Agustus 2026
          { id: 'tx-501', type: 'income', title: 'Gaji & Freelance', amount: 12400000, category: 'Freelance', walletId: 'w-bca', date: '2026-08-25', time: '09:00', note: '' },
          { id: 'tx-502', type: 'expense', title: 'Belanja & Transport', amount: 4400000, category: 'Transportasi', walletId: 'w-dana', date: '2026-08-19', time: '16:00', note: '' },
          // Juli 2026
          { id: 'tx-601', type: 'income', title: 'Gaji Bulanan', amount: 10800000, category: 'Gaji Bulanan', walletId: 'w-bca', date: '2026-07-25', time: '09:00', note: '' },
          { id: 'tx-602', type: 'expense', title: 'Tagihan & Makan', amount: 3820000, category: 'Tagihan Listrik & WiFi', walletId: 'w-bca', date: '2026-07-16', time: '14:30', note: '' }
        ]
      };
    }

    /* =========================================================================
       2. STATE MANAGEMENT
    ========================================================================= */
    let state = createSeedState();
    let dbPromise = null;
    let donutType = 'expense';
    let txModalType = 'expense';
    let historyType = 'all';
    let barChartInst = null;
    let donutChartInst = null;
    let trendChartInst = null;

    function openDatabase() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('transactions')) db.createObjectStore('transactions', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('wallets')) db.createObjectStore('wallets', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Gagal membuka IndexedDB'));
      });
      return dbPromise;
    }

    function requestValue(request) {
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Permintaan IndexedDB gagal'));
      });
    }

    async function readDatabaseState(db) {
      const tx = db.transaction(['transactions', 'wallets', 'meta'], 'readonly');
      const transactionsRequest = tx.objectStore('transactions').getAll();
      const walletsRequest = tx.objectStore('wallets').getAll();
      const appStateRequest = tx.objectStore('meta').get('appState');
      const migratedRequest = tx.objectStore('meta').get('migrationComplete');
      const [transactions, wallets, appState, migrated] = await Promise.all([
        requestValue(transactionsRequest), requestValue(walletsRequest), requestValue(appStateRequest), requestValue(migratedRequest)
      ]);
      return { transactions, wallets, appState: appState?.value, migrated: migrated?.value === true };
    }

    function getUIPreferences() {
      try {
        const raw = localStorage.getItem(UI_PREFERENCES_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (err) {
        return {};
      }
    }

    function applyUIPreferences(nextState) {
      const preferences = getUIPreferences();
      if (preferences.theme === 'light' || preferences.theme === 'dark') nextState.theme = preferences.theme;
      if (THEME_LABELS[preferences.colorTheme]) nextState.colorTheme = preferences.colorTheme;
      if (typeof preferences.hideBalance === 'boolean') nextState.hideBalance = preferences.hideBalance;
      return nextState;
    }

    function saveUIPreferences() {
      try {
        localStorage.setItem(UI_PREFERENCES_KEY, JSON.stringify({
          theme: state.theme,
          colorTheme: state.colorTheme,
          hideBalance: state.hideBalance
        }));
      } catch (err) {}
    }

    async function persistStateToDatabase(snapshot) {
      const db = await openDatabase();
      const tx = db.transaction(['transactions', 'wallets', 'meta'], 'readwrite');
      const done = new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan IndexedDB'));
        tx.onabort = () => reject(tx.error || new Error('Penyimpanan IndexedDB dibatalkan'));
      });
      const transactionStore = tx.objectStore('transactions');
      const walletStore = tx.objectStore('wallets');
      const metaStore = tx.objectStore('meta');
      transactionStore.clear();
      walletStore.clear();
      snapshot.transactions.forEach(item => transactionStore.put(item));
      snapshot.wallets.forEach(item => walletStore.put(item));
      const { transactions, wallets, ...appState } = snapshot;
      metaStore.put({ key: 'appState', value: appState });
      metaStore.put({ key: 'migrationComplete', value: true });
      await done;
    }

    async function saveState() {
      saveUIPreferences();
      try {
        await persistStateToDatabase(state);
        return true;
      } catch (err) {
        console.error('Gagal menyimpan data ke IndexedDB:', err);
        showToast('Gagal menyimpan data lokal');
        return false;
      }
    }

    async function initializeState() {
      const db = await openDatabase();
      const stored = await readDatabaseState(db);
      const seed = createSeedState();
      if (!stored.migrated) {
        let legacy = null;
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) legacy = parsed;
          }
        } catch (err) {}
        state = applyUIPreferences({ ...seed, ...(legacy || {}) });
        if (legacy && !localStorage.getItem(UI_PREFERENCES_KEY)) {
          try {
            localStorage.setItem(UI_PREFERENCES_KEY, JSON.stringify({
              theme: legacy.theme,
              colorTheme: legacy.colorTheme,
              hideBalance: legacy.hideBalance
            }));
          } catch (err) {}
        }
        await persistStateToDatabase(state);
        try { localStorage.removeItem(STORAGE_KEY); } catch (err) {}
      } else {
        state = applyUIPreferences({
          ...seed,
          ...(stored.appState || {}),
          wallets: stored.wallets,
          transactions: stored.transactions
        });
      }
      saveUIPreferences();
    }

    /* =========================================================================
       3. HELPER FORMAT & KALKULASI
    ========================================================================= */
    function formatRp(num) {
      const abs = Math.abs(Math.round(Number(num) || 0));
      const str = 'Rp ' + abs.toLocaleString('id-ID');
      return num < 0 ? '-' + str : str;
    }

    function displayRp(num) {
      return state.hideBalance ? 'Rp •••••••' : formatRp(num);
    }

    function getWalletBalance(walletId) {
      const w = state.wallets.find(item => item.id === walletId);
      if (!w) return 0;
      let bal = Number(w.initialBalance) || 0;
      for (const tx of state.transactions) {
        if (tx.type === 'income' && tx.walletId === walletId) bal += Number(tx.amount);
        if (tx.type === 'expense' && tx.walletId === walletId) bal -= Number(tx.amount);
        if (tx.type === 'transfer') {
          if (tx.walletId === walletId) bal -= Number(tx.amount);
          if (tx.toWalletId === walletId) bal += Number(tx.amount);
        }
      }
      return bal;
    }

    function getTotalBalance() {
      return state.wallets.reduce((sum, w) => sum + getWalletBalance(w.id), 0);
    }

    function getWalletName(id) {
      const w = state.wallets.find(item => item.id === id);
      return w ? w.name : 'Dompet';
    }

    function formatDateIndo(dateStr) {
      if (dateStr === '2026-12-28') return 'Hari Ini';
      if (dateStr === '2026-12-27') return 'Kemarin';
      const [y, m, d] = dateStr.split('-');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
    }

    function formatDateShort(dateStr) {
      if (dateStr === '2026-12-28') return 'Hari Ini';
      if (dateStr === '2026-12-27') return 'Kemarin';
      const [, m, d] = dateStr.split('-');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]}`;
    }

    function sortTxDesc(list) {
      return [...list].sort((a, b) => `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`));
    }

    function getTxIconName(tx) {
      if (tx.type === 'income') return 'arrow-down-left';
      if (tx.type === 'transfer') return 'arrow-left-right';
      const map = {
        'Makan & Minum': 'utensils',
        'Transportasi': 'car',
        'Tagihan Listrik & WiFi': 'file-text',
        'Belanja Bulanan': 'shopping-bag',
        'Langganan Digital': 'tv',
        'Tabungan': 'piggy-bank',
        'Top Up e-Wallet': 'smartphone'
      };
      return map[tx.category] || 'arrow-up-right';
    }

    function showToast(message) {
      const wrap = document.getElementById('toastWrap');
      const el = document.createElement('div');
      el.className = 'toast';
      el.innerHTML = `<i data-lucide="check-circle-2" style="width:18px;height:18px;color:#22C55E;flex-shrink:0;"></i><span>${message}</span>`;
      wrap.appendChild(el);
      if (window.lucide) lucide.createIcons({ root: el });
      setTimeout(() => el.remove(), 2600);
    }

    /* =========================================================================
       4. THEME & NAVIGATION
    ========================================================================= */
    function applyTheme() {
      document.documentElement.setAttribute('data-theme', state.theme);
      const activeColorTheme = THEME_LABELS[state.colorTheme] ? state.colorTheme : 'indigo';
      document.documentElement.setAttribute('data-color-theme', activeColorTheme);
      const isDark = state.theme === 'dark';
      document.getElementById('settingsThemeToggle').checked = isDark;
      document.getElementById('sidebarThemeLabel').textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
      const iconName = isDark ? 'sun' : 'moon';
      ['sidebarThemeIcon', 'mobileThemeIcon'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('data-lucide', iconName);
      });
      document.querySelectorAll('[data-select-color-theme]').forEach(card => {
        card.classList.toggle('active', card.dataset.selectColorTheme === activeColorTheme);
      });
    }

    async function switchTab(tab) {
      state.activeTab = tab;
      await saveState();
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(`screen-${tab}`).classList.add('active');
      document.querySelectorAll('[data-nav]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.nav === tab);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderAll();
    }

    /* =========================================================================
       5. VIEW RENDERERS
    ========================================================================= */
    function buildTxRowHTML(tx) {
      const sign = tx.type === 'income' ? '+ ' : (tx.type === 'expense' ? '- ' : '');
      const amountText = state.hideBalance ? 'Rp •••••' : `${sign}${formatRp(tx.amount)}`;
      const walletText = tx.type === 'transfer'
        ? `${getWalletName(tx.walletId)} → ${getWalletName(tx.toWalletId)}`
        : getWalletName(tx.walletId);
      return `
        <button class="tx-row" data-edit-tx="${tx.id}" aria-label="Edit ${tx.title}">
          <div class="tx-badge ${tx.type}">
            <i data-lucide="${getTxIconName(tx)}" style="width:20px;height:20px;"></i>
          </div>
          <div class="tx-main">
            <div class="tx-title">${tx.title}</div>
            <div class="tx-meta">${tx.category} • ${formatDateShort(tx.date)}${tx.time ? ', ' + tx.time : ''}</div>
          </div>
          <div class="tx-right">
            <div class="tx-amount tabular ${tx.type}">${amountText}</div>
            <div class="tx-wallet-tag">${walletText}</div>
          </div>
        </button>
      `;
    }

    function renderHome() {
      document.getElementById('homeTotalBalance').textContent = displayRp(getTotalBalance());
      document.getElementById('homeWalletMeta').textContent = `${state.wallets.length} dompet aktif`;
      document.getElementById('toggleBalanceIcon').setAttribute('data-lucide', state.hideBalance ? 'eye-off' : 'eye');

      const recent = sortTxDesc(state.transactions).slice(0, 6);
      const list = document.getElementById('homeRecentList');
      list.innerHTML = recent.length
        ? recent.map(buildTxRowHTML).join('')
        : `<div class="empty-state"><div class="empty-icon"><i data-lucide="inbox"></i></div><p class="page-sub">Belum ada transaksi tercatat.</p></div>`;
    }

    function renderWallets() {
      document.getElementById('walletsTotalNet').textContent = displayRp(getTotalBalance());
      document.getElementById('walletsCountMeta').textContent = `${state.wallets.length} dompet aktif`;
      const iconMap = { Bank: 'landmark', 'E-Wallet': 'smartphone', Tunai: 'banknote' };
      document.getElementById('walletGrid').innerHTML = state.wallets.map(w => `
        <div class="wallet-card">
          <div class="wallet-head">
            <div class="wallet-icon"><i data-lucide="${iconMap[w.type] || 'wallet'}" style="width:22px;height:22px;"></i></div>
            <div>
              <div class="wallet-name">${w.name}</div>
              <div class="wallet-sub">${w.type} • ${w.account || 'Akun aktif'}</div>
            </div>
          </div>
          <div class="wallet-bal tabular">${displayRp(getWalletBalance(w.id))}</div>
          <div class="wallet-btns">
            <button class="btn btn-secondary" data-edit-wallet="${w.id}">
              <i data-lucide="pencil" style="width:14px;height:14px;"></i><span>Edit</span>
            </button>
            <button class="btn btn-secondary" data-quick-transfer="${w.id}">
              <i data-lucide="arrow-left-right" style="width:14px;height:14px;"></i><span>Transfer</span>
            </button>
          </div>
        </div>
      `).join('');
    }

    function renderStats() {
      const monthlyTotals = MONTHS.map(m => {
        const list = state.transactions.filter(t => t.date.startsWith(m.key));
        const inc = list.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
        const exp = list.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
        return { ...m, inc, exp, net: inc - exp };
      });

      const activeMonth = monthlyTotals.find(m => m.key === state.selectedMonth) || monthlyTotals[monthlyTotals.length - 1];
      const activeTxs = state.transactions.filter(t => t.date.startsWith(activeMonth.key));
      const savingRate = activeMonth.inc > 0 ? Math.round((activeMonth.net / activeMonth.inc) * 100) : 0;

      // 4 KPI Mini Cards
      document.getElementById('statsKpiGrid').innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">Total Pemasukan (${activeMonth.label})</div>
          <div class="kpi-val tabular" style="color:var(--success);">${displayRp(activeMonth.inc)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Pengeluaran (${activeMonth.label})</div>
          <div class="kpi-val tabular" style="color:var(--danger);">${displayRp(activeMonth.exp)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Arus Kas Bersih</div>
          <div class="kpi-val tabular" style="color:${activeMonth.net >= 0 ? 'var(--accent)' : 'var(--danger)'};">${displayRp(activeMonth.net)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Rasio Tabungan</div>
          <div class="kpi-val tabular">${savingRate}%</div>
        </div>
      `;

      // Top Kategori Progress Bars
      document.getElementById('topCatMonthLabel').textContent = `${activeMonth.label} 2026`;
      const catMap = {};
      activeTxs.filter(t => t.type === 'expense').forEach(t => {
        catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount);
      });
      const catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
      const topEl = document.getElementById('topCategoriesList');
      if (!catEntries.length) {
        topEl.innerHTML = `<div class="empty-state" style="padding:20px;"><p class="page-sub">Belum ada pengeluaran di bulan ${activeMonth.label}.</p></div>`;
      } else {
        topEl.innerHTML = catEntries.map(([cat, val], i) => {
          const pct = activeMonth.exp > 0 ? Math.round((val / activeMonth.exp) * 100) : 0;
          const color = CAT_COLORS[i % CAT_COLORS.length];
          return `
            <button class="cat-bar-item" data-jump-category="${cat}">
              <div class="cat-bar-top">
                <span style="display:flex;align-items:center;"><span class="dot" style="background:${color};"></span>${cat}</span>
                <span class="tabular">${displayRp(val)} (${pct}%)</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;background:${color};"></div>
              </div>
            </button>
          `;
        }).join('');
      }

      if (window.Chart) {
        renderCharts(monthlyTotals, activeTxs);
      }
    }

    function renderCharts(monthlyTotals, activeTxs) {
      const isDark = state.theme === 'dark';
      const css = getComputedStyle(document.documentElement);
      const barIncome = css.getPropertyValue('--bar-income').trim();
      const barExpense = css.getPropertyValue('--bar-expense').trim();
      const accent = css.getPropertyValue('--accent').trim();
      const success = css.getPropertyValue('--success').trim();
      const textMuted = css.getPropertyValue('--text-muted').trim();
      const borderCol = css.getPropertyValue('--border').trim();
      const surfaceCol = css.getPropertyValue('--surface').trim();

      // 1. Grouped Bar Chart (Hero)
      const barCanvas = document.getElementById('monthlyBarChart');
      if (barChartInst) barChartInst.destroy();
      barChartInst = new Chart(barCanvas, {
        type: 'bar',
        data: {
          labels: monthlyTotals.map(m => m.label),
          datasets: [
            {
              label: 'Pemasukan',
              data: monthlyTotals.map(m => m.inc),
              backgroundColor: monthlyTotals.map(m => m.key === state.selectedMonth ? barIncome : 'rgba(255,255,255,0.45)'),
              borderRadius: 8,
              maxBarThickness: 18
            },
            {
              label: 'Pengeluaran',
              data: monthlyTotals.map(m => m.exp),
              backgroundColor: monthlyTotals.map(m => m.key === state.selectedMonth ? '#FFFFFF' : 'rgba(255,255,255,0.28)'),
              borderRadius: 8,
              maxBarThickness: 18
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onClick: async (evt, els) => {
            if (els.length > 0) {
              const idx = els[0].index;
              state.selectedMonth = monthlyTotals[idx].key;
              await saveState();
              renderStats();
              if (window.lucide) lucide.createIcons();
            }
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#FFFFFF', usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', size: 11.5, weight: '600' } }
            },
            tooltip: {
              callbacks: { label: ctx => ` ${ctx.dataset.label}: ${formatRp(ctx.raw)}` }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#FFFFFF', font: { family: 'Plus Jakarta Sans', size: 12, weight: '700' } }
            },
            y: {
              grid: { color: 'rgba(255,255,255,0.12)' },
              ticks: {
                color: 'rgba(255,255,255,0.8)',
                font: { family: 'Plus Jakarta Sans', size: 10.5 },
                callback: v => v >= 1000000 ? (v / 1000000).toFixed(0) + 'jt' : (v / 1000) + 'rb'
              }
            }
          }
        }
      });

      // 2. Donut Chart Komposisi Kategori
      const catMap = {};
      activeTxs.filter(t => t.type === donutType).forEach(t => {
        catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount);
      });
      const entries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
      const total = entries.reduce((s, [, v]) => s + v, 0);

      document.getElementById('donutCenterLabel').textContent = donutType === 'expense' ? 'Total Keluar' : 'Total Masuk';
      document.getElementById('donutCenterVal').textContent = displayRp(total);

      const donutCanvas = document.getElementById('donutCategoryChart');
      if (donutChartInst) donutChartInst.destroy();
      donutChartInst = new Chart(donutCanvas, {
        type: 'doughnut',
        data: {
          labels: entries.length ? entries.map(([k]) => k) : ['Kosong'],
          datasets: [{
            data: entries.length ? entries.map(([, v]) => v) : [1],
            backgroundColor: entries.length ? entries.map((_, i) => CAT_COLORS[i % CAT_COLORS.length]) : [borderCol],
            borderColor: surfaceCol,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { display: false },
            tooltip: {
              enabled: entries.length > 0,
              callbacks: {
                label: ctx => ` ${ctx.label}: ${formatRp(ctx.raw)} (${total > 0 ? Math.round((ctx.raw / total) * 100) : 0}%)`
              }
            }
          }
        }
      });

      const leg = document.getElementById('donutLegend');
      leg.innerHTML = entries.length
        ? entries.slice(0, 5).map(([k, v], i) => `
          <div class="donut-legend-row">
            <span style="display:flex;align-items:center;"><span class="dot" style="background:${CAT_COLORS[i % CAT_COLORS.length]};"></span>${k}</span>
            <span class="tabular">${displayRp(v)} <span style="color:var(--text-muted);font-weight:500;">(${Math.round((v / total) * 100)}%)</span></span>
          </div>
        `).join('')
        : `<p class="page-sub" style="text-align:center;">Belum ada data pada bulan ini.</p>`;

      // 3. Line/Area Chart Tren Saldo & Arus Kas Bersih
      let runningBal = state.wallets.reduce((s, w) => s + Number(w.initialBalance || 0), 0);
      const saldoPoints = monthlyTotals.map(m => {
        runningBal += m.net;
        return runningBal;
      });
      const trendCanvas = document.getElementById('trendBalanceChart');
      if (trendChartInst) trendChartInst.destroy();
      trendChartInst = new Chart(trendCanvas, {
        type: 'line',
        data: {
          labels: monthlyTotals.map(m => m.label),
          datasets: [
            {
              label: 'Tren Saldo',
              data: saldoPoints,
              borderColor: accent,
              backgroundColor: isDark ? 'rgba(93,107,255,0.18)' : 'rgba(61,74,245,0.12)',
              fill: true,
              tension: 0.35,
              borderWidth: 2.5,
              pointRadius: 4,
              pointBackgroundColor: accent
            },
            {
              label: 'Arus Kas Bersih',
              data: monthlyTotals.map(m => m.net),
              borderColor: success,
              backgroundColor: 'transparent',
              borderDash: [5, 5],
              tension: 0.35,
              borderWidth: 2,
              pointRadius: 3.5,
              pointBackgroundColor: success
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textMuted, usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', size: 11.5, weight: '600' } }
            },
            tooltip: {
              callbacks: { label: ctx => ` ${ctx.dataset.label}: ${formatRp(ctx.raw)}` }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textMuted, font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' } }
            },
            y: {
              grid: { color: borderCol },
              ticks: {
                color: textMuted,
                font: { family: 'Plus Jakarta Sans', size: 10.5 },
                callback: v => Math.abs(v) >= 1000000 ? (v / 1000000).toFixed(0) + 'jt' : (v / 1000) + 'rb'
              }
            }
          }
        }
      });
    }

    function renderHistory() {
      // Populate dropdowns
      const catSel = document.getElementById('historyCategoryFilter');
      const curCat = catSel.value;
      const allCats = Array.from(new Set([...CATEGORIES.income, ...CATEGORIES.expense, 'Top Up e-Wallet']));
      catSel.innerHTML = `<option value="all">Semua Kategori</option>` + allCats.map(c => `<option value="${c}">${c}</option>`).join('');
      catSel.value = [...catSel.options].some(o => o.value === curCat) ? curCat : 'all';

      const wSel = document.getElementById('historyWalletFilter');
      const curW = wSel.value;
      wSel.innerHTML = `<option value="all">Semua Dompet</option>` + state.wallets.map(w => `<option value="${w.id}">${w.name}</option>`).join('');
      wSel.value = [...wSel.options].some(o => o.value === curW) ? curW : 'all';

      const q = document.getElementById('historySearch').value.trim().toLowerCase();
      const filtered = sortTxDesc(state.transactions).filter(tx => {
        if (historyType !== 'all' && tx.type !== historyType) return false;
        if (catSel.value !== 'all' && tx.category !== catSel.value) return false;
        if (wSel.value !== 'all' && tx.walletId !== wSel.value && tx.toWalletId !== wSel.value) return false;
        if (q) {
          const hay = `${tx.title} ${tx.category} ${tx.note || ''} ${getWalletName(tx.walletId)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const totIn = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
      const totOut = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

      document.getElementById('historySummaryStrip').innerHTML = `
        <span><strong>${filtered.length}</strong> transaksi</span>
        <div style="display:flex;gap:14px;flex-wrap:wrap;" class="tabular">
          <span style="color:var(--success);font-weight:700;">Masuk: ${displayRp(totIn)}</span>
          <span style="color:var(--danger);font-weight:700;">Keluar: ${displayRp(totOut)}</span>
        </div>
      `;

      const wrap = document.getElementById('historyListWrap');
      if (!filtered.length) {
        wrap.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i data-lucide="search-x"></i></div>
            <p style="font-weight:700;margin-bottom:4px;">Tidak ada transaksi ditemukan</p>
            <p class="page-sub" style="margin-bottom:14px;">Coba reset filter atau catat transaksi pertamamu.</p>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-secondary" id="emptyResetBtn">Reset Filter</button>
              <button class="btn btn-primary" id="emptyAddBtn">Catat Transaksi Pertama</button>
            </div>
          </div>
        `;
        return;
      }

      const groups = {};
      filtered.forEach(tx => {
        if (!groups[tx.date]) groups[tx.date] = [];
        groups[tx.date].push(tx);
      });
      wrap.innerHTML = Object.entries(groups).map(([d, items]) => `
        <div class="date-header">${formatDateIndo(d)}</div>
        <div class="tx-list">${items.map(buildTxRowHTML).join('')}</div>
      `).join('');
    }

    function renderAll() {
      document.getElementById('settingsHideBalanceToggle').checked = state.hideBalance;
      applyTheme();
      renderHome();
      renderWallets();
      renderStats();
      renderHistory();
      if (window.lucide) lucide.createIcons();
    }

    /* =========================================================================
       6. MODALS HELPERS
    ========================================================================= */
    function openModal(id) {
      document.getElementById(id).classList.add('open');
      if (window.lucide) lucide.createIcons();
    }
    function closeModal(id) {
      document.getElementById(id).classList.remove('open');
    }

    function fillWalletSelect(el, selectedId) {
      el.innerHTML = state.wallets.map(w => `<option value="${w.id}">${w.name} (${formatRp(getWalletBalance(w.id))})</option>`).join('');
      if (selectedId && state.wallets.some(w => w.id === selectedId)) el.value = selectedId;
    }

    function setTxType(type, presetCat = null) {
      txModalType = type;
      document.querySelectorAll('[data-tx-type]').forEach(b => b.classList.toggle('active', b.dataset.txType === type));
      const catSel = document.getElementById('txCategory');
      catSel.innerHTML = CATEGORIES[type].map(c => `<option value="${c}">${c}</option>`).join('');
      if (presetCat && CATEGORIES[type].includes(presetCat)) catSel.value = presetCat;
    }

    function openTxModal(type = 'expense', editTx = null, presetCat = null) {
      document.querySelectorAll('#txForm .form-error').forEach(e => e.classList.remove('show'));
      document.getElementById('txForm').reset();
      fillWalletSelect(document.getElementById('txWallet'));

      if (editTx) {
        document.getElementById('txModalTitle').textContent = 'Edit Transaksi';
        document.getElementById('txId').value = editTx.id;
        setTxType(editTx.type === 'income' ? 'income' : 'expense', editTx.category);
        document.getElementById('txAmount').value = editTx.amount;
        document.getElementById('txTitle').value = editTx.title;
        document.getElementById('txWallet').value = editTx.walletId;
        document.getElementById('txDate').value = editTx.date;
        document.getElementById('txNote').value = editTx.note || '';
        document.getElementById('txDeleteBtn').style.display = 'inline-flex';
      } else {
        document.getElementById('txModalTitle').textContent = type === 'income' ? 'Tambah Pemasukan' : 'Catat Pengeluaran';
        document.getElementById('txId').value = '';
        setTxType(type, presetCat);
        document.getElementById('txDate').value = TODAY;
        document.getElementById('txDeleteBtn').style.display = 'none';
      }
      openModal('txModal');
    }

    function openTransferModal(fromId = null) {
      document.querySelectorAll('#transferForm .form-error').forEach(e => e.classList.remove('show'));
      document.getElementById('transferForm').reset();
      fillWalletSelect(document.getElementById('trFrom'), fromId || state.wallets[0]?.id);
      const other = state.wallets.find(w => w.id !== document.getElementById('trFrom').value);
      fillWalletSelect(document.getElementById('trTo'), other?.id);
      openModal('transferModal');
    }

    function openWalletModal(editW = null) {
      document.querySelectorAll('#walletForm .form-error').forEach(e => e.classList.remove('show'));
      document.getElementById('walletForm').reset();
      if (editW) {
        document.getElementById('walletModalTitle').textContent = 'Edit Dompet';
        document.getElementById('wId').value = editW.id;
        document.getElementById('wName').value = editW.name;
        document.getElementById('wType').value = editW.type;
        document.getElementById('wAccount').value = editW.account || '';
        document.getElementById('wInitial').value = editW.initialBalance;
        document.getElementById('wDeleteBtn').style.display = state.wallets.length > 1 ? 'inline-flex' : 'none';
      } else {
        document.getElementById('walletModalTitle').textContent = 'Tambah Dompet';
        document.getElementById('wId').value = '';
        document.getElementById('wDeleteBtn').style.display = 'none';
      }
      openModal('walletModal');
    }

    /* =========================================================================
       7. EVENT LISTENERS
    ========================================================================= */
    document.addEventListener('click', async (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) return switchTab(navBtn.dataset.nav);

      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) return closeModal(closeBtn.dataset.close);

      if (e.target.classList.contains('modal-backdrop')) return e.target.classList.remove('open');

      const txTypeBtn = e.target.closest('[data-tx-type]');
      if (txTypeBtn) return setTxType(txTypeBtn.dataset.txType);

      const editTxBtn = e.target.closest('[data-edit-tx]');
      if (editTxBtn) {
        const tx = state.transactions.find(t => t.id === editTxBtn.dataset.editTx);
        if (tx && tx.type !== 'transfer') openTxModal(tx.type, tx);
        else if (tx) showToast(`Transfer ${formatRp(tx.amount)} (${getWalletName(tx.walletId)} → ${getWalletName(tx.toWalletId)})`);
        return;
      }

      const editWalletBtn = e.target.closest('[data-edit-wallet]');
      if (editWalletBtn) {
        const w = state.wallets.find(item => item.id === editWalletBtn.dataset.editWallet);
        if (w) openWalletModal(w);
        return;
      }

      const quickTrBtn = e.target.closest('[data-quick-transfer]');
      if (quickTrBtn) return openTransferModal(quickTrBtn.dataset.quickTransfer);

      const donutBtn = e.target.closest('[data-donut-type]');
      if (donutBtn) {
        donutType = donutBtn.dataset.donutType;
        document.querySelectorAll('[data-donut-type]').forEach(b => b.classList.toggle('active', b.dataset.donutType === donutType));
        renderStats();
        return;
      }

      const jumpCat = e.target.closest('[data-jump-category]');
      if (jumpCat) {
        switchTab('history');
        document.getElementById('historyCategoryFilter').value = jumpCat.dataset.jumpCategory;
        renderHistory();
        if (window.lucide) lucide.createIcons();
        return;
      }

      const chip = e.target.closest('#historyTypeChips .chip');
      if (chip) {
        historyType = chip.dataset.type;
        document.querySelectorAll('#historyTypeChips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderHistory();
        if (window.lucide) lucide.createIcons();
        return;
      }

      const colorThemeBtn = e.target.closest('[data-select-color-theme]');
      if (colorThemeBtn) {
        const nextTheme = colorThemeBtn.dataset.selectColorTheme;
        if (THEME_LABELS[nextTheme]) {
          state.colorTheme = nextTheme;
          await saveState();
          renderAll();
          showToast(`Tema ${THEME_LABELS[nextTheme]} diterapkan`);
        }
        return;
      }

      if (e.target.closest('#emptyResetBtn')) {
        resetHistoryFilters();
        return;
      }
      if (e.target.closest('#emptyAddBtn')) return openTxModal('expense');
    });

    function resetHistoryFilters() {
      historyType = 'all';
      document.getElementById('historySearch').value = '';
      document.getElementById('historyCategoryFilter').value = 'all';
      document.getElementById('historyWalletFilter').value = 'all';
      document.querySelectorAll('#historyTypeChips .chip').forEach(c => c.classList.toggle('active', c.dataset.type === 'all'));
      renderHistory();
      if (window.lucide) lucide.createIcons();
    }

    async function toggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      await saveState();
      renderAll();
      showToast(state.theme === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif');
    }

    // Button bindings
    document.getElementById('sidebarAddBtn').onclick = () => openTxModal('expense');
    document.getElementById('sidebarThemeBtn').onclick = toggleTheme;
    document.getElementById('mobileThemeBtn').onclick = toggleTheme;
    document.getElementById('notifBtn').onclick = () => openModal('notifModal');
    document.getElementById('toggleBalanceBtn').onclick = async () => {
      state.hideBalance = !state.hideBalance;
      await saveState();
      renderAll();
    };

    document.getElementById('homeIncomeBtn').onclick = () => openTxModal('income');
    document.getElementById('homeTransferBtn').onclick = () => openTransferModal();
    document.getElementById('homeFilterShortcut').onclick = () => switchTab('history');
    document.getElementById('qaExpense').onclick = () => openTxModal('expense', null, 'Makan & Minum');
    document.getElementById('qaBill').onclick = () => openTxModal('expense', null, 'Tagihan Listrik & WiFi');
    document.getElementById('qaSaving').onclick = () => openTxModal('expense', null, 'Tabungan');
    document.getElementById('qaTopup').onclick = () => openTxModal('expense', null, 'Top Up e-Wallet');

    document.getElementById('walletsTransferBtn').onclick = () => openTransferModal();
    document.getElementById('addWalletBtn').onclick = () => openWalletModal();
    document.getElementById('historyAddBtn').onclick = () => openTxModal('expense');
    document.getElementById('historyResetFilterBtn').onclick = resetHistoryFilters;

    document.getElementById('historySearch').oninput = () => { renderHistory(); if (window.lucide) lucide.createIcons(); };
    document.getElementById('historyCategoryFilter').onchange = () => { renderHistory(); if (window.lucide) lucide.createIcons(); };
    document.getElementById('historyWalletFilter').onchange = () => { renderHistory(); if (window.lucide) lucide.createIcons(); };
    document.getElementById('statsPeriodSelect').onchange = () => renderStats();

    document.getElementById('settingsThemeToggle').onchange = async (e) => {
      state.theme = e.target.checked ? 'dark' : 'light';
      await saveState();
      renderAll();
    };
    document.getElementById('settingsHideBalanceToggle').onchange = async (e) => {
      state.hideBalance = e.target.checked;
      await saveState();
      renderAll();
    };

    // Forms: Transaction
    document.getElementById('txForm').onsubmit = async (e) => {
      e.preventDefault();
      const amount = Number(document.getElementById('txAmount').value);
      const title = document.getElementById('txTitle').value.trim();
      let valid = true;
      document.getElementById('txAmountErr').classList.toggle('show', !(amount > 0));
      if (!(amount > 0)) valid = false;
      document.getElementById('txTitleErr').classList.toggle('show', !title);
      if (!title) valid = false;
      if (!valid) return;

      const id = document.getElementById('txId').value;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const payload = {
        id: id || 'tx-' + Date.now(),
        type: txModalType,
        title,
        amount,
        category: document.getElementById('txCategory').value,
        walletId: document.getElementById('txWallet').value,
        date: document.getElementById('txDate').value || TODAY,
        time,
        note: document.getElementById('txNote').value.trim()
      };

      if (id) {
        const idx = state.transactions.findIndex(t => t.id === id);
        if (idx >= 0) state.transactions[idx] = { ...state.transactions[idx], ...payload };
        showToast('Transaksi berhasil diperbarui');
      } else {
        state.transactions.unshift(payload);
        showToast('Transaksi berhasil dicatat');
      }
      await saveState();
      closeModal('txModal');
      renderAll();
    };

    document.getElementById('txDeleteBtn').onclick = async () => {
      const id = document.getElementById('txId').value;
      state.transactions = state.transactions.filter(t => t.id !== id);
      await saveState();
      closeModal('txModal');
      renderAll();
      showToast('Transaksi dihapus');
    };

    // Forms: Transfer
    document.getElementById('transferForm').onsubmit = async (e) => {
      e.preventDefault();
      const fromId = document.getElementById('trFrom').value;
      const toId = document.getElementById('trTo').value;
      const amount = Number(document.getElementById('trAmount').value);
      const fromBal = getWalletBalance(fromId);
      let valid = true;

      document.getElementById('trWalletErr').classList.toggle('show', fromId === toId);
      if (fromId === toId) valid = false;
      const badAmount = !(amount > 0) || amount > fromBal;
      document.getElementById('trAmountErr').classList.toggle('show', badAmount);
      if (badAmount) valid = false;
      if (!valid) return;

      state.transactions.unshift({
        id: 'tx-' + Date.now(),
        type: 'transfer',
        title: `Transfer ke ${getWalletName(toId)}`,
        amount,
        category: 'Top Up e-Wallet',
        walletId: fromId,
        toWalletId: toId,
        date: TODAY,
        time: 'Baru saja',
        note: document.getElementById('trNote').value.trim()
      });
      await saveState();
      closeModal('transferModal');
      renderAll();
      showToast(`Transfer ${formatRp(amount)} berhasil`);
    };

    // Forms: Wallet
    document.getElementById('walletForm').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('wName').value.trim();
      document.getElementById('wNameErr').classList.toggle('show', !name);
      if (!name) return;

      const id = document.getElementById('wId').value;
      const payload = {
        id: id || 'w-' + Date.now(),
        name,
        type: document.getElementById('wType').value,
        account: document.getElementById('wAccount').value.trim() || 'Akun aktif',
        initialBalance: Number(document.getElementById('wInitial').value) || 0
      };

      if (id) {
        const idx = state.wallets.findIndex(w => w.id === id);
        if (idx >= 0) state.wallets[idx] = payload;
        showToast('Dompet diperbarui');
      } else {
        state.wallets.push(payload);
        showToast('Dompet baru ditambahkan');
      }
      await saveState();
      closeModal('walletModal');
      renderAll();
    };

    document.getElementById('wDeleteBtn').onclick = async () => {
      const id = document.getElementById('wId').value;
      state.wallets = state.wallets.filter(w => w.id !== id);
      await saveState();
      closeModal('walletModal');
      renderAll();
      showToast('Dompet dihapus');
    };

    // Data Management: Export / Import / Reset
    document.getElementById('exportJsonBtn').onclick = async () => {
      await openDatabase();
      try {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'catat-cuan-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup JSON berhasil diunduh');
      } catch (err) {
        showToast('Gagal mengekspor data');
      }
    };

    document.getElementById('importJsonBtn').onclick = () => document.getElementById('importJsonInput').click();
    document.getElementById('importJsonInput').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) {
            state = { ...createSeedState(), ...parsed };
            await saveState();
            renderAll();
            showToast('Backup JSON berhasil diimpor');
          } else {
            showToast('Format JSON tidak valid');
          }
        } catch (err) {
          showToast('Gagal membaca file JSON');
        }
      };
      reader.readAsText(file);
    };

    document.getElementById('resetDataBtn').onclick = () => openModal('confirmResetModal');
    document.getElementById('confirmResetYesBtn').onclick = async () => {
      state = applyUIPreferences(createSeedState());
      await saveState();
      closeModal('confirmResetModal');
      switchTab('home');
      showToast('Data dummy berhasil direset');
    };

    let deferredInstallPrompt = null;

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      const installButton = document.getElementById('pwaInstallBtn');
      if (installButton) installButton.style.display = 'inline-flex';
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      const installButton = document.getElementById('pwaInstallBtn');
      if (installButton) installButton.style.display = 'none';
    });

    document.getElementById('pwaInstallBtn').onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById('pwaInstallBtn').style.display = 'none';
    };

    async function registerServiceWorker() {
      if (!('serviceWorker' in navigator)) return;
      try {
        await navigator.serviceWorker.register('./sw.js');
      } catch (err) {
        console.error('Gagal mendaftarkan Service Worker:', err);
      }
    }

    /* =========================================================================
       8. INITIALIZATION
    ========================================================================= */
    document.addEventListener('DOMContentLoaded', async () => {
      try {
        await initializeState();
        await switchTab(state.activeTab || 'home');
      } catch (err) {
        console.error('Gagal memulai penyimpanan IndexedDB:', err);
        state = applyUIPreferences(createSeedState());
        renderAll();
      }
      registerServiceWorker();
    });
