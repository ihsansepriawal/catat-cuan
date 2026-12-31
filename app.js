    /* =========================================================================
       1. KONSTANTA & DATA DUMMY AWAL (6 Bulan hingga Desember 2026)
    ========================================================================= */
    const STORAGE_KEY = 'catat_cuan_prototype_v2';
    const UI_PREFERENCES_KEY = 'catat_cuan_ui_preferences_v1';
    const THEME_BOOTSTRAP_KEY = 'catat-cuan-prefs';
    const PROFILE_NAME_KEY = 'catat_cuan_profile_name';
    const SETUP_COMPLETED_KEY = 'setupCompleted';
    const DB_NAME = 'catat_cuan_db';
    const DB_VERSION = 1;
    const PIN_LENGTH = 6;
    const PIN_SESSION_UNLOCKED_KEY = 'app_pin_session_unlocked';
    const LAST_TAB_SESSION_KEY = 'cc_last_tab';
    const VALID_TABS = new Set(['home', 'wallets', 'stats', 'history', 'settings']);
    const APP_VERSION = '2026.12.30-1';
    const APP_CHANGELOG = [{ version: APP_VERSION, title: 'Pembaruan Aplikasi', summary: 'Fitur Recovery Code PIN, drag-to-reorder Dompet Saya, redesign Pengaturan, Aksi Cepat Transport, dan perbaikan UI.' }];
    // Simpan maksimal 3 pembaruan terbaru dengan tanggal asli (DD MMM YYYY).
    const APP_UPDATES = [
      {
        id: 'update-v43-audit-stage3',
        title: 'Stabilitas Aset Eksternal',
        message: 'Versi library ikon dan grafik kini dikunci agar tampilan dan grafik tetap stabil tanpa terpengaruh pembaruan otomatis pihak ketiga.',
        time: '30 Des 2026',
        type: 'info'
      },
      {
        id: 'update-v42-audit-stage2',
        title: 'Optimasi Performa & Aksesibilitas',
        message: 'Perpindahan menu kini lebih ringan tanpa penulisan ulang data berlebih, serta peningkatan aksesibilitas pada grafik dan dialog.',
        time: '30 Des 2026',
        type: 'info'
      },
      {
        id: 'update-v41-audit-stage1',
        title: 'Peningkatan Keamanan Data',
        message: 'Validasi impor cadangan JSON diperketat serta perlindungan anti-simpan ganda dan pemulihan otomatis saat penyimpanan gagal.',
        time: '30 Des 2026',
        type: 'info'
      },
    ];
    const SEEN_APP_VERSION_KEY = 'cc_seen_app_version';
    const DISMISSED_UPDATE_NOTIFICATIONS_KEY = 'cc_dismissed_notifications';

    function toTitleCase(str) {
      return String(str || '').trim().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
    }

    const CATEGORIES = {
      income: ['Gaji Bulanan', 'Freelance', 'Bonus', 'Investasi', 'Lainnya'],
      expense: ['Makan & Minum', 'Transportasi', 'Tagihan Listrik & WiFi', 'Belanja Bulanan', 'Langganan Digital', 'Tabungan', 'Top Up e-Wallet', 'Lainnya']
    };
    const DEFAULT_CATEGORIES = { income: [...CATEGORIES.income], expense: [...CATEGORIES.expense] };

    function createDefaultSettings() {
      return {
        cycleStartDay: 1,
        pinEnabled: false,
        pinHash: '',
        pinLength: 0,
        recoveryCodeHash: '',
        recoveryCodeSalt: '',
        autoLockEnabled: true,
        biometricEnabled: false,
        biometricCredentialId: '',
        walletOrder: [],
        readNotifIds: [],
        dismissedNotifIds: [],
        appUpdateNotifications: [],
        lastBackupAt: '',
        categories: { income: [...DEFAULT_CATEGORIES.income], expense: [...DEFAULT_CATEGORIES.expense] }
      };
    }

    function isValidBiometricCredentialId(value) {
      if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) return false;
      try { return decodeBase64Url(value).byteLength > 0; } catch (err) { return false; }
    }

    function normalizeStateSettings(nextState) {
      const defaults = createDefaultSettings();
      const saved = nextState.settings || {};
      const categories = saved.categories || {};
      nextState.colorTheme = migrateAccentTheme(nextState.colorTheme);
      if (saved.theme === 'emerald') nextState.colorTheme = 'rose';
      const pinEnabled = saved.pinEnabled === true && !!saved.pinHash;
      const biometricCredentialId = typeof saved.biometricCredentialId === 'string' && isValidBiometricCredentialId(saved.biometricCredentialId)
        ? saved.biometricCredentialId
        : '';
      nextState.settings = {
        ...defaults,
        cycleStartDay: Math.min(28, Math.max(1, Number(saved.cycleStartDay) || 1)),
        pinEnabled,
        pinHash: typeof saved.pinHash === 'string' ? saved.pinHash : '',
        pinLength: saved.pinHash ? PIN_LENGTH : 0,
        recoveryCodeHash: typeof saved.recoveryCodeHash === 'string' && /^[0-9a-f]{64}$/i.test(saved.recoveryCodeHash) ? saved.recoveryCodeHash.toLowerCase() : '',
        recoveryCodeSalt: typeof saved.recoveryCodeSalt === 'string' && /^[0-9a-f]{32}$/i.test(saved.recoveryCodeSalt) ? saved.recoveryCodeSalt.toLowerCase() : '',
        autoLockEnabled: saved.autoLockEnabled === undefined ? pinEnabled : saved.autoLockEnabled === true && pinEnabled,
        biometricCredentialId,
        biometricEnabled: pinEnabled && saved.biometricEnabled === true && !!biometricCredentialId,
        walletOrder: Array.isArray(saved.walletOrder)
          ? [...new Set(saved.walletOrder.filter(id => typeof id === 'string'))]
          : [],
        readNotifIds: Array.isArray(saved.readNotifIds) ? saved.readNotifIds.filter(id => typeof id === 'string') : [],
        dismissedNotifIds: Array.isArray(saved.dismissedNotifIds) ? saved.dismissedNotifIds.filter(id => typeof id === 'string') : [],
        appUpdateNotifications: Array.isArray(saved.appUpdateNotifications)
          ? saved.appUpdateNotifications.filter(item => item && typeof item.version === 'string' && typeof item.title === 'string' && typeof item.summary === 'string')
            .map(item => ({ id: `update-${item.version}`, version: item.version, type: 'update', unread: true, priority: 0, sortDate: typeof item.sortDate === 'string' ? item.sortDate : '', targetTab: 'home', title: item.title, body: item.summary }))
          : [],
        lastBackupAt: typeof saved.lastBackupAt === 'string' ? saved.lastBackupAt : '',
        categories: {
          income: Array.isArray(categories.income) ? categories.income : defaults.categories.income,
          expense: Array.isArray(categories.expense) ? categories.expense : defaults.categories.expense
        }
      };
      CATEGORIES.income = nextState.settings.categories.income;
      CATEGORIES.expense = nextState.settings.categories.expense;
      return nextState;
    }

    function validateImportedBackup(parsed) {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)
        || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
        return { valid: false, message: 'Struktur backup tidak valid.' };
      }

      const wallets = [];
      for (const wallet of parsed.wallets) {
        if (!wallet || typeof wallet !== 'object' || Array.isArray(wallet)
          || typeof wallet.id !== 'string' || !wallet.id.trim()
          || typeof wallet.name !== 'string' || !wallet.name.trim()) {
          return { valid: false, message: 'Backup ditolak: data dompet tidak valid.' };
        }
        const initialBalance = wallet.initialBalance ?? wallet.balance;
        if (typeof initialBalance !== 'number' || !Number.isFinite(initialBalance)) {
          return { valid: false, message: `Backup ditolak: saldo dompet ${wallet.name} tidak valid.` };
        }
        wallets.push({ ...wallet, initialBalance });
      }

      const validTypes = new Set(['income', 'expense', 'transfer']);
      for (const transaction of parsed.transactions) {
        const date = typeof transaction?.date === 'string' ? transaction.date : '';
        const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null;
        const validDate = parsedDate && Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
        if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)
          || typeof transaction.id !== 'string' || !transaction.id.trim()
          || !validTypes.has(transaction.type)
          || typeof transaction.amount !== 'number' || !Number.isFinite(transaction.amount) || transaction.amount < 0
          || !validDate) {
          return { valid: false, message: 'Backup ditolak: data transaksi tidak valid (ID, tipe, nominal, atau tanggal).' };
        }
      }

      return { valid: true, wallets, transactions: parsed.transactions };
    }

    const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const THEME_LABELS = {
      indigo: 'Indigo Classic',
      rose: 'Rose',
      coral: 'Sunset Coral',
      slate: 'Midnight Slate'
    };
    const ACCENT_SWATCH_THEMES = { indigo: 'indigo', rose: 'rose', sunset: 'coral', midnight: 'slate' };
    const ACCENT_SHORT_LABELS = { indigo: 'Indigo', rose: 'Rose', coral: 'Sunset', slate: 'Midnight' };

    function migrateAccentTheme(theme) {
      return theme === 'emerald' ? 'rose' : theme;
    }

    function createSeedState() {
      return {
        theme: 'light',
        colorTheme: 'indigo',
        hideBalance: false,
        settings: createDefaultSettings(),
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

    function createBlankState() {
      return {
        ...createSeedState(),
        wallets: [],
        transactions: [],
        userName: '',
        setupCompleted: false
      };
    }

    /* =========================================================================
       2. STATE MANAGEMENT
    ========================================================================= */
    let state = createSeedState();
    let dbPromise = null;
    let pendingTabEntrance = null;
    let lastRenderedTab = null;
    let balanceCountUpGeneration = 0;
    const balanceRefreshAnimations = new WeakMap();
    let donutType = 'expense';
    let txModalType = 'expense';
    let editingTransferId = null;
    let isSubmitting = false;
    let historyType = 'all';
    let pinFlow = 'setup';
    let pendingRecoveryCode = '';
    let recoveryCodeCloseAllowed = false;
    let pinStep = 1;
    let draftPin = '';
    let pinBuffer = '';
    let pinErrorTimer = null;
    let pinVerifyInFlight = false;
    let pinModalViewport = null;
    let pinModalViewportSync = null;
    let activeNotifSwipe = null;
    let openNotifSwipeId = null;
    let suppressNotifCardClickUntil = 0;
    let lastDismissedNotif = null;
    let isReloadingForUpdate = false;
    let pendingUpdateReload = false;
    let updateReloadToastShown = false;
    let biometricPlatformAvailable = false;
    let barChartInst = null;
    let donutChartInst = null;
    let trendChartInst = null;

    document.addEventListener('contextmenu', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, [contenteditable="true"]')) return;
      event.preventDefault();
    });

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
      const setupRequest = tx.objectStore('meta').get('setupCompleted');
      const [transactions, wallets, appState, migrated, setup] = await Promise.all([
        requestValue(transactionsRequest), requestValue(walletsRequest), requestValue(appStateRequest), requestValue(migratedRequest), requestValue(setupRequest)
      ]);
      return { transactions, wallets, appState: appState?.value, migrated: migrated?.value === true, setupCompleted: setup?.value === true };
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
      const preferredColorTheme = migrateAccentTheme(preferences.colorTheme);
      if (THEME_LABELS[preferredColorTheme]) nextState.colorTheme = preferredColorTheme;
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
      try {
        const colorTheme = migrateAccentTheme(state.colorTheme);
        localStorage.setItem(THEME_BOOTSTRAP_KEY, JSON.stringify({
          mode: state.theme === 'dark' ? 'dark' : 'light',
          theme: colorTheme === 'coral' ? 'sunset' : colorTheme === 'slate' ? 'midnight' : colorTheme,
          pinEnabled: !!state.settings.pinEnabled && !!state.settings.pinHash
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
      metaStore.put({ key: 'setupCompleted', value: snapshot.setupCompleted === true });
      await done;
    }

    async function saveState() {
      try {
        await persistStateToDatabase(state);
      } catch (err) {
        console.error('Gagal menyimpan data ke IndexedDB:', err);
        showToast('Gagal menyimpan data lokal');
        return false;
      }
      try {
        saveUIPreferences();
        if (state.userName) localStorage.setItem(PROFILE_NAME_KEY, state.userName);
        else localStorage.removeItem(PROFILE_NAME_KEY);
        if (state.setupCompleted) localStorage.setItem(SETUP_COMPLETED_KEY, 'true');
        else localStorage.removeItem(SETUP_COMPLETED_KEY);
      } catch (err) {
        console.warn('Data IndexedDB tersimpan, tetapi metadata localStorage gagal diperbarui:', err);
      }
      return true;
    }

    async function initializeState() {
      const db = await openDatabase();
      const stored = await readDatabaseState(db);
      const seed = createSeedState();
      const localSetupCompleted = localStorage.getItem(SETUP_COMPLETED_KEY) === 'true';
      const localProfileName = localStorage.getItem(PROFILE_NAME_KEY) || '';
      if (!stored.migrated) {
        let legacy = null;
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) legacy = parsed;
          }
        } catch (err) {}
        const migratedDataExists = !!legacy && (legacy.wallets.length > 0 || legacy.transactions.length > 0);
        state = legacy
          ? { ...seed, ...legacy, userName: localProfileName || legacy.userName || '', setupCompleted: localSetupCompleted || migratedDataExists }
          : { ...seed, userName: localProfileName, setupCompleted: true };
        state = applyUIPreferences(normalizeStateSettings(state));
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
        const storedDataExists = stored.wallets.length > 0 || stored.transactions.length > 0;
        state = applyUIPreferences(normalizeStateSettings({
          ...seed,
          ...(stored.appState || {}),
          wallets: stored.wallets,
          transactions: stored.transactions,
          userName: localProfileName || stored.appState?.userName || '',
          setupCompleted: stored.setupCompleted || localSetupCompleted || storedDataExists
        }));
      }
      if (state.setupCompleted) localStorage.setItem(SETUP_COMPLETED_KEY, 'true');
      else localStorage.removeItem(SETUP_COMPLETED_KEY);
      if (state.userName) localStorage.setItem(PROFILE_NAME_KEY, state.userName);
      saveUIPreferences();
    }

    function setSetupVisibility(visible) {
      const overlay = document.getElementById('setupOverlay');
      overlay.hidden = !visible;
      document.body.classList.toggle('setup-active', visible);
      if (visible) {
        overlay.removeAttribute('aria-hidden');
        overlay.style.display = 'flex';
        const nameInput = document.getElementById('setupUserName');
        nameInput.value = localStorage.getItem(PROFILE_NAME_KEY) || '';
        applyTheme();
        document.querySelectorAll('[data-setup-color-theme]').forEach(button => {
          button.classList.toggle('active', button.dataset.setupColorTheme === state.colorTheme);
        });
        const walletRows = document.getElementById('setupWalletRows');
        if (!walletRows.children.length) createSetupWalletRow('Tunai', 'Tunai', 0);
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: overlay });
      } else {
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
      }
    }

    function createSetupWalletRow(name = '', type = 'Tunai', amount = 0, removable = false) {
      const row = document.createElement('div');
      row.className = 'setup-wallet-row';
      row.innerHTML = `
        <div class="setup-wallet-fields">
          <label class="setup-field">
            <span>Nama dompet</span>
            <input class="input" type="text" data-setup-wallet-name required maxlength="32" placeholder="Tunai" value="${escapeHtml(name)}">
          </label>
          <label class="setup-field">
            <span>Tipe</span>
            <select class="select" data-setup-wallet-type>
              <option value="Tunai" ${type === 'Tunai' ? 'selected' : ''}>Tunai</option>
              <option value="Bank" ${type === 'Bank' ? 'selected' : ''}>Bank</option>
              <option value="E-Wallet" ${type === 'E-Wallet' ? 'selected' : ''}>E-Wallet</option>
            </select>
          </label>
        </div>
        <label class="setup-field">
          <span>Saldo awal</span>
          <input class="input" type="text" inputmode="numeric" autocomplete="off" data-currency-input data-setup-wallet-balance placeholder="Rp 0" value="${formatCurrencyInput(amount)}">
        </label>
        ${removable ? '<button type="button" class="setup-remove-wallet" data-remove-setup-wallet aria-label="Hapus dompet"><i data-lucide="trash-2"></i><span>Hapus dompet</span></button>' : ''}
      `;
      document.getElementById('setupWalletRows').appendChild(row);
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: row });
      return row;
    }

    function finishSetup(nextState) {
      state = normalizeStateSettings(nextState);
      state.setupCompleted = true;
      return saveState().then((saved) => {
        if (!saved) return false;
        setSetupVisibility(false);
        return switchTab('home').then(() => true);
      });
    }

    /* =========================================================================
       3. HELPER FORMAT & KALKULASI
    ========================================================================= */
    function escapeHtml(value) {
      const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return String(value ?? '').replace(/[&<>"']/g, char => entities[char]);
    }

    function formatCurrencyInput(value) {
      const digits = String(value ?? '').replace(/\D/g, '');
      return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function parseCurrencyInput(value) {
      const digits = String(value ?? '').replace(/\D/g, '');
      if (!digits) return 0;
      const parsed = Number(digits);
      return Number.isFinite(parsed) ? Math.round(parsed) : 0;
    }

    function getTodayStr() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function getYesterdayStr() {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      return `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    }

    function formatClockTime(date = new Date()) {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    function getTransactionTime(tx) {
      if (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(tx?.time || ''))) return tx.time;
      if (tx?.createdAt !== undefined && tx.createdAt !== null) {
        const createdAt = new Date(tx.createdAt);
        if (Number.isFinite(createdAt.getTime())) return formatClockTime(createdAt);
      }
      return '—';
    }
    function formatRp(num) {
      const abs = Math.abs(Math.round(Number(num) || 0));
      const str = 'Rp ' + abs.toLocaleString('id-ID');
      return num < 0 ? '-' + str : str;
    }

    function formatCompactRp(num) {
      const value = Math.abs(Number(num) || 0);
      const sign = Number(num) < 0 ? '-' : '';
      if (value >= 1000000000) return `${sign}Rp ${(value / 1000000000).toFixed(value >= 10000000000 ? 0 : 1)}M`;
      if (value >= 1000000) return `${sign}Rp ${(value / 1000000).toFixed(value >= 10000000 ? 0 : 1)}jt`;
      if (value >= 1000) return `${sign}Rp ${Math.round(value / 1000)}rb`;
      return formatRp(num);
    }

    function displayRp(num) {
      return state.hideBalance ? 'Rp •••••••' : formatRp(num);
    }

    function fitBalanceText(el, { minPx = 10 } = {}) {
      if (!el || el.clientWidth === 0) return;
      el.style.fontSize = '';
      const baseSize = parseFloat(getComputedStyle(el).fontSize);
      if (!Number.isFinite(baseSize) || el.scrollWidth <= el.clientWidth) return;
      let nextSize = Math.max(minPx, Math.floor(baseSize * (el.clientWidth / el.scrollWidth) * 0.98));
      el.style.fontSize = `${nextSize}px`;
      while (el.scrollWidth > el.clientWidth && nextSize > minPx) {
        nextSize -= 1;
        el.style.fontSize = `${nextSize}px`;
      }
    }

    function fitAllCurrencyTexts(root = document) {
      if (!root?.querySelectorAll) return;
      const fitGroups = [
        ['.balance-amount', 16],
        ['.home-wallet-balance', 10],
        ['.wallet-bal', 11],
        ['.kpi-val', 11],
        ['.donut-center-val', 11],
        ['.tx-amount', 10],
        ['.trend-kpi-value', 11],
        ['.history-summary-in, .history-summary-out', 10],
        ['#statsActiveTooltipText', 11],
        ['.cat-bar-top > span:last-child', 10],
        ['.donut-legend-row > span:last-child', 10]
      ];
      fitGroups.forEach(([selector, minPx]) => {
        if (root.nodeType === 1 && root.matches(selector)) fitBalanceText(root, { minPx });
        root.querySelectorAll(selector).forEach(el => fitBalanceText(el, { minPx }));
      });
    }

    let currencyTextFitFrame = 0;
    function scheduleCurrencyTextFit() {
      if (currencyTextFitFrame) cancelAnimationFrame(currencyTextFitFrame);
      currencyTextFitFrame = requestAnimationFrame(() => {
        currencyTextFitFrame = 0;
        fitAllCurrencyTexts();
      });
    }

    function getHomeWalletOrder() {
      const savedOrder = Array.isArray(state.settings.walletOrder) ? state.settings.walletOrder : [];
      const positions = new Map(savedOrder.map((id, index) => [id, index]));
      return state.wallets
        .map((wallet, index) => ({ wallet, index, position: positions.get(String(wallet.id)) }))
        .sort((a, b) => {
          if (a.position === undefined && b.position === undefined) return a.index - b.index;
          if (a.position === undefined) return 1;
          if (b.position === undefined) return -1;
          return a.position - b.position || a.index - b.index;
        })
        .map(item => item.wallet);
    }

    let walletReorderCandidate = null;
    let walletReorderLongPressTimer = 0;
    let walletReorderAutoScrollFrame = 0;
    let walletStripMomentumFrame = 0;
    let walletReorderJustDraggedUntil = 0;

    function startWalletStripMomentum(strip, velocity) {
      if (walletStripMomentumFrame) cancelAnimationFrame(walletStripMomentumFrame);
      walletStripMomentumFrame = 0;
      let speed = Math.max(-1.8, Math.min(1.8, velocity)) * 16;
      if (!strip || Math.abs(speed) < 1.5) {
        strip?.classList.remove('is-manual-scrolling');
        return;
      }
      const tick = () => {
        speed *= 0.92;
        const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
        const nextScroll = Math.max(0, Math.min(maxScroll, strip.scrollLeft + speed));
        if (nextScroll === strip.scrollLeft || Math.abs(speed) < 0.35) {
          walletStripMomentumFrame = 0;
          strip.classList.remove('is-manual-scrolling');
          return;
        }
        strip.scrollLeft = nextScroll;
        walletStripMomentumFrame = requestAnimationFrame(tick);
      };
      walletStripMomentumFrame = requestAnimationFrame(tick);
    }

    function moveWalletCardToPointer(drag) {
      if (!drag?.dragging || !drag.strip?.isConnected || !drag.card?.isConnected) return;
      const cards = Array.from(drag.strip.children).filter(child => child.matches('.home-wallet-mini-card'));
      const otherCards = cards.filter(card => card !== drag.card);
      const cardRect = drag.card.getBoundingClientRect();
      const draggedCenter = drag.lastX - drag.pointerOffsetX + cardRect.width / 2;
      const targetIndex = otherCards.findIndex(card => draggedCenter < card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2);
      const insertionIndex = targetIndex < 0 ? otherCards.length : targetIndex;
      const currentIndex = cards.indexOf(drag.card);
      if (currentIndex !== insertionIndex) drag.strip.insertBefore(drag.card, otherCards[insertionIndex] || null);

      const updatedRect = drag.card.getBoundingClientRect();
      const baseLeft = updatedRect.left - drag.translateX;
      drag.translateX = drag.lastX - drag.pointerOffsetX - baseLeft;
      drag.card.style.transform = `translateX(${drag.translateX}px) scale(1.04)`;
    }

    function stopWalletAutoScroll() {
      if (walletReorderAutoScrollFrame) cancelAnimationFrame(walletReorderAutoScrollFrame);
      walletReorderAutoScrollFrame = 0;
    }

    function updateWalletAutoScroll(drag) {
      if (!drag?.dragging) return stopWalletAutoScroll();
      const rect = drag.strip.getBoundingClientRect();
      const edgeSize = 42;
      const leftDistance = drag.lastX - rect.left;
      const rightDistance = rect.right - drag.lastX;
      drag.autoScrollDirection = leftDistance < edgeSize ? -1 : (rightDistance < edgeSize ? 1 : 0);
      if (!drag.autoScrollDirection) return stopWalletAutoScroll();
      if (walletReorderAutoScrollFrame) return;

      const tick = () => {
        walletReorderAutoScrollFrame = 0;
        if (walletReorderCandidate !== drag || !drag.dragging || !drag.autoScrollDirection) return;
        const strip = drag.strip;
        const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
        const edgeDistance = drag.autoScrollDirection < 0
          ? drag.lastX - strip.getBoundingClientRect().left
          : strip.getBoundingClientRect().right - drag.lastX;
        const speed = Math.max(3, Math.min(12, Math.round((edgeSize - edgeDistance) / 3)));
        const nextScroll = Math.max(0, Math.min(maxScroll, strip.scrollLeft + drag.autoScrollDirection * speed));
        if (nextScroll === strip.scrollLeft) return;
        strip.scrollLeft = nextScroll;
        moveWalletCardToPointer(drag);
        walletReorderAutoScrollFrame = requestAnimationFrame(tick);
      };
      walletReorderAutoScrollFrame = requestAnimationFrame(tick);
    }

    function beginWalletCardDrag(drag, clientX) {
      if (!drag || drag.dragging) return;
      const rect = drag.card.getBoundingClientRect();
      drag.dragging = true;
      drag.lastX = clientX;
      drag.pointerOffsetX = clientX - rect.left;
      drag.translateX = 0;
      drag.card.classList.add('is-dragging');
      drag.strip.classList.add('is-reorder-mode');
      drag.card.style.transform = 'translateX(0) scale(1.04)';
      try { drag.card.setPointerCapture(drag.pointerId); } catch (err) {}
      try { navigator.vibrate?.(15); } catch (err) {}
    }

    function finishWalletCardDrag(drag, wasCancelled = false) {
      if (!drag) return;
      clearTimeout(walletReorderLongPressTimer);
      walletReorderLongPressTimer = 0;
      stopWalletAutoScroll();
      if (drag.dragging) {
        drag.card.classList.remove('is-dragging');
        drag.card.style.removeProperty('transform');
        drag.strip.classList.remove('is-reorder-mode');
        walletReorderJustDraggedUntil = Date.now() + 450;
        const order = Array.from(drag.strip.querySelectorAll('.home-wallet-mini-card[data-wallet-id]'))
          .map(card => card.dataset.walletId)
          .filter(Boolean);
        state.settings.walletOrder = order;
        saveState();
      } else if (drag.scrolling) {
        walletReorderJustDraggedUntil = Date.now() + 300;
        startWalletStripMomentum(drag.strip, drag.scrollVelocity || 0);
      }
      if (!wasCancelled && drag.card.hasPointerCapture?.(drag.pointerId)) {
        try { drag.card.releasePointerCapture(drag.pointerId); } catch (err) {}
      }
      walletReorderCandidate = null;
    }

    function bindHomeWalletReordering() {
      const strip = document.getElementById('homeWalletsPreview');
      if (!strip || strip.dataset.reorderBound === 'true') return;
      strip.dataset.reorderBound = 'true';
      strip.addEventListener('pointerdown', event => {
        const card = event.target.closest?.('.home-wallet-mini-card[data-wallet-id]');
        if (!card || !strip.contains(card) || (event.pointerType === 'mouse' && event.button !== 0)) return;
        if (walletStripMomentumFrame) cancelAnimationFrame(walletStripMomentumFrame);
        walletStripMomentumFrame = 0;
        strip.classList.remove('is-manual-scrolling');
        clearTimeout(walletReorderLongPressTimer);
        walletReorderCandidate = {
          strip, card, pointerId: event.pointerId, pointerType: event.pointerType,
          startX: event.clientX, startY: event.clientY, lastX: event.clientX,
          scrollStartLeft: strip.scrollLeft, pointerOffsetX: 0, translateX: 0,
          dragging: false, scrolling: false, scrollVelocity: 0, autoScrollDirection: 0
        };
        const candidate = walletReorderCandidate;
        if (event.pointerType !== 'mouse') {
          walletReorderLongPressTimer = window.setTimeout(() => {
            if (walletReorderCandidate === candidate && !candidate.moved) beginWalletCardDrag(candidate, candidate.lastX);
          }, 220);
        }
      });

      strip.addEventListener('pointermove', event => {
        const drag = walletReorderCandidate;
        if (!drag || event.pointerId !== drag.pointerId) return;
        drag.lastX = event.clientX;
        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;
        if (!drag.dragging && !drag.scrolling) {
          const distance = Math.hypot(deltaX, deltaY);
          if (drag.pointerType !== 'mouse' && distance > 8) {
            if (Math.abs(deltaX) > Math.abs(deltaY) && drag.strip.scrollWidth > drag.strip.clientWidth) {
              clearTimeout(walletReorderLongPressTimer);
              walletReorderLongPressTimer = 0;
              drag.moved = true;
              drag.scrolling = true;
              drag.strip.classList.add('is-manual-scrolling');
              drag.previousScrollX = event.clientX;
              drag.previousScrollTime = event.timeStamp;
            } else {
              drag.moved = true;
              finishWalletCardDrag(drag);
              return;
            }
          }
          if (drag.pointerType === 'mouse' && distance > 6) beginWalletCardDrag(drag, event.clientX);
        }
        if (drag.scrolling) {
          event.preventDefault();
          const elapsed = Math.max(1, event.timeStamp - drag.previousScrollTime);
          drag.scrollVelocity = Math.max(-1.8, Math.min(1.8, -(event.clientX - drag.previousScrollX) / elapsed));
          drag.previousScrollX = event.clientX;
          drag.previousScrollTime = event.timeStamp;
          drag.strip.scrollLeft = Math.max(0, Math.min(
            drag.strip.scrollWidth - drag.strip.clientWidth,
            drag.scrollStartLeft - (event.clientX - drag.startX)
          ));
          return;
        }
        if (drag.dragging) {
          event.preventDefault();
          moveWalletCardToPointer(drag);
          updateWalletAutoScroll(drag);
        }
      });

      const finishPointer = event => {
        if (walletReorderCandidate?.pointerId === event.pointerId) finishWalletCardDrag(walletReorderCandidate, event.type === 'pointercancel');
      };
      strip.addEventListener('pointerup', finishPointer);
      strip.addEventListener('pointercancel', finishPointer);
      strip.addEventListener('click', event => {
        if (Date.now() >= walletReorderJustDraggedUntil) return;
        if (!event.target.closest?.('.home-wallet-mini-card')) return;
        event.preventDefault();
        event.stopPropagation();
        walletReorderJustDraggedUntil = 0;
      }, true);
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
      if (dateStr === getTodayStr()) return 'Hari Ini';
      if (dateStr === getYesterdayStr()) return 'Kemarin';
      const [y, m, d] = dateStr.split('-');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
    }

    function formatDateShort(dateStr) {
      if (dateStr === getTodayStr()) return 'Hari Ini';
      if (dateStr === getYesterdayStr()) return 'Kemarin';
      const [, m, d] = dateStr.split('-');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]}`;
    }

    function sortTxDesc(list) {
      return [...list].sort((a, b) => `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`));
    }

    function buildNotifications() {
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthTransactions = state.transactions.filter(tx => tx.date?.startsWith(monthKey));
      const income = monthTransactions.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      const expense = monthTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      const items = [];
      (state.settings.appUpdateNotifications || []).forEach(item => items.push({
        id: `update-${item.version}`, type: 'update', unread: true, priority: 0,
        sortDate: item.sortDate || `${getTodayStr()} 00:00`, targetTab: 'home', title: item.title, body: item.summary
      }));
      APP_UPDATES.forEach(item => items.push({
        id: item.id, type: item.type, priority: 0, sortDate: '9999-12-31 23:59', targetTab: 'home',
        title: item.title, body: item.message, time: item.time
      }));
      state.wallets.forEach(wallet => {
        const balance = getWalletBalance(wallet.id);
        if (balance < 50000) items.push({
          id: `wallet-low-${wallet.id}`, type: 'warning', priority: 1, sortDate: '9999-12-31 23:59', targetTab: 'wallets',
          title: balance < 0 ? `Saldo ${wallet.name} negatif` : `Saldo ${wallet.name} menipis`,
          body: `Saldo saat ini ${formatRp(balance)}. Periksa atau isi ulang dompet ini.`
        });
      });
      if (expense >= income && expense > 0) items.push({
        id: `monthly-expense-${monthKey}`, type: 'alert', priority: 2, sortDate: `${monthKey}-99 23:59`, targetTab: 'stats',
        title: 'Pengeluaran melebihi pemasukan', body: `Pengeluaran bulan ini ${formatRp(expense)} dari pemasukan ${formatRp(income)}.`
      });
      else if (income > 0 && expense >= income * 0.8) items.push({
        id: `monthly-expense-${monthKey}`, type: 'warning', priority: 2, sortDate: `${monthKey}-99 23:59`, targetTab: 'stats',
        title: 'Pengeluaran mencapai 80% pemasukan', body: `Pengeluaran bulan ini ${formatRp(expense)} dari pemasukan ${formatRp(income)}.`
      });
      const latestBillOrSaving = sortTxDesc(monthTransactions.filter(tx => ['Tagihan Listrik & WiFi', 'Tabungan'].includes(tx.category)))[0];
      if (latestBillOrSaving) items.push({
        id: `monthly-category-${latestBillOrSaving.id}`, type: 'info', priority: 3, sortDate: `${latestBillOrSaving.date} ${latestBillOrSaving.time || '00:00'}`, targetTab: 'history',
        title: latestBillOrSaving.title, body: `${latestBillOrSaving.category} tercatat ${formatRp(latestBillOrSaving.amount)} pada ${formatDateIndo(latestBillOrSaving.date)}.`
      });
      if (monthTransactions.length) items.push({
        id: `monthly-report-${monthKey}`, type: 'info', priority: 4, sortDate: `${monthKey}-00 00:00`, targetTab: 'stats',
        title: 'Laporan bulanan siap', body: `Ada ${monthTransactions.length} transaksi bulan ini. Buka Statistik untuk melihat ringkasannya.`
      });
      const backupTime = Date.parse(state.settings.lastBackupAt || '');
      if (!Number.isFinite(backupTime) || now.getTime() - backupTime > 7 * 24 * 60 * 60 * 1000) items.push({
        id: `backup-reminder-${Number.isFinite(backupTime) ? state.settings.lastBackupAt : 'never'}`, type: 'reminder', priority: 5, sortDate: '0000-00-00 00:00', targetTab: 'settings',
        title: 'Saatnya backup data', body: 'Ekspor backup JSON untuk menyimpan salinan data keuanganmu.'
      });
      const dismissed = new Set(state.settings.dismissedNotifIds || []);
      return items.filter(item => !dismissed.has(item.id)).sort((a, b) => a.priority - b.priority || b.sortDate.localeCompare(a.sortDate)).slice(0, 10);
    }

    function getDismissedUpdateNotificationIds() {
      try {
        const saved = JSON.parse(localStorage.getItem(DISMISSED_UPDATE_NOTIFICATIONS_KEY) || '[]');
        return Array.isArray(saved) ? [...new Set(saved.filter(id => typeof id === 'string' && id.startsWith('update-')))] : [];
      } catch (err) {
        return [];
      }
    }

    function saveDismissedUpdateNotificationIds(ids) {
      try {
        localStorage.setItem(DISMISSED_UPDATE_NOTIFICATIONS_KEY, JSON.stringify([...new Set(ids.filter(id => typeof id === 'string' && id.startsWith('update-')))]));
      } catch (err) {}
    }

    async function checkAppUpdateNotification() {
      try {
        if (localStorage.getItem(SEEN_APP_VERSION_KEY) === APP_VERSION) return;
      } catch (err) {}

      const localDismissed = new Set(getDismissedUpdateNotificationIds());
      let changed = false;
      for (const entry of APP_CHANGELOG) {
        const id = `update-${entry.version}`;
        const exists = (state.settings.appUpdateNotifications || []).some(item => item.version === entry.version)
          || buildNotifications().some(item => item.id === id);
        const dismissed = localDismissed.has(id) || (state.settings.dismissedNotifIds || []).includes(id);
        if (exists || dismissed) continue;
        state.settings.appUpdateNotifications.push({
          version: entry.version,
          title: entry.title,
          summary: entry.summary,
          sortDate: `${getTodayStr()} ${new Date().toTimeString().slice(0, 5)}`
        });
        changed = true;
      }

      if (changed && !(await saveState())) return;
      try { localStorage.setItem(SEEN_APP_VERSION_KEY, APP_VERSION); } catch (err) {}
      renderNotifications();
      updateNotifBadge();
    }

    function updateNotifBadge() {
      const dot = document.getElementById('notifDot');
      if (!dot) return;
      const readIds = new Set(state.settings.readNotifIds || []);
      dot.hidden = !buildNotifications().some(item => !readIds.has(item.id));
    }

    function renderNotifications() {
      const list = document.getElementById('notifList');
      if (!list) return;
      openNotifSwipeId = null;
      const readIds = new Set(state.settings.readNotifIds || []);
      const items = buildNotifications();
      list.innerHTML = items.length ? items.map(item => {
        const read = readIds.has(item.id);
        const safeId = escapeHtml(item.id);
        return `<div class="notif-swipe-item" data-notif-swipe-id="${safeId}">
          <button type="button" class="notif-swipe-action" data-notif-delete="${safeId}" aria-label="Hapus notifikasi ${escapeHtml(item.title)}"><i data-lucide="trash-2" aria-hidden="true"></i><span>Hapus</span></button>
          <button type="button" class="notif-item-card notif-${escapeHtml(item.type)}${read ? ' is-read' : ' is-unread'}" data-notif-id="${safeId}" data-notif-tab="${escapeHtml(item.targetTab)}">
            <span class="notif-item-indicator" aria-hidden="true"></span><span class="notif-item-copy"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.body)}</span>${item.time ? `<small style="color:var(--text-muted);font-size:11px;">${escapeHtml(item.time)}</small>` : ''}</span>
          </button>
        </div>`;
      }).join('') : '<div class="notif-empty">Belum ada notifikasi.</div>';
      const clearAllButton = document.getElementById('notifClearAllBtn');
      if (clearAllButton) clearAllButton.hidden = items.length === 0;
      updateNotifBadge();
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: list });
    }

    async function markNotificationRead(id) {
      if (!id) return;
      const readIds = new Set(state.settings.readNotifIds || []);
      readIds.add(id);
      state.settings.readNotifIds = [...readIds];
      await saveState();
      updateNotifBadge();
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

    function showToast(message, type = 'success') {
      const wrap = document.getElementById('toastWrap');
      const el = document.createElement('div');
      const toastKinds = {
        success: { icon: 'check-circle-2', color: 'var(--success)' },
        info: { icon: 'info', color: 'var(--accent)' },
        warning: { icon: 'triangle-alert', color: 'var(--warning)' }
      };
      const appearance = toastKinds[type] || toastKinds.success;
      el.className = 'toast';
      el.innerHTML = `<i data-lucide="${appearance.icon}" style="width:16px;height:16px;color:${appearance.color};flex-shrink:0;"></i><span>${escapeHtml(message)}</span>`;
      wrap.appendChild(el);
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: el });
      setTimeout(() => el.classList.add('is-leaving'), 2420);
      setTimeout(() => el.remove(), 2600);
    }

    function refreshLucideIcons(root) {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        if (root) window.lucide.createIcons({ root });
        else window.lucide.createIcons();
      }
    }

    function showUndoToast(id) {
      const wrap = document.getElementById('toastWrap');
      if (!wrap) return;
      if (lastDismissedNotif) {
        clearTimeout(lastDismissedNotif.timer);
        lastDismissedNotif.toast?.remove();
      }
      const toast = document.createElement('div');
      toast.className = 'toast';
      const icon = document.createElement('i');
      icon.setAttribute('data-lucide', 'trash-2');
      icon.setAttribute('aria-hidden', 'true');
      icon.style.cssText = 'width:16px;height:16px;color:var(--danger);flex-shrink:0;';
      const message = document.createElement('span');
      message.textContent = 'Notifikasi dihapus';
      const undoButton = document.createElement('button');
      undoButton.type = 'button';
      undoButton.className = 'toast-action-btn';
      undoButton.textContent = 'Urungkan';
      const pending = { id, timer: null, toast };
      undoButton.addEventListener('click', async () => {
        if (lastDismissedNotif !== pending) return;
        clearTimeout(pending.timer);
        state.settings.dismissedNotifIds = (state.settings.dismissedNotifIds || []).filter(itemId => itemId !== id);
        if (id.startsWith('update-')) saveDismissedUpdateNotificationIds(getDismissedUpdateNotificationIds().filter(itemId => itemId !== id));
        lastDismissedNotif = null;
        toast.remove();
        await saveState();
        renderNotifications();
        updateNotifBadge();
      });
      toast.append(icon, message, undoButton);
      wrap.appendChild(toast);
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: toast });
      pending.timer = setTimeout(() => {
        toast.classList.add('is-leaving');
        setTimeout(() => toast.remove(), 180);
        if (lastDismissedNotif === pending) lastDismissedNotif = null;
      }, 2420);
      lastDismissedNotif = pending;
    }

    async function dismissNotification(id, wrapper) {
      if (!id) return;
      if (wrapper) wrapper.classList.add('is-removing');
      state.settings.dismissedNotifIds = [...new Set([...(state.settings.dismissedNotifIds || []), id])];
      if (id.startsWith('update-')) saveDismissedUpdateNotificationIds([...getDismissedUpdateNotificationIds(), id]);
      openNotifSwipeId = null;
      updateNotifBadge();
      await saveState();
      showUndoToast(id);
      setTimeout(() => renderNotifications(), 230);
    }

    function triggerHaptic(duration = 10) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(duration);
      } catch (err) {}
    }

    /* =========================================================================
       4. THEME & NAVIGATION
    ========================================================================= */
    function syncThemeColor() {
      const meta = document.getElementById('themeColorMeta');
      if (!meta) return;
      const background = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      if (background) meta.content = background;
    }

    function getChartCategoryColors() {
      const css = getComputedStyle(document.documentElement);
      return ['--chart-primary', '--accent', '--accent-light', '--chart-secondary', '--success', '--warning', '--danger', '--accent-2']
        .map(name => css.getPropertyValue(name).trim())
        .filter(Boolean);
    }

    function applyTheme() {
      document.documentElement.setAttribute('data-theme', state.theme);
      const activeColorTheme = THEME_LABELS[state.colorTheme] ? state.colorTheme : 'indigo';
      document.documentElement.setAttribute('data-color-theme', activeColorTheme);
      document.documentElement.classList.add('theme-ready');
      const isDark = state.theme === 'dark';
      document.querySelectorAll('[data-theme-mode]').forEach(button => {
        const active = button.dataset.themeMode === state.theme;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('[data-setup-theme-mode]').forEach(button => {
        const active = button.dataset.setupThemeMode === state.theme;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      const settingsThemeStatus = document.getElementById('settingsThemeStatus');
      if (settingsThemeStatus) settingsThemeStatus.textContent = isDark ? 'Gelap aktif' : 'Terang aktif';
      document.getElementById('sidebarThemeLabel').textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
      const iconName = isDark ? 'sun' : 'moon';
      ['sidebarThemeIcon', 'mobileThemeIcon', 'settingsThemeIcon'].forEach(id => {
        const el = document.getElementById(id);
        el?.setAttribute('data-lucide', iconName);
      });
      document.querySelectorAll('.accent-swatch').forEach(button => {
        const active = ACCENT_SWATCH_THEMES[button.dataset.theme] === activeColorTheme;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      const accentLabel = document.getElementById('currentAccentLabel');
      if (accentLabel) accentLabel.textContent = `${ACCENT_SHORT_LABELS[activeColorTheme]} aktif`;
      syncThemeColor();
    }

    const BOTTOM_NAV_TABS = ['home', 'wallets', 'stats', 'history', 'settings'];
    let bottomNavIndicatorInitialized = false;

    function updateBottomNavIndicator(tab, initial = false) {
      const indicator = document.querySelector('.bottom-nav-indicator');
      if (!indicator) return;
      const index = BOTTOM_NAV_TABS.indexOf(tab);
      if (index < 0) return;
      const skipMotion = initial || !bottomNavIndicatorInitialized;
      if (skipMotion) indicator.style.transition = 'none';
      indicator.style.transform = `translateX(calc(${index * 100}% + ${index * 4}px))`;
      if (skipMotion) {
        indicator.getBoundingClientRect();
        indicator.style.removeProperty('transition');
        bottomNavIndicatorInitialized = true;
      }
    }

    function getSavedSessionTab() {
      try {
        const savedTab = sessionStorage.getItem(LAST_TAB_SESSION_KEY);
        return VALID_TABS.has(savedTab) ? savedTab : '';
      } catch (err) {
        return '';
      }
    }

    function saveSessionTab(tab) {
      if (!VALID_TABS.has(tab)) return;
      try {
        sessionStorage.setItem(LAST_TAB_SESSION_KEY, tab);
      } catch (err) {}
    }

    async function switchTab(tab) {
      const targetTab = VALID_TABS.has(tab) ? tab : 'home';
      state.activeTab = targetTab;
      saveSessionTab(targetTab);
      balanceCountUpGeneration++;
      pendingTabEntrance = lastRenderedTab === targetTab ? null : targetTab;
      lastRenderedTab = targetTab;
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(`screen-${targetTab}`).classList.add('active');
      document.querySelectorAll('[data-nav]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.nav === targetTab);
      });
      updateBottomNavIndicator(targetTab);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      applyTheme();
      if (targetTab === 'settings') renderSettings();
      else if (targetTab === 'home') renderHome();
      else if (targetTab === 'wallets') renderWallets();
      else if (targetTab === 'stats') renderStats();
      else if (targetTab === 'history') renderHistory();
      refreshLucideIcons();
      fitAllCurrencyTexts();
      pendingTabEntrance = null;
    }

    /* =========================================================================
       5. VIEW RENDERERS
    ========================================================================= */
    function buildTxRowHTML(tx) {
      const sign = tx.type === 'income' ? '+ ' : (tx.type === 'expense' ? '- ' : '');
      const amountText = state.hideBalance ? displayRp(tx.amount) : `${sign}${displayRp(tx.amount)}`;
      const walletText = tx.type === 'transfer'
        ? `${getWalletName(tx.walletId)} → ${getWalletName(tx.toWalletId)}`
        : getWalletName(tx.walletId);
      return `
        <button class="tx-row" data-edit-tx="${escapeHtml(tx.id)}" aria-label="Edit ${escapeHtml(tx.title)}">
          <div class="tx-badge ${escapeHtml(tx.type)}">
            <i data-lucide="${getTxIconName(tx)}" style="width:20px;height:20px;"></i>
          </div>
          <div class="tx-main">
            <div class="tx-title">${escapeHtml(tx.title)}</div>
            <div class="tx-meta"><span class="tx-cat-chip">${escapeHtml(tx.category)}</span><span class="tx-time">${escapeHtml(getTransactionTime(tx))}</span></div>
          </div>
          <div class="tx-right">
            <div class="tx-amount tabular ${escapeHtml(tx.type)}">${escapeHtml(amountText)}</div>
            <div class="tx-wallet-tag">${escapeHtml(walletText)}</div>
          </div>
        </button>
      `;
    }

    function renderHome() {
      const name = state.userName || 'Teman Cuan';
      document.getElementById('userGreeting').textContent = name;
      const totalBalance = getTotalBalance();
      const homeBalance = document.getElementById('homeTotalBalance');
      homeBalance.textContent = displayRp(totalBalance);
      if (pendingTabEntrance === 'home') animateBalanceCount(homeBalance, totalBalance);
      document.getElementById('homeWalletMeta').textContent = `${state.wallets.length} dompet aktif`;
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthTransactions = state.transactions.filter(tx => tx.date?.startsWith(monthKey));
      const monthlyIncome = monthTransactions.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      const monthlyExpense = monthTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      const cashFlowRate = monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0;
      const heroProgressFill = document.getElementById('heroProgressFill');
      if (heroProgressFill) {
        const progress = Math.min(100, Math.max(0, cashFlowRate));
        heroProgressFill.style.width = `${state.hideBalance ? 0 : progress}%`;
      }
      const trendBadge = document.getElementById('homeTrendBadge');
      if (trendBadge) {
        const trendText = trendBadge.querySelector('span');
        if (trendText) trendText.textContent = state.hideBalance ? '•••% bulan ini' : `${cashFlowRate}% bulan ini`;
        const trendIcon = trendBadge.querySelector('i, svg');
        if (trendIcon) trendIcon.setAttribute('data-lucide', cashFlowRate >= 0 ? 'trending-up' : 'trending-down');
        trendBadge.setAttribute('aria-label', state.hideBalance ? 'Arus kas bulan ini disembunyikan' : `Arus kas bulan ini ${cashFlowRate}% dari pemasukan`);
      }
      const balanceIcon = document.getElementById('toggleBalanceIcon');
      if (balanceIcon) balanceIcon.setAttribute('data-lucide', state.hideBalance ? 'eye-off' : 'eye');
      const toggleBalanceButton = document.getElementById('toggleBalanceBtn');
      if (toggleBalanceButton) toggleBalanceButton.setAttribute('aria-label', state.hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo');

      const walletsPreview = document.getElementById('homeWalletsPreview');
      if (walletsPreview) {
        const walletIcons = { Bank: 'landmark', 'E-Wallet': 'smartphone', Tunai: 'banknote' };
        const walletClasses = { Bank: 'is-bank', 'E-Wallet': 'is-ewallet', Tunai: 'is-cash' };
        walletsPreview.innerHTML = state.wallets.length
          ? getHomeWalletOrder().map(wallet => {
              const balance = getWalletBalance(wallet.id);
              const walletType = walletIcons[wallet.type] || 'wallet';
              const walletClass = walletClasses[wallet.type] || 'is-bank';
              const account = String(wallet.account || '').trim();
              const accountDigits = account.replace(/\D/g, '');
              const maskedAccount = accountDigits.length >= 4
                ? `•••• ${accountDigits.slice(-4)}`
                : (account || wallet.type || 'Dompet');
              const amount = state.hideBalance ? 'Rp •••••' : formatRp(balance);
              return `<button type="button" class="home-wallet-mini-card ${walletClass}" data-nav="wallets" data-wallet-id="${escapeHtml(wallet.id)}" aria-label="Buka dompet ${escapeHtml(wallet.name)}">
                <span class="home-wallet-mini-header">
                  <span class="home-wallet-mini-icon"><i data-lucide="${walletType}" aria-hidden="true"></i></span>
                  <span class="home-wallet-mini-name">${escapeHtml(wallet.name)}</span>
                </span>
                <span class="home-wallet-account">${escapeHtml(maskedAccount)}</span>
                <span class="home-wallet-balance tabular${balance < 0 && !state.hideBalance ? ' is-negative' : ''}">${escapeHtml(amount)}</span>
              </button>`;
            }).join('')
          : '<div class="home-wallet-empty">Belum ada dompet. Tambahkan dompet untuk melihat saldonya di sini.</div>';
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: walletsPreview });
      }

      const recent = sortTxDesc(state.transactions).slice(0, 6);
      if (pendingTabEntrance === 'home') {
        staggerEntrance(walletsPreview?.querySelectorAll('.home-wallet-mini-card') || []);
        staggerEntrance(document.querySelectorAll('#screen-home .quick-tile, #screen-home .hero-action-btn'));
      }
      const listEl = document.getElementById('homeRecentList');
      if (listEl) {
        const groups = new Map();
        recent.forEach(tx => {
          const key = tx.date || '';
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(tx);
        });
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const today = getTodayStr();
        const yesterday = getYesterdayStr();
        const currentYear = new Date().getFullYear();
        const formatGroupDate = dateStr => {
          const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
          if (!parts) return 'Tanggal';
          const [, year, month, day] = parts;
          const shortDate = `${day} ${monthNames[Number(month) - 1] || ''}`.trim();
          if (dateStr === today) return `Hari Ini — ${shortDate}`;
          if (dateStr === yesterday) return `Kemarin — ${shortDate}`;
          return Number(year) === currentYear ? shortDate : `${shortDate} ${year}`;
        };
        const walletLabel = tx => tx.type === 'transfer'
          ? `${getWalletName(tx.walletId)} → ${getWalletName(tx.toWalletId)}`
          : getWalletName(tx.walletId);
        const amountLabel = tx => {
          if (state.hideBalance) return displayRp(tx.amount);
          if (tx.type === 'income') return `+ ${formatRp(tx.amount)}`;
          if (tx.type === 'expense') return `- ${formatRp(tx.amount)}`;
          return `↔ ${formatRp(tx.amount)}`;
        };
        listEl.innerHTML = recent.length
          ? [...groups.entries()].map(([date, items], groupIndex) => `
              <section class="tx-date-group">
                <h3 class="tx-date-group-header${groupIndex === 0 ? ' is-first' : ''}">${escapeHtml(formatGroupDate(date))}</h3>
                <div class="tx-group-card">${items.map(tx => `
                  <button class="tx-row home-recent-row" data-edit-tx="${escapeHtml(tx.id)}" aria-label="Edit ${escapeHtml(tx.title)}">
                    <div class="tx-badge ${escapeHtml(tx.type)}"><i data-lucide="${getTxIconName(tx)}" style="width:20px;height:20px;"></i></div>
                    <div class="tx-main">
                      <div class="tx-title">${escapeHtml(tx.title)}</div>
                      <div class="tx-meta"><span class="tx-cat-chip">${escapeHtml(tx.category)}</span><span class="tx-time">${escapeHtml(getTransactionTime(tx))}</span></div>
                    </div>
                    <div class="tx-right">
                      <div class="tx-amount tabular ${escapeHtml(tx.type)}">${escapeHtml(amountLabel(tx))}</div>
                      <div class="tx-wallet-tag">${escapeHtml(walletLabel(tx))}</div>
                    </div>
                  </button>
                `).join('')}</div>
              </section>
            `).join('')
          : `<div class="empty-state"><div class="empty-icon"><i data-lucide="inbox"></i></div><p class="page-sub" style="margin-bottom:12px;">Belum ada transaksi. Catat yang pertama untuk mulai melihat arus kasmu.</p><button class="btn btn-primary" data-empty-add><i data-lucide="plus"></i><span>Catat Transaksi Pertama</span></button></div>`;
        if (pendingTabEntrance === 'home') staggerEntrance(listEl.querySelectorAll('.tx-row'));
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: listEl });
      }
      fitAllCurrencyTexts();
      updateNotifBadge();
    }

    function renderWallets() {
      const totalBalance = getTotalBalance();
      const walletsBalance = document.getElementById('walletsTotalNet');
      walletsBalance.textContent = displayRp(totalBalance);
      if (pendingTabEntrance === 'wallets') animateBalanceCount(walletsBalance, totalBalance);
      document.getElementById('walletsCountMeta').textContent = `${state.wallets.length} dompet aktif`;
      const walletsListEl = document.getElementById('walletGrid');
      const walletGroups = [
        { type: 'Bank', label: 'BANK', icon: 'landmark' },
        { type: 'E-Wallet', label: 'E-WALLET', icon: 'smartphone' },
        { type: 'Tunai', label: 'TUNAI', icon: 'banknote' }
      ];
      walletsListEl.innerHTML = state.wallets.length
        ? walletGroups.map(group => {
          const groupWallets = state.wallets.filter(wallet => wallet.type === group.type);
          if (!groupWallets.length) return '';
          return `
            <section class="wallet-group" aria-label="${group.label} (${groupWallets.length})">
              <h2 class="wallet-group-header">${group.label} (${groupWallets.length})</h2>
              <div class="wallet-group-items">
                ${groupWallets.map(w => {
                  const balance = getWalletBalance(w.id);
                  const account = String(w.account || '').trim();
                  const accountDigits = account.replace(/\D/g, '');
                  const hasCopyableAccount = account.length > 0 && accountDigits.length > 0;
                  const maskedAccount = accountDigits.length >= 4
                    ? `•••• ${accountDigits.slice(-4)}`
                    : (w.type || 'Dompet');
                  const amount = state.hideBalance ? 'Rp •••••' : formatRp(balance);
                  return `
                    <div class="wallet-row wallet-card">
                      <div class="wallet-card-left">
                        <div class="wallet-icon"><i data-lucide="${group.icon}" aria-hidden="true"></i></div>
                        <div class="wallet-card-info">
                          <div class="wallet-account-line">
                            <span class="wallet-name">${escapeHtml(w.name)}</span>
                            ${hasCopyableAccount ? `<span class="wallet-sub">${escapeHtml(maskedAccount)}</span><button type="button" class="wallet-copy-btn" data-copy-account="${escapeHtml(account)}" aria-label="Salin nomor rekening atau akun ${escapeHtml(w.name)}" title="Salin nomor rekening atau akun"><i data-lucide="copy" aria-hidden="true"></i></button>` : ''}
                          </div>
                          <div class="wallet-bal wallet-balance tabular${balance < 0 && !state.hideBalance ? ' negative wallet-balance-negative text-orange' : ''}">${escapeHtml(amount)}</div>
                        </div>
                      </div>
                      <div class="wallet-btns wallet-card-actions">
                        <button type="button" class="wallet-icon-btn" data-edit-wallet="${escapeHtml(w.id)}" title="Edit dompet" aria-label="Edit ${escapeHtml(w.name)}">
                          <i data-lucide="pencil" aria-hidden="true"></i>
                        </button>
                        <button type="button" class="wallet-icon-btn" data-quick-transfer="${escapeHtml(w.id)}" title="Transfer dari dompet" aria-label="Transfer dari ${escapeHtml(w.name)}">
                          <i data-lucide="arrow-left-right" aria-hidden="true"></i>
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>
          `;
        }).join('')
        : '<div class="empty-state wallet-empty-state"><div class="empty-icon"><i data-lucide="wallet"></i></div><p class="page-sub">Belum ada dompet. Tambahkan dompet untuk melihat saldonya di sini.</p></div>';
      if (pendingTabEntrance === 'wallets') staggerEntrance(walletsListEl.querySelectorAll('.wallet-row'));
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: walletsListEl });
      fitAllCurrencyTexts();
    }

    const walletCopyResetTimers = new WeakMap();

    async function copyWalletAccount(button) {
      const account = button.getAttribute('data-copy-account') || '';
      if (!account) return;

      try {
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') throw new Error('Clipboard API unavailable');
          await navigator.clipboard.writeText(account);
        } catch {
          const textarea = document.createElement('textarea');
          textarea.value = account;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          textarea.style.pointerEvents = 'none';
          document.body.appendChild(textarea);
          textarea.select();
          textarea.setSelectionRange(0, textarea.value.length);
          const copied = document.execCommand('copy');
          textarea.remove();
          if (!copied) throw new Error('Clipboard copy failed');
        }

        const previousTimer = walletCopyResetTimers.get(button);
        if (previousTimer) clearTimeout(previousTimer);
        button.classList.add('is-copied');
        button.innerHTML = '<i data-lucide="check" aria-hidden="true"></i>';
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: button });
        walletCopyResetTimers.set(button, setTimeout(() => {
          if (!button.isConnected) return;
          button.classList.remove('is-copied');
          button.innerHTML = '<i data-lucide="copy" aria-hidden="true"></i>';
          if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: button });
          walletCopyResetTimers.delete(button);
        }, 1500));
        showToast('Nomor rekening disalin');
      } catch {
        showToast('Gagal menyalin nomor rekening', 'warning');
      }
    }

    function animateBalanceCount(element, target) {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (state.hideBalance || reducedMotion) {
        element.textContent = displayRp(target);
        fitBalanceText(element, { minPx: 16 });
        return;
      }
      const generation = ++balanceCountUpGeneration;
      const startTime = performance.now();
      const duration = 350;
      const tick = (now) => {
        if (generation !== balanceCountUpGeneration || state.hideBalance) return;
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = formatRp(target * eased);
        fitBalanceText(element, { minPx: 16 });
        if (progress < 1) requestAnimationFrame(tick);
        else {
          element.textContent = formatRp(target);
          fitBalanceText(element, { minPx: 16 });
        }
      };
      element.textContent = formatRp(0);
      fitBalanceText(element, { minPx: 16 });
      requestAnimationFrame(tick);
    }

    function staggerEntrance(items) {
      Array.from(items).slice(0, 12).forEach((item, index) => {
        item.classList.add('micro-enter');
        item.style.animationDelay = `${Math.min(index * 40, 240)}ms`;
      });
    }

    function animateBalanceRefresh() {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('.balance-amount, .wallet-bal, .tx-amount, .kpi-val, #donutCenterVal, .history-summary-in, .history-summary-out, #homeTrendBadge').forEach((element) => {
        balanceRefreshAnimations.get(element)?.cancel();
        if (typeof element.animate === 'function') {
          const animation = element.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 150, easing: 'ease' });
          balanceRefreshAnimations.set(element, animation);
          animation.onfinish = () => balanceRefreshAnimations.delete(element);
        } else {
          element.classList.remove('balance-refresh');
          requestAnimationFrame(() => element.classList.add('balance-refresh'));
          window.setTimeout(() => element.classList.remove('balance-refresh'), 180);
        }
      });
    }

    function renderStats() {
      const period = document.getElementById('statsPeriodSelect').value || '6m';
      const now = new Date();
      const txYears = state.transactions
        .map(tx => Number(String(tx.date || '').slice(0, 4)))
        .filter(year => Number.isInteger(year) && year >= 1000 && year <= 9999);
      const activeYear = period === 'year' && txYears.length ? Math.max(...txYears) : now.getFullYear();
      const monthDefs = period === 'year'
        ? Array.from({ length: 12 }, (_, index) => ({ year: activeYear, month: index }))
        : Array.from({ length: 6 }, (_, index) => {
            const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
            return { year: date.getFullYear(), month: date.getMonth() };
          });
      const monthlyTotals = monthDefs.map(({ year, month }) => {
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        const list = state.transactions.filter(tx => tx.date.startsWith(key));
        const inc = list.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + Number(tx.amount), 0);
        const exp = list.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + Number(tx.amount), 0);
        return { key, year, month, label: MONTH_LABELS[month], inc, exp, net: inc - exp };
      });

      let selectedMonth = monthlyTotals.find(month => month.key === state.selectedMonth);
      if (!selectedMonth) selectedMonth = monthlyTotals[monthlyTotals.length - 1];
      state.selectedMonth = selectedMonth.key;
      document.querySelectorAll('[data-stats-period]').forEach((button) => {
        const active = button.dataset.statsPeriod === period;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      document.getElementById('statsActiveTooltipText').textContent = state.hideBalance
        ? `${selectedMonth.label} · Bersih Rp ••••••`
        : `${selectedMonth.label} · Bersih ${selectedMonth.net >= 0 ? '+' : ''}${formatRp(selectedMonth.net)}`;
      const activeTxs = period === 'year'
        ? state.transactions.filter(tx => tx.date.startsWith(`${activeYear}-`))
        : state.transactions.filter(tx => tx.date.startsWith(selectedMonth.key));
      const totals = period === 'year'
        ? monthlyTotals.reduce((sum, month) => ({ inc: sum.inc + month.inc, exp: sum.exp + month.exp, net: sum.net + month.net }), { inc: 0, exp: 0, net: 0 })
        : selectedMonth;
      const savingRate = totals.inc > 0 ? Math.round((totals.net / totals.inc) * 100) : 0;
      const periodLabel = period === 'year' ? `Tahun ${activeYear}` : `${selectedMonth.label} ${selectedMonth.year}`;

      document.getElementById('statsKpiGrid').innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">Pemasukan (${escapeHtml(periodLabel)})</div>
          <div class="kpi-val tabular" style="color:var(--success-text);">${displayRp(totals.inc)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Pengeluaran (${escapeHtml(periodLabel)})</div>
          <div class="kpi-val tabular" style="color:var(--danger-text);">${displayRp(totals.exp)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Arus Kas Bersih</div>
          <div class="kpi-val tabular" style="color:${totals.net >= 0 ? 'var(--accent-text)' : 'var(--danger-text)'};">${displayRp(totals.net)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Rasio Tabungan</div>
          <div class="kpi-val tabular">${savingRate}%</div>
        </div>
      `;
      if (pendingTabEntrance === 'stats') staggerEntrance(document.querySelectorAll('#statsKpiGrid .kpi-card'));

      document.getElementById('topCatMonthLabel').textContent = periodLabel;
      const catMap = {};
      activeTxs.filter(tx => tx.type === 'expense').forEach(tx => {
        catMap[tx.category] = (catMap[tx.category] || 0) + Number(tx.amount);
      });
      const catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
      const categoryColors = getChartCategoryColors();
      const topEl = document.getElementById('topCategoriesList');
      if (!catEntries.length) {
        topEl.innerHTML = state.transactions.length
          ? `<div class="empty-state" style="padding:20px;"><p class="page-sub">Belum ada pengeluaran pada ${escapeHtml(periodLabel)}.</p></div>`
          : `<div class="empty-state" style="padding:20px;"><p class="page-sub" style="margin-bottom:12px;">Statistik akan muncul setelah kamu mencatat transaksi.</p><button class="btn btn-primary" data-empty-add><i data-lucide="plus"></i><span>Catat Transaksi Pertama</span></button></div>`;
      } else {
        topEl.innerHTML = catEntries.map(([category, value], index) => {
          const pct = totals.exp > 0 ? Math.round((value / totals.exp) * 100) : 0;
          const color = categoryColors[index % categoryColors.length];
          return `
            <button class="cat-bar-item" data-jump-category="${escapeHtml(category)}">
              <div class="cat-bar-top">
                <span style="display:flex;align-items:center;"><span class="dot" style="background:${color};"></span>${escapeHtml(category)}</span>
                <span class="tabular">${displayRp(value)} (${pct}%) <i data-lucide="arrow-right" style="width:14px;height:14px;vertical-align:middle;"></i></span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;background:${color};"></div>
              </div>
            </button>
          `;
        }).join('');
      }
      if (pendingTabEntrance === 'stats') staggerEntrance(topEl.querySelectorAll('.cat-bar-item'));

      if (window.Chart && state.activeTab === 'stats') renderCharts(monthlyTotals, activeTxs, selectedMonth);
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
      fitAllCurrencyTexts();
    }

    function renderCharts(monthlyTotals, activeTxs, selectedMonth) {
      if (state.activeTab !== 'stats') return;
      const css = getComputedStyle(document.documentElement);
      const barIncomeActive = css.getPropertyValue('--accent').trim();
      const barExpenseActive = css.getPropertyValue('--chart-expense-active').trim();
      const chartMuted = css.getPropertyValue('--chart-muted').trim();
      const accent = css.getPropertyValue('--accent').trim();
      const accentText = css.getPropertyValue('--accent-text').trim();
      const success = css.getPropertyValue('--success').trim();
      const textMuted = css.getPropertyValue('--text-muted').trim();
      const borderCol = css.getPropertyValue('--border').trim();
      const surfaceCol = css.getPropertyValue('--surface').trim();
      const categoryColors = getChartCategoryColors();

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
              backgroundColor: monthlyTotals.map(m => m.key === state.selectedMonth ? barIncomeActive : chartMuted),
              borderRadius: 8,
              maxBarThickness: monthlyTotals.length > 6 ? 10 : 18
            },
            {
              label: 'Pengeluaran',
              data: monthlyTotals.map(m => m.exp),
              backgroundColor: monthlyTotals.map(m => m.key === state.selectedMonth ? barExpenseActive : chartMuted),
              borderRadius: 8,
              maxBarThickness: monthlyTotals.length > 6 ? 10 : 18
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onResize: (chart) => window.requestAnimationFrame(() => positionStatsActiveTooltip(chart, monthlyTotals)),
          onClick: async (evt, els) => {
            if (els.length > 0) {
              const idx = els[0].index;
              state.selectedMonth = monthlyTotals[idx].key;
              await saveState();
              renderStats();
              if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
            }
          },
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textMuted, maxRotation: 0, autoSkip: true, maxTicksLimit: 12, font: { family: 'Outfit', size: 11, weight: '600' } }
            },
            y: {
              beginAtZero: true,
              grid: { color: borderCol, borderDash: [3, 4], drawTicks: false },
              ticks: {
                color: textMuted,
                maxTicksLimit: 3,
                maxRotation: 0,
                font: { family: 'Outfit', size: 11 },
                callback: v => state.hideBalance ? '•••' : (v >= 1000000 ? (v / 1000000).toFixed(0) + 'jt' : (v / 1000) + 'rb')
              }
            }
          }
        }
      });
      positionStatsActiveTooltip(barChartInst, monthlyTotals);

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
            backgroundColor: entries.length ? entries.map((_, i) => categoryColors[i % categoryColors.length]) : [borderCol],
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
                label: ctx => ` ${ctx.label}: ${displayRp(ctx.raw)} (${total > 0 ? Math.round((ctx.raw / total) * 100) : 0}%)`
              }
            }
          }
        }
      });

      const leg = document.getElementById('donutLegend');
      leg.innerHTML = entries.length
        ? entries.slice(0, 5).map(([k, v], i) => `
          <div class="donut-legend-row">
            <span style="display:flex;align-items:center;"><span class="dot" style="background:${categoryColors[i % categoryColors.length]};"></span>${escapeHtml(k)}</span>
            <span class="tabular">${displayRp(v)} <span style="color:var(--text-muted);font-weight:500;">(${Math.round((v / total) * 100)}%)</span></span>
          </div>
        `).join('')
        : `<p class="page-sub" style="text-align:center;">Belum ada data pada bulan ini.</p>`;

      // 3. Line Chart Tren Saldo & Arus Kas Bersih
      let runningBal = state.wallets.reduce((sum, wallet) => sum + Number(wallet.initialBalance || 0), 0);
      const firstVisibleMonth = monthlyTotals[0]?.key || '';
      state.transactions.filter(tx => tx.date < firstVisibleMonth).forEach(tx => {
        if (tx.type === 'income') runningBal += Number(tx.amount);
        if (tx.type === 'expense') runningBal -= Number(tx.amount);
      });
      const saldoPoints = monthlyTotals.map(m => {
        runningBal += m.net;
        return runningBal;
      });
      const selectedIndex = monthlyTotals.findIndex(month => month.key === selectedMonth.key);
      const activeIndex = selectedIndex >= 0 ? selectedIndex : monthlyTotals.length - 1;
      const activeMonth = monthlyTotals[activeIndex];
      const activeBalance = saldoPoints[activeIndex] || 0;
      const activeBalanceAbs = Math.abs(activeBalance);
      const compactTrendBalance = activeBalanceAbs >= 1000000
        ? `${activeBalance < 0 ? '-' : ''}Rp ${(activeBalanceAbs / 1000000).toFixed(1)}jt`
        : (activeBalanceAbs >= 1000
          ? `${activeBalance < 0 ? '-' : ''}Rp ${Math.round(activeBalanceAbs / 1000)}rb`
          : formatRp(activeBalance));
      const previousBalance = activeIndex > 0 ? saldoPoints[activeIndex - 1] : activeBalance - activeMonth.net;
      const balanceGrowth = previousBalance === 0 ? null : ((activeBalance - previousBalance) / Math.abs(previousBalance)) * 100;
      const hiddenBalance = `Rp ${String.fromCharCode(0x2022).repeat(6)}`;
      document.getElementById('trendBalanceLabel').textContent = `Saldo Akhir ${activeMonth.label}`;
      document.getElementById('trendCashflowLabel').textContent = `Arus Kas ${activeMonth.label}`;
      document.getElementById('trendBalanceValue').textContent = state.hideBalance ? hiddenBalance : formatRp(activeBalance);
      document.getElementById('trendCashflowValue').textContent = state.hideBalance
        ? hiddenBalance
        : `${activeMonth.net >= 0 ? '+' : '-'}${formatRp(Math.abs(activeMonth.net))}`;
      const growthBadge = document.getElementById('trendGrowthBadge');
      growthBadge.textContent = state.hideBalance
        ? `${String.fromCharCode(0x2022).repeat(3)}%`
        : (balanceGrowth === null ? '—' : `${balanceGrowth > 0 ? '+' : ''}${Math.round(balanceGrowth)}%`);
      growthBadge.style.color = balanceGrowth === null ? textMuted : (balanceGrowth >= 0 ? 'var(--success-text)' : 'var(--danger-text)');
      const trendCanvas = document.getElementById('trendBalanceChart');
      if (trendChartInst) trendChartInst.destroy();
      const trendActiveLabelPlugin = {
        id: 'trend-active-balance-label',
        afterDatasetsDraw(chart) {
          const point = chart.getDatasetMeta(0).data[activeIndex];
          if (!point) return;
          const { ctx, chartArea } = chart;
          ctx.save();
          ctx.fillStyle = accentText;
          ctx.font = `700 11px 'Outfit', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          const label = state.hideBalance ? hiddenBalance : compactTrendBalance;
          const labelX = Math.max(chartArea.left + ctx.measureText(label).width / 2, Math.min(chartArea.right - ctx.measureText(label).width / 2, point.x));
          ctx.fillText(label, labelX, Math.max(chartArea.top + 15, point.y - 7));
          ctx.restore();
        }
      };
      trendChartInst = new Chart(trendCanvas, {
        type: 'line',
        plugins: [trendActiveLabelPlugin],
        data: {
          labels: monthlyTotals.map(m => m.label),
          datasets: [
            {
              label: 'Tren Saldo',
              data: saldoPoints,
              borderColor: accent,
              backgroundColor: accent,
              fill: false,
              tension: 0.35,
              borderWidth: 2,
              pointRadius: context => context.dataIndex === activeIndex ? 3.5 : 0,
              pointHoverRadius: 4,
              pointHitRadius: 8,
              pointBackgroundColor: accent
            },
            {
              label: 'Arus Kas Bersih',
              data: monthlyTotals.map(m => m.net),
              borderColor: success,
              backgroundColor: 'transparent',
              borderDash: [5, 4],
              tension: 0.35,
              borderWidth: 2,
              pointRadius: context => context.dataIndex === activeIndex ? 3 : 0,
              pointHoverRadius: 4,
              pointHitRadius: 8,
              pointBackgroundColor: success
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: { label: ctx => ` ${ctx.dataset.label}: ${state.hideBalance ? hiddenBalance : displayRp(ctx.raw)}` }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textMuted, font: { family: 'Outfit', size: 11, weight: '600' } }
            },
            y: {
              beginAtZero: true,
              grid: { color: borderCol, borderDash: [3, 4], drawTicks: false },
              ticks: {
                color: textMuted,
                count: 3,
                maxTicksLimit: 3,
                maxRotation: 0,
                font: { family: 'Outfit', size: 11 },
                callback: v => state.hideBalance ? '•••' : (Math.abs(v) >= 1000000 ? (v / 1000000).toFixed(0) + 'jt' : (v / 1000) + 'rb')
              }
            }
          }
        }
      });
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }

    function positionStatsActiveTooltip(chart, monthlyTotals) {
      if (!chart?.scales?.x || !chart?.scales?.y) return;
      const selectedIndex = monthlyTotals.findIndex(month => month.key === state.selectedMonth);
      const selectedMonth = monthlyTotals[selectedIndex];
      const stage = document.getElementById('statsChartStage');
      const tooltip = document.getElementById('statsActiveTooltip');
      if (!selectedMonth || !stage || !tooltip) return;
      const width = stage.clientWidth;
      const tooltipHalf = tooltip.offsetWidth / 2;
      const rawX = chart.scales.x.getPixelForTick(selectedIndex);
      const x = Math.max(tooltipHalf + 4, Math.min(width - tooltipHalf - 4, rawX));
      const value = Math.max(selectedMonth.inc, selectedMonth.exp);
      const barTop = chart.scales.y.getPixelForValue(value);
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${Math.max(24, barTop - 8)}px`;
    }

    function renderHistory() {
      // Populate dropdowns
      const catSel = document.getElementById('historyCategoryFilter');
      const curCat = catSel.value;
      const allCats = Array.from(new Set([...CATEGORIES.income, ...CATEGORIES.expense, 'Top Up e-Wallet']));
      catSel.innerHTML = `<option value="all">Semua Kategori</option>` + allCats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
      catSel.value = [...catSel.options].some(o => o.value === curCat) ? curCat : 'all';

      const wSel = document.getElementById('historyWalletFilter');
      const curW = wSel.value;
      wSel.innerHTML = `<option value="all">Semua Dompet</option>` + state.wallets.map(w => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`).join('');
      wSel.value = [...wSel.options].some(o => o.value === curW) ? curW : 'all';

      const hasActiveFilter = historyType !== 'all' || catSel.value !== 'all' || wSel.value !== 'all';
      document.getElementById('historyFilterDot').hidden = !hasActiveFilter;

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
        <span class="history-summary-count"><strong>${filtered.length}</strong> transaksi</span>
        <div class="history-summary-totals tabular">
          <span class="history-summary-in">Masuk: ${displayRp(totIn)}</span>
          <span class="history-summary-out">Keluar: ${displayRp(totOut)}</span>
        </div>
      `;

      const wrap = document.getElementById('historyListWrap');
      if (!filtered.length) {
        const noTransactions = state.transactions.length === 0;
        wrap.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i data-lucide="${noTransactions ? 'inbox' : 'search-x'}"></i></div>
            <p style="font-weight:700;margin-bottom:4px;">${noTransactions ? 'Belum ada transaksi' : 'Tidak ada transaksi ditemukan'}</p>
            <p class="page-sub" style="margin-bottom:14px;">${noTransactions ? 'Catat transaksi pertama untuk mulai melihat riwayatmu.' : 'Coba reset filter atau catat transaksi baru.'}</p>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              ${noTransactions ? '' : '<button class="btn btn-secondary" id="emptyResetBtn"><i data-lucide="rotate-ccw"></i><span>Reset Filter</span></button>'}
              <button class="btn btn-primary" data-empty-add><i data-lucide="plus"></i><span>${noTransactions ? 'Catat Transaksi Pertama' : 'Catat Transaksi'}</span></button>
            </div>
          </div>
        `;
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
        fitAllCurrencyTexts();
        return;
      }

      const groups = {};
      filtered.forEach(tx => {
        if (!groups[tx.date]) groups[tx.date] = [];
        groups[tx.date].push(tx);
      });
      wrap.innerHTML = Object.entries(groups).map(([d, items]) => `
        <div class="date-header">${escapeHtml(formatDateIndo(d))}</div>
        <div class="tx-list">${items.map(buildTxRowHTML).join('')}</div>
      `).join('');
      if (pendingTabEntrance === 'history') staggerEntrance(wrap.querySelectorAll('.tx-row'));
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
      fitAllCurrencyTexts();
    }

    function syncBiometricSettingsUI() {
      const biometricToggle = document.getElementById('biometricToggle');
      const hasPin = !!state.settings.pinEnabled && !!state.settings.pinHash;
      const hasValidCredential = isValidBiometricCredentialId(state.settings.biometricCredentialId);
      const biometricActive = hasPin && state.settings.biometricEnabled && hasValidCredential;
      biometricToggle.disabled = hasPin && !biometricPlatformAvailable && window.isSecureContext !== false;
      biometricToggle.checked = biometricActive && biometricPlatformAvailable;
      document.getElementById('biometricStatus').textContent = !biometricPlatformAvailable
        ? 'Tidak didukung'
        : (!state.settings.pinEnabled || !state.settings.pinHash
          ? 'Butuh PIN'
          : (biometricActive ? 'Aktif' : 'Nonaktif'));
    }

    function renderSettings() {
      balanceCountUpGeneration++;
      document.getElementById('settingsUserName').value = state.userName || '';
      const autoLockToggle = document.getElementById('autoLockToggle');
      autoLockToggle.checked = !!state.settings.autoLockEnabled && state.settings.pinEnabled;
      document.getElementById('autoLockStatus').textContent = !state.settings.pinEnabled || !state.settings.pinHash
        ? 'Butuh PIN'
        : (state.settings.autoLockEnabled ? 'Aktif' : 'Nonaktif');
      document.getElementById('settingsPinToggle').checked = state.settings.pinEnabled;
      document.getElementById('settingsThemeStatus').textContent = state.theme === 'dark' ? 'Aktif' : 'Terang';
      document.getElementById('settingsPinStatus').textContent = state.settings.pinEnabled ? 'Aktif' : 'Nonaktif';
      const recoveryCodeSettingsRow = document.getElementById('recoveryCodeSettingsRow');
      if (recoveryCodeSettingsRow) recoveryCodeSettingsRow.hidden = !(state.settings.pinEnabled && state.settings.pinHash);
      syncBiometricSettingsUI();
      document.querySelectorAll('[data-setup-theme-mode]').forEach(button => {
        const active = button.dataset.setupThemeMode === state.theme;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('[data-setup-color-theme]').forEach(button => {
        button.classList.toggle('active', button.dataset.setupColorTheme === state.colorTheme);
      });
    }

    function renderAll() {
      balanceCountUpGeneration++;
      renderSettings();
      applyTheme();
      renderHome();
      renderWallets();
      renderStats();
      renderHistory();
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }

    function renderCategoryManager() {
      const type = document.getElementById('categoryTypeSelect').value;
      const list = document.getElementById('categoryManageList');
      list.innerHTML = CATEGORIES[type].map((category, index) => `
        <div class="category-manage-item">
          <span>${escapeHtml(category)}</span>
          <button type="button" class="category-remove-btn" data-remove-category data-category-type="${type}" data-category-index="${index}" aria-label="Hapus kategori ${escapeHtml(category)}" title="Hapus kategori"><i data-lucide="trash-2"></i></button>
        </div>
      `).join('');
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: list });
    }

    /* =========================================================================
       6. MODALS HELPERS
    ========================================================================= */
    function syncPinModalViewport() {
      const modal = document.getElementById('pinSetupModal');
      const viewport = window.visualViewport;
      if (!modal || !viewport) return;
      const kbOffset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      modal.style.setProperty('--vv-height', `${viewport.height}px`);
      modal.style.setProperty('--keyboard-offset', `${kbOffset}px`);
    }

    let keyboardInsetFrame = 0;
    let modalFocusScrollTimer = 0;
    function updateKeyboardInset() {
      const vv = window.visualViewport;
      const kbHeight = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
      document.documentElement.style.setProperty('--kb-offset', `${kbHeight}px`);
      document.body.classList.toggle('keyboard-open', kbHeight > 80);
    }

    function scheduleKeyboardInsetUpdate() {
      if (keyboardInsetFrame) cancelAnimationFrame(keyboardInsetFrame);
      keyboardInsetFrame = requestAnimationFrame(() => {
        keyboardInsetFrame = 0;
        updateKeyboardInset();
      });
    }

    function scrollFocusedModalFieldIntoView(event) {
      const target = event.target;
      if (!(target instanceof Element) || !target.matches('input, select, textarea')) return;
      const modal = target.closest('.modal-backdrop.open');
      if (!modal) return;
      clearTimeout(modalFocusScrollTimer);
      modalFocusScrollTimer = window.setTimeout(() => {
        if (!target.isConnected || document.activeElement !== target || !modal.classList.contains('open')) return;
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 220);
    }

    function startPinModalViewportSync() {
      const viewport = window.visualViewport;
      if (!viewport) return;
      stopPinModalViewportSync();
      pinModalViewport = viewport;
      pinModalViewportSync = syncPinModalViewport;
      viewport.addEventListener('resize', pinModalViewportSync);
      viewport.addEventListener('scroll', pinModalViewportSync);
      syncPinModalViewport();
    }

    function stopPinModalViewportSync() {
      if (pinModalViewport && pinModalViewportSync) {
        pinModalViewport.removeEventListener('resize', pinModalViewportSync);
        pinModalViewport.removeEventListener('scroll', pinModalViewportSync);
      }
      pinModalViewport = null;
      pinModalViewportSync = null;
      const modal = document.getElementById('pinSetupModal');
      if (modal) {
        modal.style.removeProperty('--vv-height');
        modal.style.removeProperty('--keyboard-offset');
      }
    }

    function syncRecoveryModalAccessibility() {
      const lockOverlay = document.getElementById('pinLockOverlay');
      const forgotOpen = document.getElementById('forgotPinModal').classList.contains('open');
      const pinSetupModal = document.getElementById('pinSetupModal');
      const recoveryPinOpen = pinSetupModal.classList.contains('open') && pinSetupModal.classList.contains('pin-recovery-reset');
      const deleteModal = document.getElementById('deleteAllDataModal');
      const deleteConfirmOpen = deleteModal.classList.contains('open') && deleteModal.classList.contains('pin-forgot-confirm');
      if (!lockOverlay.hidden && (forgotOpen || deleteConfirmOpen || recoveryPinOpen)) {
        lockOverlay.setAttribute('aria-hidden', 'true');
        lockOverlay.style.pointerEvents = 'none';
      } else {
        lockOverlay.removeAttribute('aria-hidden');
        lockOverlay.style.removeProperty('pointer-events');
      }
    }

    function showRecoveryCodeModal(code) {
      pendingRecoveryCode = code;
      recoveryCodeCloseAllowed = false;
      document.getElementById('recoveryCodeValue').textContent = code;
      document.getElementById('recoveryCodeSavedCheckbox').checked = false;
      document.getElementById('recoveryCodeDoneBtn').disabled = true;
      openModal('recoveryCodeModal');
    }

    function openModal(id) {
      document.getElementById(id).classList.add('open');
      if (id === 'pinSetupModal') {
        pinStep = 1;
        draftPin = '';
        document.getElementById('pinPrimaryInput').value = '';
        renderPinSetupStep();
        updatePinSetupDisplay();
        startPinModalViewportSync();
      }
      if (id === 'deleteAllDataModal') {
        resetDeleteAllDataModalFields();
      }
      syncRecoveryModalAccessibility();
      if ((id === 'forgotPinModal' || id === 'deleteAllDataModal') && !document.getElementById('pinLockOverlay').hidden) {
        document.querySelector(`#${id} .modal-sheet button:not([hidden])`)?.focus();
      }
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }
    function closeModal(id) {
      const modal = document.getElementById(id);
      if (id === 'recoveryCodeModal' && !recoveryCodeCloseAllowed) return;
      if (modal.contains(document.activeElement)) document.activeElement.blur?.();
      modal.classList.remove('open');
      if (id === 'transferModal') {
        editingTransferId = null;
        modal.classList.remove('is-editing-transfer');
        document.getElementById('trId').value = '';
        document.getElementById('transferModalTitle').textContent = 'Transfer';
        document.getElementById('trSubmitLabel').textContent = 'Kirim Transfer';
        document.getElementById('trDeleteBtn').style.display = 'none';
      }
      if (!document.querySelector('.modal-backdrop.open')) {
        document.documentElement.style.setProperty('--kb-offset', '0px');
        document.body.classList.remove('keyboard-open');
      }
      if (id === 'pinSetupModal') stopPinModalViewportSync();
      if (id === 'pinSetupModal') modal.classList.remove('pin-recovery-reset');
      if (id === 'forgotPinModal') {
        document.getElementById('forgotRecoveryPanel').hidden = true;
        document.getElementById('forgotPinChoices').hidden = false;
        document.getElementById('forgotRecoveryCodeInput').value = '';
        document.getElementById('forgotRecoveryError').textContent = '';
      }
      if (id === 'recoveryCodeModal') {
        pendingRecoveryCode = '';
        recoveryCodeCloseAllowed = false;
        document.getElementById('recoveryCodeValue').textContent = '';
        document.getElementById('recoveryCodeSavedCheckbox').checked = false;
        document.getElementById('recoveryCodeDoneBtn').disabled = true;
      }
      if (id === 'deleteAllDataModal') {
        const wasForgotPinReset = modal.classList.contains('pin-forgot-confirm');
        modal.classList.remove('pin-forgot-confirm');
        if (wasForgotPinReset) {
          modal.querySelector('.modal-title').textContent = 'Hapus Semua Data?';
          document.getElementById('confirmDeleteAllDataBtn').innerHTML = '<i data-lucide="trash-2"></i><span>Hapus Semua</span>';
          if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons({ root: modal });
        }
      }
      if (id === 'pinSetupModal' && pinFlow === 'setup' && !state.settings.pinEnabled) {
        document.getElementById('settingsPinToggle').checked = false;
      }
      if (id === 'deleteAllDataModal') {
        resetDeleteAllDataModalFields();
      }
      syncRecoveryModalAccessibility();
      if (id === 'pinSetupModal') {
        pinStep = 1;
        draftPin = '';
        document.getElementById('pinPrimaryInput').value = '';
        document.getElementById('pinModalError').textContent = '';
        document.getElementById('pinModalError').classList.remove('show');
        renderPinSetupStep();
        updatePinSetupDisplay();
      }
      requestSafeUpdateReload();
    }

    function randomPinSalt() {
      const bytes = new Uint8Array(16);
      if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
      else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    function fallbackPinDigest(value) {
      let h1 = 0x811c9dc5;
      let h2 = 0x9e3779b9;
      for (let round = 0; round < 2048; round++) {
        const input = `${round}:${value}`;
        for (let i = 0; i < input.length; i++) {
          h1 = Math.imul(h1 ^ input.charCodeAt(i), 0x01000193);
          h2 = Math.imul(h2 ^ (input.charCodeAt(i) + round), 0x85ebca6b);
        }
        h1 ^= h1 >>> 13;
        h2 ^= h2 >>> 16;
      }
      return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
    }

    async function pinDigest(pin, salt) {
      const source = `${salt}:${pin}`;
      if (window.crypto?.subtle && window.TextEncoder) {
        try {
          const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
          return { algorithm: 'sha256', digest: Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('') };
        } catch (err) {}
      }
      return { algorithm: 'fallback', digest: fallbackPinDigest(source) };
    }

    async function createPinHash(pin) {
      const salt = randomPinSalt();
      const result = await pinDigest(pin, salt);
      return `${result.algorithm}$${salt}$${result.digest}`;
    }

    async function verifyPinHash(pin, storedHash) {
      const [algorithm, salt, expected] = String(storedHash || '').split('$');
      if (!algorithm || !salt || !expected) return false;
      const source = `${salt}:${pin}`;
      let actual;
      if (algorithm === 'fallback') actual = fallbackPinDigest(source);
      else if (algorithm === 'sha256' && window.crypto?.subtle && window.TextEncoder) {
        try {
          const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
          actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        } catch (err) { return false; }
      } else return false;
      if (actual.length !== expected.length) return false;
      let difference = 0;
      for (let i = 0; i < actual.length; i++) difference |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
      return difference === 0;
    }

    function sha256Fallback(text) {
      const encoded = window.TextEncoder
        ? new TextEncoder().encode(text)
        : Uint8Array.from(unescape(encodeURIComponent(text)), char => char.charCodeAt(0));
      const blockLength = Math.ceil((encoded.length + 9) / 64) * 64;
      const message = new Uint8Array(blockLength);
      message.set(encoded);
      message[encoded.length] = 0x80;
      const bitLength = encoded.length * 8;
      message[blockLength - 4] = bitLength >>> 24;
      message[blockLength - 3] = bitLength >>> 16;
      message[blockLength - 2] = bitLength >>> 8;
      message[blockLength - 1] = bitLength;

      const constants = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
      ];
      const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
      const rotateRight = (value, amount) => (value >>> amount) | (value << (32 - amount));

      for (let offset = 0; offset < message.length; offset += 64) {
        const words = new Uint32Array(64);
        for (let index = 0; index < 16; index++) {
          const position = offset + index * 4;
          words[index] = ((message[position] << 24) | (message[position + 1] << 16) | (message[position + 2] << 8) | message[position + 3]) >>> 0;
        }
        for (let index = 16; index < 64; index++) {
          const x = words[index - 15];
          const y = words[index - 2];
          const sigma0 = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
          const sigma1 = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
          words[index] = (words[index - 16] + sigma0 + words[index - 7] + sigma1) >>> 0;
        }

        let [a, b, c, d, e, f, g, h] = hash;
        for (let index = 0; index < 64; index++) {
          const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
          const choose = (e & f) ^ (~e & g);
          const temp1 = (h + sum1 + choose + constants[index] + words[index]) >>> 0;
          const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
          const majority = (a & b) ^ (a & c) ^ (b & c);
          const temp2 = (sum0 + majority) >>> 0;
          h = g; g = f; f = e; e = (d + temp1) >>> 0;
          d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
        }
        hash[0] = (hash[0] + a) >>> 0; hash[1] = (hash[1] + b) >>> 0;
        hash[2] = (hash[2] + c) >>> 0; hash[3] = (hash[3] + d) >>> 0;
        hash[4] = (hash[4] + e) >>> 0; hash[5] = (hash[5] + f) >>> 0;
        hash[6] = (hash[6] + g) >>> 0; hash[7] = (hash[7] + h) >>> 0;
      }
      return hash.map(value => value.toString(16).padStart(8, '0')).join('');
    }

    async function hashSecret(text, salt) {
      const source = `${salt}:${text}`;
      if (window.crypto?.subtle && window.TextEncoder) {
        try {
          const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
          return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        } catch (err) {}
      }
      return sha256Fallback(source);
    }

    function generateRecoveryCode() {
      if (!window.crypto?.getRandomValues) throw new Error('Secure random generation is unavailable');
      const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
      const limit = 256 - (256 % alphabet.length);
      let raw = '';
      while (raw.length < 12) {
        const bytes = new Uint8Array(24);
        window.crypto.getRandomValues(bytes);
        for (const byte of bytes) {
          if (byte < limit) raw += alphabet[byte % alphabet.length];
          if (raw.length === 12) break;
        }
      }
      return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
    }

    function normalizeRecoveryCode(code) {
      return String(code || '').toUpperCase().replace(/[\s-]/g, '');
    }

    function generateRecoverySalt() {
      if (!window.crypto?.getRandomValues) throw new Error('Secure random generation is unavailable');
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    async function createRecoveryCodeRecord() {
      const code = generateRecoveryCode();
      const salt = generateRecoverySalt();
      const hash = await hashSecret(normalizeRecoveryCode(code), salt);
      return { code, salt, hash };
    }

    function constantTimeTextEqual(left, right) {
      if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false;
      let difference = 0;
      for (let index = 0; index < left.length; index++) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
      return difference === 0;
    }

    function setPinModalMode(mode) {
      pinFlow = mode;
      pinStep = 1;
      draftPin = '';
      const pinModal = document.getElementById('pinSetupModal');
      pinModal.classList.toggle('pin-recovery-reset', mode === 'recovery-reset');
      document.getElementById('pinModalTitle').textContent = mode === 'setup'
        ? 'Atur PIN'
        : (mode === 'recovery-reset' ? 'Buat PIN Baru' : (mode === 'verify-recovery' ? 'Verifikasi PIN' : 'Nonaktifkan Kunci PIN'));
      document.getElementById('pinPrimaryInput').value = '';
      renderPinSetupStep();
      updatePinSetupDisplay();
      document.getElementById('pinModalError').textContent = '';
      document.getElementById('pinModalError').classList.remove('show');
      openModal('pinSetupModal');
      document.getElementById('pinPrimaryInput').focus();
    }

    function updatePinLockDisplay() {
      document.querySelectorAll('[data-pin-dot]').forEach((dot, index) => {
        dot.classList.toggle('is-filled', index < pinBuffer.length);
        dot.classList.toggle('is-error', document.getElementById('pinLockDots').classList.contains('is-error'));
      });
    }

    function updatePinSetupDisplay() {
      const length = document.getElementById('pinPrimaryInput').value.length;
      document.querySelectorAll('[data-pin-box]').forEach((box, index) => {
        box.classList.toggle('is-filled', index < length);
        box.classList.toggle('is-active', index === Math.min(length, PIN_LENGTH - 1));
      });
      document.getElementById('pinPrimaryInput').setAttribute('aria-label', `${length} dari ${PIN_LENGTH} digit terisi`);
    }

    function renderPinSetupStep() {
      const isSetup = pinFlow === 'setup';
      const isNewPinFlow = isSetup || pinFlow === 'recovery-reset';
      document.getElementById('pinStepProgress').hidden = !isNewPinFlow;
      document.getElementById('pinPrimaryLabel').textContent = !isNewPinFlow
        ? `Masukkan PIN saat ini (${PIN_LENGTH} digit)`
        : (pinStep === 1 ? `Masukkan PIN baru (${PIN_LENGTH} digit)` : `Ulangi PIN (${PIN_LENGTH} digit)`);
      document.getElementById('pinStepHelp').textContent = !isSetup
        ? (pinFlow === 'verify-recovery' ? 'Verifikasi PIN saat ini untuk membuat ulang Recovery Code.' : 'Masukkan PIN untuk menonaktifkan Kunci PIN.')
        : (pinStep === 1 ? 'Pilih PIN 6 digit untuk akun kamu.' : 'Masukkan PIN yang sama untuk konfirmasi.');
      if (pinFlow === 'recovery-reset') document.getElementById('pinStepHelp').textContent = pinStep === 1
        ? 'Buat PIN 6 digit baru untuk membuka aplikasi.'
        : 'Masukkan PIN baru yang sama untuk konfirmasi.';
      document.getElementById('pinStepText').textContent = pinStep === 1
        ? 'Langkah 1 dari 2: Buat PIN'
        : 'Langkah 2 dari 2: Konfirmasi PIN';
      document.querySelectorAll('[data-pin-step-dot]').forEach((dot, index) => {
        dot.classList.toggle('is-complete', isNewPinFlow && index < pinStep - 1);
        dot.classList.toggle('is-active', isNewPinFlow && index === pinStep - 1);
      });
      document.getElementById('pinStepCancel').hidden = isNewPinFlow && pinStep === 2;
      document.getElementById('pinStepBack').hidden = !isNewPinFlow || pinStep !== 2;
      document.getElementById('pinStepNext').hidden = !isNewPinFlow || pinStep !== 1;
      document.getElementById('pinStepSave').hidden = !isNewPinFlow || pinStep !== 2;
      document.getElementById('pinVerifySubmit').hidden = isNewPinFlow;
    }

    function clearPinEntry() {
      pinBuffer = '';
      document.getElementById('pinLockDots').classList.remove('is-error', 'is-shaking');
      updatePinLockDisplay();
    }

    function appendPinDigit(digit) {
      if (pinVerifyInFlight || pinErrorTimer || pinBuffer.length >= PIN_LENGTH) return;
      triggerHaptic(10);
      pinBuffer += digit;
      document.getElementById('pinLockError').hidden = true;
      document.getElementById('pinLockDots').classList.remove('is-error');
      updatePinLockDisplay();
      if (pinBuffer.length === PIN_LENGTH) submitPinLock();
    }

    function removePinDigit() {
      if (pinVerifyInFlight || pinErrorTimer) return;
      triggerHaptic(10);
      pinBuffer = pinBuffer.slice(0, -1);
      document.getElementById('pinLockError').hidden = true;
      document.getElementById('pinLockDots').classList.remove('is-error');
      updatePinLockDisplay();
    }

    async function submitPinLock() {
      if (pinVerifyInFlight || pinBuffer.length !== PIN_LENGTH) return;
      pinVerifyInFlight = true;
      const attempt = pinBuffer;
      const error = document.getElementById('pinLockError');
      const correct = await verifyPinHash(attempt, state.settings.pinHash);
      pinVerifyInFlight = false;
      if (document.getElementById('pinLockOverlay').hidden) return;
      if (correct) {
        clearTimeout(pinErrorTimer);
        pinErrorTimer = null;
        clearPinEntry();
        setPinSessionUnlocked(true);
        document.getElementById('pinLockOverlay').hidden = true;
        return;
      }
      error.textContent = 'PIN salah. Coba lagi.';
      error.hidden = false;
      document.getElementById('pinLockDots').classList.add('is-error', 'is-shaking');
      updatePinLockDisplay();
      pinErrorTimer = setTimeout(() => {
        pinErrorTimer = null;
        clearPinEntry();
      }, 350);
    }

    function isPinSessionUnlocked() {
      try {
        return sessionStorage.getItem(PIN_SESSION_UNLOCKED_KEY) === '1';
      } catch (err) {
        return false;
      }
    }

    function setPinSessionUnlocked(unlocked) {
      try {
        if (unlocked) sessionStorage.setItem(PIN_SESSION_UNLOCKED_KEY, '1');
        else sessionStorage.removeItem(PIN_SESSION_UNLOCKED_KEY);
      } catch (err) {}
    }

    function isPinLockEnabled() {
      return Boolean(state.settings.pinEnabled && state.settings.pinHash);
    }

    function shouldAutoLockApp() {
      return isPinLockEnabled() && state.settings.autoLockEnabled === true;
    }

    async function openPinLockOverlay() {
      if (!isPinLockEnabled()) {
        document.getElementById('pinLockOverlay').hidden = true;
        return;
      }
      await showPinLockIfEnabled(true);
    }

    async function isBiometricSupported() {
      try {
        return !!window.PublicKeyCredential && typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function' &&
          await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      } catch (err) {
        return false;
      }
    }

    function randomWebAuthnBytes(length = 32) {
      if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') {
        throw new Error('Secure random number generation is unavailable');
      }
      return window.crypto.getRandomValues(new Uint8Array(length));
    }

    function encodeBase64Url(buffer) {
      const bytes = new Uint8Array(buffer);
      let binary = '';
      bytes.forEach(byte => { binary += String.fromCharCode(byte); });
      return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    }

    function decodeBase64Url(value) {
      if (typeof value !== 'string' || !value) throw new TypeError('Credential ID is empty or invalid');
      const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
      return Uint8Array.from(binary, character => character.charCodeAt(0));
    }

    async function enableBiometricAuth() {
      const toggle = document.getElementById('biometricToggle');
      const previousSettings = state?.settings ? { ...state.settings } : null;
      let activationSucceeded = false;
      if (window.isSecureContext === false) {
        showToast('Biometrik membutuhkan HTTPS', 'warning');
        return false;
      }
      if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.create !== 'function') {
        showToast('Biometrik tidak tersedia di perangkat ini', 'warning');
        return false;
      }
      try {
        if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') throw new Error('Secure random number generation is unavailable');
        const challenge = crypto.getRandomValues(new Uint8Array(32));
        const userId = crypto.getRandomValues(new Uint8Array(16));
        const displayName = typeof state?.userName === 'string' ? state.userName.trim() : '';
        const creation = navigator.credentials.create({ publicKey: {
          challenge,
          rp: { name: 'Catat Cuan' },
          user: { id: userId, name: 'catat-cuan-user', displayName: displayName || 'Pengguna Catat Cuan' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          timeout: 60000,
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'preferred', residentKey: 'discouraged' },
          attestation: 'none'
        } });
        const credential = await creation;
        if (!credential || !credential.rawId) throw new Error('WebAuthn did not return a credential');
        const credentialBytes = new Uint8Array(credential.rawId);
        if (!credentialBytes.byteLength) throw new Error('WebAuthn returned an empty credential ID');
        const credentialId = encodeBase64Url(credentialBytes);
        if (!isValidBiometricCredentialId(credentialId)) throw new Error('WebAuthn returned an invalid credential ID');
        state.settings.biometricCredentialId = credentialId;
        state.settings.biometricEnabled = true;
        if (!(await saveState())) {
          if (previousSettings) state.settings = previousSettings;
          showToast('Biometrik tidak diaktifkan. Kamu tetap bisa memakai PIN.', 'warning');
          return false;
        }
        activationSucceeded = true;
      } catch (err) {
        console.warn('WebAuthn error:', err?.name, err?.message, err);
        if (previousSettings) state.settings = previousSettings;
        try { await saveState(); } catch (saveErr) { console.warn('Biometric rollback save failed:', saveErr); }
        if (toggle) toggle.checked = false;
        const detail = typeof err?.message === 'string' && err.message ? ` - ${err.message.slice(0, 80)}` : '';
        showToast(`Biometrik gagal: ${err?.name || 'Error'}${detail}`, 'warning');
        return false;
      } finally {
        if (toggle) toggle.disabled = false;
        try { syncBiometricSettingsUI(); } catch (uiErr) { console.warn('Biometric status UI update failed:', uiErr); }
      }
      if (!activationSucceeded) return false;
      try {
        await showPinLockIfEnabled(false);
        renderAll();
      } catch (uiErr) {
        console.warn('Biometric UI refresh failed:', uiErr);
      }
      showToast('Biometrik berhasil diaktifkan');
      return true;
    }

    async function authenticateBiometric() {
      if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.get !== 'function'
        || !isValidBiometricCredentialId(state.settings.biometricCredentialId)) {
        document.getElementById('pinLockError').textContent = 'Biometrik tidak tersedia. Gunakan PIN.';
        document.getElementById('pinLockError').hidden = false;
        return;
      }
      try {
        if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') throw new Error('Secure random number generation is unavailable');
        const credentialId = decodeBase64Url(state.settings.biometricCredentialId);
        if (!(credentialId instanceof Uint8Array) || !credentialId.byteLength) throw new TypeError('Credential ID is invalid');
        const challenge = crypto.getRandomValues(new Uint8Array(32));
        const assertionRequest = navigator.credentials.get({ publicKey: {
          challenge,
          allowCredentials: [{ type: 'public-key', id: credentialId, transports: ['internal'] }],
          userVerification: 'required',
          timeout: 60000
        } });
        const assertion = await assertionRequest;
        if (assertion) {
          clearTimeout(pinErrorTimer);
          pinErrorTimer = null;
          clearPinEntry();
          setPinSessionUnlocked(true);
          document.getElementById('pinLockOverlay').hidden = true;
        }
      } catch (err) {
        const error = document.getElementById('pinLockError');
        error.textContent = 'Biometrik dibatalkan atau gagal. Masukkan PIN.';
        error.hidden = false;
      }
    }

    async function showPinLockIfEnabled(showLock = true) {
      const isEnabled = state.settings?.pinEnabled && state.settings?.pinHash;
      const overlay = document.getElementById('pinLockOverlay');
      overlay.hidden = !showLock || !isPinLockEnabled();
      clearPinEntry();
      pinVerifyInFlight = false;
      clearTimeout(pinErrorTimer);
      pinErrorTimer = null;
      document.getElementById('pinLockError').hidden = true;
      document.getElementById('pinLockSubtitle').textContent = `Masukkan ${PIN_LENGTH} digit PIN kamu`;
      document.getElementById('pinLockDots').setAttribute('aria-label', `PIN ${PIN_LENGTH} digit`);
      document.querySelectorAll('[data-pin-dot]').forEach((dot, index) => { dot.hidden = index >= PIN_LENGTH; });
      updatePinLockDisplay();
      biometricPlatformAvailable = await isBiometricSupported();
      document.getElementById('pinBiometricBtn').hidden = !(isEnabled && biometricPlatformAvailable && state.settings.biometricEnabled && isValidBiometricCredentialId(state.settings.biometricCredentialId));
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }

    function fillWalletSelect(el, selectedId) {
      el.innerHTML = state.wallets.map(w => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)} (${displayRp(getWalletBalance(w.id))})</option>`).join('');
      if (selectedId && state.wallets.some(w => w.id === selectedId)) el.value = selectedId;
    }

    function setTxType(type, presetCat = null) {
      txModalType = type;
      document.querySelectorAll('[data-tx-type]').forEach(b => b.classList.toggle('active', b.dataset.txType === type));
      const catSel = document.getElementById('txCategory');
      catSel.innerHTML = CATEGORIES[type].map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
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
        document.getElementById('txAmount').value = formatCurrencyInput(editTx.amount);
        document.getElementById('txTitle').value = editTx.title;
        document.getElementById('txWallet').value = editTx.walletId;
        document.getElementById('txDate').value = editTx.date;
        document.getElementById('txNote').value = editTx.note || '';
        document.getElementById('txDeleteBtn').style.display = 'inline-flex';
      } else {
        document.getElementById('txModalTitle').textContent = type === 'income' ? 'Tambah Pemasukan' : 'Catat Pengeluaran';
        document.getElementById('txId').value = '';
        setTxType(type, presetCat);
        document.getElementById('txDate').value = getTodayStr();
        document.getElementById('txDeleteBtn').style.display = 'none';
      }
      openModal('txModal');
    }

    function openTransferModal(fromId = null, editTransfer = null) {
      if (state.wallets.length < 2) {
        showToast('Minimal butuh 2 dompet untuk transfer');
        return;
      }
      document.querySelectorAll('#transferForm .form-error').forEach(e => e.classList.remove('show'));
      document.getElementById('transferForm').reset();
      editingTransferId = editTransfer?.id || null;
      document.getElementById('transferModal').classList.toggle('is-editing-transfer', !!editTransfer);
      fillWalletSelect(document.getElementById('trFrom'), editTransfer?.walletId || fromId || state.wallets[0]?.id);
      const other = state.wallets.find(w => w.id !== document.getElementById('trFrom').value);
      fillWalletSelect(document.getElementById('trTo'), editTransfer?.toWalletId || other?.id);
      document.getElementById('trId').value = editTransfer?.id || '';
      document.getElementById('transferModalTitle').textContent = editTransfer ? 'Edit Transfer' : 'Transfer';
      document.getElementById('trAmount').value = editTransfer ? formatCurrencyInput(editTransfer.amount) : '';
      document.getElementById('trDate').value = editTransfer?.date || getTodayStr();
      document.getElementById('trNote').value = editTransfer?.note || '';
      document.getElementById('trDeleteBtn').style.display = editTransfer ? 'inline-flex' : 'none';
      document.getElementById('trSubmitLabel').textContent = editTransfer ? 'Simpan Perubahan' : 'Kirim Transfer';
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
        document.getElementById('wInitial').value = formatCurrencyInput(editW.initialBalance);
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
    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.wallet-copy-btn');
      if (!copyBtn) return;
      e.stopPropagation();
      copyWalletAccount(copyBtn);
    }, true);

    document.addEventListener('click', async (e) => {
      const setupThemeBtn = e.target.closest('[data-setup-color-theme]');
      if (setupThemeBtn) {
        state.colorTheme = setupThemeBtn.dataset.setupColorTheme;
        applyTheme();
        document.querySelectorAll('[data-setup-color-theme]').forEach(button => button.classList.toggle('active', button === setupThemeBtn));
        saveUIPreferences();
        return;
      }
      if (e.target.closest('#setupAddWalletBtn')) {
        createSetupWalletRow('', 'Tunai', 0, true).querySelector('[data-setup-wallet-name]').focus();
        return;
      }
      const removeSetupWalletBtn = e.target.closest('[data-remove-setup-wallet]');
      if (removeSetupWalletBtn) {
        if (document.querySelectorAll('.setup-wallet-row').length > 1) removeSetupWalletBtn.closest('.setup-wallet-row').remove();
        return;
      }

      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) return switchTab(navBtn.dataset.nav);

      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) return closeModal(closeBtn.dataset.close);

      if (e.target.classList.contains('modal-backdrop')) return closeModal(e.target.id);

      const txTypeBtn = e.target.closest('[data-tx-type]');
      if (txTypeBtn) return setTxType(txTypeBtn.dataset.txType);

      const editTxBtn = e.target.closest('[data-edit-tx]');
      if (editTxBtn) {
        const tx = state.transactions.find(t => t.id === editTxBtn.dataset.editTx);
        if (tx && tx.type !== 'transfer') openTxModal(tx.type, tx);
        else if (tx) openTransferModal(tx.walletId, tx);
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
        document.querySelectorAll('[data-donut-type]').forEach(b => {
          const active = b.dataset.donutType === donutType;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderStats();
        return;
      }

      const jumpCat = e.target.closest('[data-jump-category]');
      if (jumpCat) {
        switchTab('history');
        document.getElementById('historyCategoryFilter').value = jumpCat.dataset.jumpCategory;
        renderHistory();
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
        return;
      }

      const chip = e.target.closest('#historyTypeChips .chip');
      if (chip) {
        historyType = chip.dataset.type;
        document.querySelectorAll('#historyTypeChips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderHistory();
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
        return;
      }

      const accentSwatch = e.target.closest('.accent-swatch');
      if (accentSwatch) {
        const nextTheme = ACCENT_SWATCH_THEMES[accentSwatch.dataset.theme];
        if (!nextTheme || !THEME_LABELS[nextTheme]) return;
        const previousTheme = state.colorTheme;
        state.colorTheme = nextTheme;
        if (!(await saveState())) {
          state.colorTheme = previousTheme;
          renderAll();
          return;
        }
        renderAll();
        showToast(`${ACCENT_SHORT_LABELS[nextTheme]} aktif`);
        return;
      }

      if (e.target.closest('#emptyResetBtn')) {
        resetHistoryFilters();
        return;
      }
      if (e.target.closest('[data-empty-add]')) return openTxModal('expense');
    });

    document.addEventListener('input', (e) => {
      const input = e.target;
      if (!(input instanceof HTMLInputElement) || !input.matches('[data-currency-input]')) return;
      const originalValue = input.value;
      const originalCaret = input.selectionStart ?? originalValue.length;
      const digitsBeforeCaret = originalValue.slice(0, originalCaret).replace(/\D/g, '').length;
      const formatted = formatCurrencyInput(originalValue);
      input.value = formatted;
      if (document.activeElement === input) {
        let caret = 0;
        let seenDigits = 0;
        while (caret < formatted.length && seenDigits < digitsBeforeCaret) {
          if (/\d/.test(formatted[caret])) seenDigits++;
          caret++;
        }
        input.setSelectionRange(caret, caret);
      }
    });

    document.getElementById('setupForm').onsubmit = async (e) => {
      e.preventDefault();
      const userName = document.getElementById('setupUserName').value.trim();
      const rows = Array.from(document.querySelectorAll('.setup-wallet-row'));
      if (!userName || rows.some(row => !row.querySelector('[data-setup-wallet-name]').value.trim())) return;
      const nextState = createBlankState();
      nextState.userName = userName;
      nextState.theme = state.theme;
      nextState.colorTheme = state.colorTheme;
      nextState.hideBalance = state.hideBalance;
      nextState.setupCompleted = true;
      nextState.wallets = rows.map((row, index) => {
        const name = row.querySelector('[data-setup-wallet-name]').value.trim();
        const type = row.querySelector('[data-setup-wallet-type]').value;
        const amount = parseCurrencyInput(row.querySelector('[data-setup-wallet-balance]').value);
        return { id: `w-${Date.now()}-${index}`, name, type, account: type === 'Tunai' ? 'Dompet fisik' : 'Akun aktif', initialBalance: amount };
      });
      await finishSetup(nextState);
    };

    document.getElementById('setupImportBtn').onclick = () => document.getElementById('importJsonBtn').click();
    document.getElementById('saveUserNameBtn').onclick = async () => {
      const input = document.getElementById('settingsUserName');
      const name = input.value.trim();
      if (!name) {
        input.focus();
        showToast('Nama pengguna wajib diisi');
        return;
      }
      state.userName = name;
      if (!(await saveState())) return;
      renderAll();
      closeModal('profileModal');
      showToast('Nama pengguna diperbarui');
    };

    function resetHistoryFilters() {
      historyType = 'all';
      document.getElementById('historySearch').value = '';
      document.getElementById('historyCategoryFilter').value = 'all';
      document.getElementById('historyWalletFilter').value = 'all';
      document.querySelectorAll('#historyTypeChips .chip').forEach(c => c.classList.toggle('active', c.dataset.type === 'all'));
      renderHistory();
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }

    let themeTransitionCleanupTimer = 0;
    let themeIconCleanupTimer = 0;
    async function setThemeWithTransition(nextTheme, event) {
      const root = document.documentElement;
      const eventTarget = event?.target instanceof Element ? event.target : null;
      const themeButton = eventTarget?.closest('#mobileThemeBtn, #sidebarThemeBtn, [data-theme-mode], [data-setup-theme-mode]');
      const originElement = themeButton || (event?.currentTarget instanceof Element ? event.currentTarget : null);
      const bounds = originElement?.getBoundingClientRect();
      const x = bounds && bounds.width && bounds.height ? bounds.left + bounds.width / 2 : window.innerWidth / 2;
      const y = bounds && bounds.width && bounds.height ? bounds.top + bounds.height / 2 : window.innerHeight / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      root.style.setProperty('--theme-x', `${x}px`);
      root.style.setProperty('--theme-y', `${y}px`);
      root.style.setProperty('--theme-r', `${radius}px`);
      window.clearTimeout(themeTransitionCleanupTimer);
      root.classList.remove('theme-transitioning');

      window.clearTimeout(themeIconCleanupTimer);
      document.querySelectorAll('.theme-icon-rotating').forEach(element => element.classList.remove('theme-icon-rotating'));
      const settingsCard = eventTarget?.closest('[data-theme-mode]')?.closest('.settings-theme-mode');
      const updateTheme = () => {
        state.theme = nextTheme;
        renderAll();
        saveUIPreferences();
        themeButton?.classList.add('theme-icon-rotating');
        settingsCard?.classList.add('theme-icon-rotating');
        themeIconCleanupTimer = window.setTimeout(() => {
          themeButton?.classList.remove('theme-icon-rotating');
          settingsCard?.classList.remove('theme-icon-rotating');
        }, 360);
      };

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let viewTransitionUpdate = Promise.resolve();
      let viewTransitionFinished = Promise.resolve();
      if (typeof document.startViewTransition === 'function' && !reducedMotion) {
        const transition = document.startViewTransition(updateTheme);
        viewTransitionUpdate = transition.updateCallbackDone.catch(() => {});
        viewTransitionFinished = transition.finished.catch(() => {});
        transition.ready.then(() => {
          root.animate(
            [
              { clipPath: `circle(0px at ${x}px ${y}px)` },
              { clipPath: `circle(${radius}px at ${x}px ${y}px)` }
            ],
            { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(() => {});
      } else {
        if (!reducedMotion) {
          window.clearTimeout(themeTransitionCleanupTimer);
          root.classList.add('theme-transitioning');
        }
        updateTheme();
        if (!reducedMotion) {
          themeTransitionCleanupTimer = window.setTimeout(() => root.classList.remove('theme-transitioning'), 300);
        }
      }

      await viewTransitionUpdate;
      await saveState();
      await viewTransitionFinished;
    }

    async function toggleTheme(event) {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      await setThemeWithTransition(nextTheme, event);
      showToast(state.theme === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif');
    }

    // Button bindings
    document.getElementById('sidebarAddBtn').onclick = () => openTxModal('expense');
    document.getElementById('sidebarThemeBtn').onclick = toggleTheme;
    document.getElementById('mobileThemeBtn').onclick = toggleTheme;
    const notifButton = document.getElementById('notifBtn');
    if (notifButton) notifButton.onclick = () => { renderNotifications(); openModal('notifModal'); };
    const notifList = document.getElementById('notifList');
    if (notifList) notifList.addEventListener('click', async (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const deleteButton = target?.closest('[data-notif-delete]');
      if (deleteButton) {
        await dismissNotification(deleteButton.dataset.notifDelete, deleteButton.closest('.notif-swipe-item'));
        return;
      }
      const itemEl = target?.closest('[data-notif-id]');
      if (!itemEl) return;
      const wrapper = itemEl.closest('.notif-swipe-item');
      if (Date.now() < suppressNotifCardClickUntil) return;
      if (wrapper && openNotifSwipeId === wrapper.dataset.notifSwipeId) {
        wrapper.querySelector('.notif-item-card')?.style.setProperty('transform', 'translateX(0px)');
        wrapper.style.setProperty('--swipe-progress', '0');
        wrapper.classList.remove('is-armed');
        openNotifSwipeId = null;
        return;
      }
      const item = buildNotifications().find(entry => entry.id === itemEl.dataset.notifId);
      if (!item) return;
      await markNotificationRead(item.id);
      closeModal('notifModal');
      await switchTab(item.targetTab);
    });
    if (notifList) {
      notifList.addEventListener('pointerdown', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const card = target?.closest('.notif-item-card');
        const wrapper = card?.closest('.notif-swipe-item');
        if (!card || !wrapper || event.button > 0) return;
        if (openNotifSwipeId && openNotifSwipeId !== wrapper.dataset.notifSwipeId) {
          const previouslyOpen = Array.from(notifList.querySelectorAll('.notif-swipe-item')).find(item => item.dataset.notifSwipeId === openNotifSwipeId);
          previouslyOpen?.querySelector('.notif-item-card')?.style.setProperty('transform', 'translateX(0px)');
          previouslyOpen?.style.setProperty('--swipe-progress', '0');
          previouslyOpen?.classList.remove('is-armed');
          openNotifSwipeId = null;
        }
        activeNotifSwipe = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, card, wrapper, moved: false, base: openNotifSwipeId === wrapper.dataset.notifSwipeId ? -76 : 0 };
      });
      notifList.addEventListener('pointermove', (event) => {
        if (!activeNotifSwipe || activeNotifSwipe.pointerId !== event.pointerId) return;
        const swipe = activeNotifSwipe;
        const dx = event.clientX - swipe.startX;
        const dy = event.clientY - swipe.startY;
        if (Math.abs(dy) > Math.abs(dx) && !activeNotifSwipe.moved) return;
        if (Math.abs(dx) < 8) return;
        swipe.moved = true;
        const threshold = Math.max(150, swipe.wrapper.clientWidth * 0.55);
        const leftDistance = dx < 0 ? Math.abs(dx) + Math.abs(swipe.base) : 0;
        const progress = Math.min(1, leftDistance / threshold);
        swipe.wrapper.style.setProperty('--swipe-progress', String(progress));
        swipe.wrapper.classList.toggle('is-armed', dx < 0 && progress >= 1);
        swipe.card.style.transition = 'none';
        swipe.card.style.transform = `translateX(${Math.max(-swipe.wrapper.clientWidth, Math.min(0, swipe.base + dx))}px)`;
      });
      const finishNotifSwipe = (event) => {
        if (!activeNotifSwipe || activeNotifSwipe.pointerId !== event.pointerId) return;
        const swipe = activeNotifSwipe;
        activeNotifSwipe = null;
        swipe.card.style.removeProperty('transition');
        if (event.type === 'pointercancel') {
          swipe.wrapper.classList.remove('is-armed');
          swipe.wrapper.style.setProperty('--swipe-progress', '0');
          openNotifSwipeId = swipe.base < 0 ? swipe.wrapper.dataset.notifSwipeId : null;
          swipe.card.style.transform = swipe.base < 0 ? 'translateX(-76px)' : 'translateX(0px)';
          return;
        }
        if (swipe.moved) {
          const dx = event.clientX - swipe.startX;
          const threshold = Math.max(150, swipe.wrapper.clientWidth * 0.55);
          const leftDistance = dx < 0 ? Math.abs(dx) + Math.abs(swipe.base) : 0;
          const isFullSwipe = dx < 0 && leftDistance >= threshold;
          swipe.wrapper.style.setProperty('--swipe-progress', String(Math.min(1, leftDistance / threshold)));
          swipe.wrapper.classList.toggle('is-armed', isFullSwipe);
          if (isFullSwipe) {
            suppressNotifCardClickUntil = Date.now() + 350;
            void dismissNotification(swipe.card.dataset.notifId, swipe.wrapper);
            return;
          }
          const shouldOpen = dx < 0 && (Math.abs(dx) >= 40 || swipe.base < 0);
          openNotifSwipeId = shouldOpen ? swipe.wrapper.dataset.notifSwipeId : null;
          swipe.wrapper.style.setProperty('--swipe-progress', shouldOpen ? String(Math.min(1, leftDistance / threshold)) : '0');
          swipe.wrapper.classList.remove('is-armed');
          swipe.card.style.transform = shouldOpen ? 'translateX(-76px)' : 'translateX(0px)';
          suppressNotifCardClickUntil = Date.now() + 350;
        }
      };
      notifList.addEventListener('pointerup', finishNotifSwipe);
      notifList.addEventListener('pointercancel', finishNotifSwipe);
    }
    const markAllReadButton = document.getElementById('notifMarkAllReadBtn');
    if (markAllReadButton) markAllReadButton.onclick = async () => {
      state.settings.readNotifIds = [...new Set([...(state.settings.readNotifIds || []), ...buildNotifications().map(item => item.id)])];
      await saveState();
      updateNotifBadge();
      closeModal('notifModal');
    };
    const clearAllButton = document.getElementById('notifClearAllBtn');
    if (clearAllButton) clearAllButton.onclick = async () => {
      const activeIds = buildNotifications().map(item => item.id);
      state.settings.dismissedNotifIds = [...new Set([...(state.settings.dismissedNotifIds || []), ...activeIds])];
      saveDismissedUpdateNotificationIds([...getDismissedUpdateNotificationIds(), ...activeIds.filter(id => id.startsWith('update-'))]);
      openNotifSwipeId = null;
      await saveState();
      renderNotifications();
      updateNotifBadge();
      showToast('Semua notifikasi dihapus');
    };
    document.getElementById('toggleBalanceBtn').onclick = async () => {
      state.hideBalance = !state.hideBalance;
      await saveState();
      renderAll();
      fitAllCurrencyTexts();
      animateBalanceRefresh();
      triggerHaptic(10);
    };

    document.getElementById('homeIncomeBtn').onclick = () => openTxModal('income');
    const homeExpenseButton = document.getElementById('homeExpenseBtn');
    if (homeExpenseButton) homeExpenseButton.onclick = () => openTxModal('expense', null, 'Makan & Minum');
    document.getElementById('homeFilterShortcut').onclick = () => switchTab('history');
    const quickTransferButton = document.getElementById('qaTransfer');
    if (quickTransferButton) quickTransferButton.onclick = () => openTransferModal();
    document.getElementById('qaBill').onclick = () => {
      const billCategory = CATEGORIES.expense.find(category => category.toLowerCase() === 'tagihan')
        || CATEGORIES.expense.find(category => category.toLowerCase().includes('tagihan'))
        || CATEGORIES.expense[0];
      openTxModal('expense', null, billCategory);
    };
    document.getElementById('qaTransport').onclick = () => {
      const transportCategory = CATEGORIES.expense.find(category => ['transport', 'transportasi'].includes(category.trim().toLowerCase())) || CATEGORIES.expense[0];
      openTxModal('expense', null, transportCategory);
    };
    document.getElementById('qaTopup').onclick = () => openTxModal('expense', null, 'Top Up e-Wallet');

    document.getElementById('walletsTransferBtn').onclick = () => openTransferModal();
    document.getElementById('addWalletBtn').onclick = () => openWalletModal();
    document.getElementById('historyResetFilterBtn').onclick = resetHistoryFilters;
    document.getElementById('openHistoryFilterBtn').onclick = () => openModal('historyFilterModal');
    document.getElementById('applyHistoryFilterBtn').onclick = () => closeModal('historyFilterModal');

    document.getElementById('historySearch').oninput = () => { renderHistory(); if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons(); };
    document.getElementById('historyCategoryFilter').onchange = () => { renderHistory(); if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons(); };
    document.getElementById('historyWalletFilter').onchange = () => { renderHistory(); if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons(); };
    document.getElementById('statsPeriodSelect').onchange = () => renderStats();
    document.querySelectorAll('[data-stats-period]').forEach((button) => {
      button.addEventListener('click', () => {
        const periodSelect = document.getElementById('statsPeriodSelect');
        periodSelect.value = button.dataset.statsPeriod;
        periodSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });

    document.getElementById('setupOverlay')?.addEventListener('click', async (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const modeButton = target?.closest('[data-setup-theme-mode]');
      if (!modeButton) return;
      const nextTheme = modeButton.dataset.setupThemeMode === 'dark' ? 'dark' : 'light';
      if (nextTheme === state.theme) return;
      triggerHaptic(10);
      await setThemeWithTransition(nextTheme, e);
    });

    document.querySelectorAll('[data-theme-mode]').forEach(button => {
      button.addEventListener('click', async (e) => {
        const nextTheme = e.currentTarget.dataset.themeMode;
        if (nextTheme === state.theme) return;
        triggerHaptic(10);
        await setThemeWithTransition(nextTheme, e);
      });
    });
    document.getElementById('autoLockToggle').onchange = async (e) => {
      if (!state.settings.pinEnabled || !state.settings.pinHash) {
        e.target.checked = false;
        document.getElementById('autoLockStatus').textContent = 'Butuh PIN';
        showToast('Aktifkan Kunci PIN terlebih dahulu');
        return;
      }
      const previous = state.settings.autoLockEnabled;
      state.settings.autoLockEnabled = e.target.checked;
      document.getElementById('autoLockStatus').textContent = state.settings.autoLockEnabled ? 'Aktif' : 'Nonaktif';
      triggerHaptic(10);
      if (!(await saveState())) {
        state.settings.autoLockEnabled = previous;
        renderAll();
      }
    };
    document.getElementById('settingsPinToggle').onchange = async (e) => {
      triggerHaptic(10);
      if (e.target.checked) {
        if (state.settings.pinHash) {
          state.settings.pinEnabled = true;
          if (await saveState()) {
            setPinSessionUnlocked(true);
            renderAll();
            await showPinLockIfEnabled(false);
          }
          return;
        }
        setPinModalMode('setup');
      } else {
        e.target.checked = true;
        setPinModalMode('verify-disable');
      }
    };

    const pinPrimaryInput = document.getElementById('pinPrimaryInput');
    const pinStepBoxes = document.getElementById('pinStepBoxes');
    function showPinModalError(message, shake = false) {
      const error = document.getElementById('pinModalError');
      error.textContent = message;
      error.classList.toggle('show', !!message);
      if (shake) {
        pinStepBoxes.classList.remove('shake');
        void pinStepBoxes.offsetWidth;
        pinStepBoxes.classList.add('shake');
        setTimeout(() => pinStepBoxes.classList.remove('shake'), 320);
      }
    }
    function advancePinSetupStep() {
      if (!['setup', 'recovery-reset'].includes(pinFlow) || pinStep !== 1) return;
      const value = pinPrimaryInput.value;
      if (value.length !== PIN_LENGTH || !/^\d+$/.test(value)) {
        showPinModalError(`PIN harus terdiri dari ${PIN_LENGTH} digit.`);
        return;
      }
      draftPin = value;
      pinStep = 2;
      pinPrimaryInput.value = '';
      showPinModalError('');
      renderPinSetupStep();
      updatePinSetupDisplay();
      pinPrimaryInput.focus();
    }
    document.getElementById('pinStepNext').onclick = advancePinSetupStep;
    document.getElementById('pinStepBack').onclick = () => {
      pinStep = 1;
      pinPrimaryInput.value = draftPin;
      showPinModalError('');
      renderPinSetupStep();
      updatePinSetupDisplay();
      pinPrimaryInput.focus();
    };
    document.getElementById('pinStepEntry').onclick = () => pinPrimaryInput.focus();
    pinPrimaryInput.addEventListener('focus', () => pinPrimaryInput.setSelectionRange(pinPrimaryInput.value.length, pinPrimaryInput.value.length));
    pinPrimaryInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, PIN_LENGTH);
      showPinModalError('');
      updatePinSetupDisplay();
    });
    document.getElementById('pinSetupForm').onsubmit = async (e) => {
      e.preventDefault();
      const primary = pinPrimaryInput.value;
      const isNewPinFlow = pinFlow === 'setup' || pinFlow === 'recovery-reset';
      if (isNewPinFlow && pinStep === 1) {
        advancePinSetupStep();
        return;
      }
      if (primary.length !== PIN_LENGTH || !/^\d+$/.test(primary)) {
        showPinModalError(`PIN harus terdiri dari ${PIN_LENGTH} digit.`);
        return;
      }
      if (isNewPinFlow && primary !== draftPin) {
        showPinModalError('PIN konfirmasi tidak cocok', true);
        pinPrimaryInput.value = '';
        updatePinSetupDisplay();
        pinPrimaryInput.focus();
        return;
      }
      const previous = { ...state.settings };
      let newRecoveryCode = '';
      if (pinFlow === 'verify-recovery') {
        if (!(await verifyPinHash(primary, state.settings.pinHash))) {
          showPinModalError('PIN salah. Recovery Code tidak diubah.');
          return;
        }
        try {
          const recovery = await createRecoveryCodeRecord();
          state.settings.recoveryCodeHash = recovery.hash;
          state.settings.recoveryCodeSalt = recovery.salt;
          newRecoveryCode = recovery.code;
        } catch (err) {
          showPinModalError('Recovery Code aman tidak dapat dibuat di perangkat ini.');
          return;
        }
      } else if (isNewPinFlow) {
        try {
          const pinHash = await createPinHash(primary);
          const recovery = await createRecoveryCodeRecord();
          state.settings.pinHash = pinHash;
          state.settings.pinEnabled = true;
          state.settings.pinLength = PIN_LENGTH;
          if (pinFlow === 'setup') state.settings.autoLockEnabled = true;
          state.settings.biometricEnabled = false;
          state.settings.biometricCredentialId = '';
          state.settings.recoveryCodeHash = recovery.hash;
          state.settings.recoveryCodeSalt = recovery.salt;
          newRecoveryCode = recovery.code;
        } catch (err) {
          showPinModalError('PIN atau Recovery Code aman tidak dapat dibuat. Coba lagi.');
          return;
        }
      } else {
        if (!(await verifyPinHash(primary, state.settings.pinHash))) {
          showPinModalError('PIN salah. Kunci tetap aktif.');
          return;
        }
        state.settings.pinEnabled = false;
        state.settings.pinHash = '';
        state.settings.pinLength = 0;
        state.settings.recoveryCodeHash = '';
        state.settings.recoveryCodeSalt = '';
        state.settings.autoLockEnabled = false;
        state.settings.biometricEnabled = false;
        state.settings.biometricCredentialId = '';
      }
      const completedFlow = pinFlow;
      if (!(await saveState())) {
        state.settings = previous;
        document.getElementById('settingsPinToggle').checked = previous.pinEnabled;
        showPinModalError('PIN gagal disimpan. Coba lagi.');
        return;
      }
      closeModal('pinSetupModal');
      if (completedFlow === 'setup' || completedFlow === 'recovery-reset') setPinSessionUnlocked(true);
      else if (completedFlow === 'verify-disable') setPinSessionUnlocked(false);
      if (completedFlow === 'recovery-reset') document.getElementById('pinLockOverlay').hidden = true;
      renderAll();
      await showPinLockIfEnabled(false);
      if (newRecoveryCode) showRecoveryCodeModal(newRecoveryCode);
      showToast(completedFlow === 'setup' ? 'Kunci PIN diaktifkan' : (completedFlow === 'recovery-reset' ? 'PIN baru tersimpan' : (completedFlow === 'verify-recovery' ? 'Recovery Code diperbarui' : 'Kunci PIN dinonaktifkan')));
    };

    document.getElementById('openProfileModalBtn').onclick = () => {
      document.getElementById('settingsUserName').value = state.userName || '';
      openModal('profileModal');
    };
    document.getElementById('openCategoriesModalBtn').onclick = () => {
      renderCategoryManager();
      openModal('categoriesModal');
    };
    document.getElementById('openCycleModalBtn').onclick = () => {
      const select = document.getElementById('cycleStartDaySelect');
      if (!select.options.length) select.innerHTML = Array.from({ length: 28 }, (_, index) => `<option value="${index + 1}">${index + 1}</option>`).join('');
      select.value = String(state.settings.cycleStartDay || 1);
      openModal('cycleModal');
    };
    document.getElementById('saveCycleStartBtn').onclick = async () => {
      state.settings.cycleStartDay = Math.min(28, Math.max(1, Number(document.getElementById('cycleStartDaySelect').value) || 1));
      if (!(await saveState())) return;
      closeModal('cycleModal');
      showToast(`Siklus dimulai tanggal ${state.settings.cycleStartDay}`);
    };
    document.getElementById('biometricToggle').onchange = async (e) => {
      const toggle = e.target;
      if (toggle.checked) {
        if (!state.settings.pinEnabled || !state.settings.pinHash) {
          toggle.checked = false;
          document.getElementById('biometricStatus').textContent = 'Butuh PIN';
          showToast('Aktifkan Kunci PIN terlebih dahulu');
          return;
        }
        if (window.isSecureContext === false) {
          toggle.checked = false;
          showToast('Biometrik membutuhkan HTTPS', 'warning');
          syncBiometricSettingsUI();
          return;
        }
        if (!biometricPlatformAvailable) {
          toggle.checked = false;
          document.getElementById('biometricStatus').textContent = 'Tidak didukung';
          return;
        }
        toggle.disabled = true;
        try {
          await enableBiometricAuth();
        } finally {
          syncBiometricSettingsUI();
        }
      } else {
        const previousId = state.settings.biometricCredentialId;
        state.settings.biometricEnabled = false;
        state.settings.biometricCredentialId = '';
        if (!(await saveState())) {
          state.settings.biometricEnabled = true;
          state.settings.biometricCredentialId = previousId;
          toggle.checked = true;
          return;
        }
        renderAll();
        await showPinLockIfEnabled(false);
        showToast('Biometrik dinonaktifkan');
      }
    };
    document.getElementById('forgotPinBtn').onclick = () => {
      document.getElementById('forgotPinChoices').hidden = false;
      document.getElementById('forgotRecoveryPanel').hidden = true;
      document.getElementById('forgotRecoveryCodeInput').value = '';
      document.getElementById('forgotRecoveryError').textContent = '';
      openModal('forgotPinModal');
    };
    document.getElementById('useRecoveryCodeBtn').onclick = () => {
      document.getElementById('forgotPinChoices').hidden = true;
      document.getElementById('forgotRecoveryPanel').hidden = false;
      document.getElementById('forgotRecoveryError').textContent = '';
      document.getElementById('forgotRecoveryCodeInput').focus();
    };
    document.getElementById('backToForgotChoicesBtn').onclick = () => {
      document.getElementById('forgotRecoveryPanel').hidden = true;
      document.getElementById('forgotPinChoices').hidden = false;
      document.getElementById('forgotRecoveryCodeInput').value = '';
      document.getElementById('forgotRecoveryError').textContent = '';
    };
    document.getElementById('forgotRecoveryCodeInput').addEventListener('input', event => {
      event.target.value = event.target.value.toUpperCase();
      document.getElementById('forgotRecoveryError').textContent = '';
    });
    document.getElementById('forgotRecoveryForm').onsubmit = async event => {
      event.preventDefault();
      const recoveryCode = normalizeRecoveryCode(document.getElementById('forgotRecoveryCodeInput').value);
      const error = document.getElementById('forgotRecoveryError');
      if (!state.settings.recoveryCodeHash || !state.settings.recoveryCodeSalt) {
        error.textContent = 'Recovery Code belum tersedia. Untuk membuka aplikasi, pilih Hapus Data & Reset Aplikasi.';
        return;
      }
      if (recoveryCode.length !== 12) {
        error.textContent = 'Recovery Code harus berisi 12 karakter.';
        return;
      }
      try {
        const actual = await hashSecret(recoveryCode, state.settings.recoveryCodeSalt);
        if (!constantTimeTextEqual(actual, state.settings.recoveryCodeHash)) {
          error.textContent = 'Recovery Code salah. Data kamu tetap aman.';
          return;
        }
      } catch (err) {
        error.textContent = 'Recovery Code tidak dapat diverifikasi di perangkat ini.';
        return;
      }
      closeModal('forgotPinModal');
      setPinModalMode('recovery-reset');
    };
    document.getElementById('regenerateRecoveryCodeBtn').onclick = () => {
      if (!isPinLockEnabled()) return showToast('Aktifkan Kunci PIN terlebih dahulu');
      setPinModalMode('verify-recovery');
    };
    document.getElementById('recoveryCodeSavedCheckbox').onchange = event => {
      document.getElementById('recoveryCodeDoneBtn').disabled = !event.target.checked;
    };
    document.getElementById('copyRecoveryCodeBtn').onclick = async () => {
      try {
        if (!pendingRecoveryCode || !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(pendingRecoveryCode);
        showToast('Recovery Code disalin');
      } catch (err) {
        showToast('Clipboard tidak tersedia. Salin kode secara manual.', 'warning');
      }
    };
    document.getElementById('recoveryCodeDoneBtn').onclick = () => {
      if (!document.getElementById('recoveryCodeSavedCheckbox').checked) return;
      recoveryCodeCloseAllowed = true;
      closeModal('recoveryCodeModal');
    };
    document.getElementById('resetDataFromPinBtn').onclick = () => {
      closeModal('forgotPinModal');
      const deleteModal = document.getElementById('deleteAllDataModal');
      deleteModal.classList.add('pin-forgot-confirm');
      deleteModal.querySelector('.modal-title').textContent = 'Hapus Data & Reset Aplikasi?';
      document.getElementById('confirmDeleteAllDataBtn').innerHTML = '<i data-lucide="trash-2"></i><span>Hapus Data &amp; Reset</span>';
      openModal('deleteAllDataModal');
    };
    document.getElementById('categoryTypeSelect').onchange = renderCategoryManager;
    document.getElementById('addCategoryBtn').onclick = async () => {
      const type = document.getElementById('categoryTypeSelect').value;
      const input = document.getElementById('newCategoryInput');
      const name = input.value.trim();
      if (!name) return input.focus();
      if (CATEGORIES[type].some(category => category.toLowerCase() === name.toLowerCase())) {
        showToast('Kategori sudah ada');
        return;
      }
      CATEGORIES[type].push(name);
      state.settings.categories[type] = CATEGORIES[type];
      if (!(await saveState())) return;
      input.value = '';
      renderCategoryManager();
      renderAll();
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    };
    document.getElementById('categoryManageList').addEventListener('click', async (e) => {
      const removeButton = e.target.closest('[data-remove-category]');
      if (!removeButton) return;
      const type = removeButton.dataset.categoryType;
      const index = Number(removeButton.dataset.categoryIndex);
      if (CATEGORIES[type].length <= 1) return showToast('Sisakan minimal satu kategori');
      CATEGORIES[type].splice(index, 1);
      state.settings.categories[type] = CATEGORIES[type];
      if (!(await saveState())) return;
      renderCategoryManager();
      renderAll();
    });

    document.getElementById('pinLockOverlay').addEventListener('click', async (e) => {
      const digitButton = e.target.closest('[data-pin-digit]');
      if (digitButton) appendPinDigit(digitButton.dataset.pinDigit);
      else if (e.target.closest('#pinBackspaceBtn')) removePinDigit();
      else if (e.target.closest('#pinBiometricBtn')) await authenticateBiometric();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && shouldAutoLockApp()) {
        setPinSessionUnlocked(false);
        openPinLockOverlay();
      }
    });
    window.addEventListener('keydown', async (e) => {
      if (document.getElementById('pinLockOverlay').hidden) return;
      if (document.getElementById('pinSetupModal').classList.contains('open')) return;
      const recoveryModalOpen = document.getElementById('forgotPinModal').classList.contains('open')
        || (document.getElementById('deleteAllDataModal').classList.contains('open')
          && document.getElementById('deleteAllDataModal').classList.contains('pin-forgot-confirm'));
      if (recoveryModalOpen) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        appendPinDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        removePinDigit();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        await submitPinLock();
      }
    });

    // Forms: Transaction
    document.getElementById('txForm').onsubmit = async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;
      const submitButton = e.currentTarget.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      let previousState = null;
      let savedSuccessfully = false;
      try {
        const amount = parseCurrencyInput(document.getElementById('txAmount').value);
        const title = toTitleCase(document.getElementById('txTitle').value);
        let valid = true;
        document.getElementById('txAmountErr').classList.toggle('show', !(amount > 0));
        if (!(amount > 0)) valid = false;
        document.getElementById('txTitleErr').classList.toggle('show', !title);
        if (!title) valid = false;
        if (!valid) return;

        const id = document.getElementById('txId').value;
        const now = new Date();
        const existingTx = id ? state.transactions.find(tx => tx.id === id) : null;
        const existingTime = existingTx ? getTransactionTime(existingTx) : '—';
        const time = existingTime === '—' ? formatClockTime(now) : existingTime;
        const payload = {
          id: id || 'tx-' + Date.now(),
          type: txModalType,
          title,
          amount,
          category: document.getElementById('txCategory').value,
          walletId: document.getElementById('txWallet').value,
          date: document.getElementById('txDate').value || getTodayStr(),
          time,
          note: document.getElementById('txNote').value.trim()
        };

        previousState = JSON.parse(JSON.stringify(state));
        if (id) {
          const idx = state.transactions.findIndex(t => t.id === id);
          if (idx >= 0) state.transactions[idx] = { ...state.transactions[idx], ...payload };
        } else {
          state.transactions.unshift(payload);
        }
        const saved = await saveState();
        if (!saved) {
          state = previousState;
          renderAll();
          return;
        }
        savedSuccessfully = true;
        triggerHaptic(10);
        closeModal('txModal');
        renderAll();
        showToast(id ? 'Transaksi berhasil diperbarui' : 'Transaksi berhasil dicatat');
      } catch (err) {
        if (previousState && !savedSuccessfully) {
          state = previousState;
          renderAll();
        }
        console.error('Gagal menyimpan transaksi:', err);
        showToast('Transaksi gagal disimpan. Data sebelumnya dipulihkan.', 'warning');
      } finally {
        isSubmitting = false;
        if (submitButton) submitButton.disabled = false;
      }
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
      if (isSubmitting) return;
      isSubmitting = true;
      const submitButton = e.currentTarget.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      let previousState = null;
      let savedSuccessfully = false;
      try {
        const fromId = document.getElementById('trFrom').value;
        const toId = document.getElementById('trTo').value;
        const amount = parseCurrencyInput(document.getElementById('trAmount').value);
        const transferId = editingTransferId || document.getElementById('trId').value;
        const existingTransfer = transferId ? state.transactions.find(tx => tx.id === transferId && tx.type === 'transfer') : null;
        const oldTransferAmount = Number(existingTransfer?.amount) || 0;
        const fromBal = getWalletBalance(fromId)
          + (existingTransfer?.walletId === fromId ? oldTransferAmount : 0)
          - (existingTransfer?.toWalletId === fromId ? oldTransferAmount : 0);
        let valid = true;

        document.getElementById('trWalletErr').classList.toggle('show', fromId === toId);
        if (fromId === toId) valid = false;
        const badAmount = !(amount > 0) || amount > fromBal;
        document.getElementById('trAmountErr').classList.toggle('show', badAmount);
        if (badAmount) valid = false;
        if (!valid) return;

        const now = new Date();
        const existingTime = existingTransfer ? getTransactionTime(existingTransfer) : '—';
        const payload = {
          id: transferId || 'tx-' + Date.now(),
          type: 'transfer',
          title: `Transfer ke ${getWalletName(toId)}`,
          amount,
          category: 'Top Up e-Wallet',
          walletId: fromId,
          toWalletId: toId,
          date: document.getElementById('trDate').value || getTodayStr(),
          time: existingTime === '—' ? formatClockTime(now) : existingTime,
          note: document.getElementById('trNote').value.trim()
        };
        previousState = JSON.parse(JSON.stringify(state));
        if (existingTransfer) {
          const index = state.transactions.findIndex(tx => tx.id === transferId);
          state.transactions[index] = { ...existingTransfer, ...payload };
        } else {
          state.transactions.unshift(payload);
        }
        const saved = await saveState();
        if (!saved) {
          state = previousState;
          renderAll();
          return;
        }
        savedSuccessfully = true;
        triggerHaptic(10);
        closeModal('transferModal');
        renderAll();
        showToast(existingTransfer ? 'Transfer diperbarui' : `Transfer ${displayRp(amount)} berhasil`);
      } catch (err) {
        if (previousState && !savedSuccessfully) {
          state = previousState;
          renderAll();
        }
        console.error('Gagal menyimpan transfer:', err);
        showToast('Transfer gagal disimpan. Data sebelumnya dipulihkan.', 'warning');
      } finally {
        isSubmitting = false;
        if (submitButton) submitButton.disabled = false;
      }
    };

    document.getElementById('trDeleteBtn').onclick = async () => {
      const id = editingTransferId || document.getElementById('trId').value;
      state.transactions = state.transactions.filter(tx => tx.id !== id);
      await saveState();
      closeModal('transferModal');
      renderAll();
      showToast('Transfer dihapus');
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
        initialBalance: parseCurrencyInput(document.getElementById('wInitial').value)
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
      const inUse = state.transactions.some(tx => tx.walletId === id || tx.toWalletId === id);
      if (inUse) {
        showToast('Dompet masih dipakai transaksi. Ubah atau hapus transaksi terlebih dahulu.');
        return;
      }
      state.wallets = state.wallets.filter(w => w.id !== id);
      await saveState();
      closeModal('walletModal');
      renderAll();
      showToast('Dompet dihapus');
    };

    // Data Management: Export / Import / Reset
    document.getElementById('exportJsonBtn').onclick = async () => {
      await openDatabase();
      const previousBackupAt = state.settings.lastBackupAt;
      try {
        const exportedAt = new Date().toISOString();
        state.settings.lastBackupAt = exportedAt;
        const dataSnapshot = JSON.parse(JSON.stringify(state));
        const payload = {
          app: 'Catat Cuan',
          version: APP_VERSION,
          exportedAt,
          data: dataSnapshot
        };
        const dateStr = exportedAt.slice(0, 10);
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `catat-cuan-backup-${dateStr}.json`;
        a.click();
        URL.revokeObjectURL(url);
        await saveState();
        updateNotifBadge();
        showToast('Backup JSON berhasil diunduh');
      } catch (err) {
        state.settings.lastBackupAt = previousBackupAt;
        showToast('Gagal mengekspor data');
      }
    };

    document.getElementById('importJsonBtn').onclick = () => document.getElementById('importJsonInput').click();
    document.getElementById('importJsonInput').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) {
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const backupData = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            && parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))
            ? parsed.data
            : parsed;
          const validation = validateImportedBackup(backupData);
          if (!validation.valid) {
            showToast(validation.message, 'warning');
            return;
          }

          if (!window.confirm('Pulihkan data dari file cadangan? Data saat ini akan digantikan.')) {
            return;
          }

          const importingDuringSetup = !document.getElementById('setupOverlay').hidden;
          state = normalizeStateSettings({
            ...createSeedState(),
            ...backupData,
            wallets: validation.wallets,
            transactions: validation.transactions,
            userName: backupData.userName || localStorage.getItem(PROFILE_NAME_KEY) || '',
            setupCompleted: true
          });
          const saved = await saveState();
          if (!saved) return;
          setSetupVisibility(false);
          if (importingDuringSetup) await switchTab('home');
          else renderAll();
          await openPinLockOverlay();
          showToast('Backup JSON berhasil diimpor');
        } catch (err) {
          showToast('File JSON tidak valid atau gagal dibaca', 'warning');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    };

    function resetDeleteAllDataModalFields() {
      const modal = document.getElementById('deleteAllDataModal');
      const isForgotPinReset = modal.classList.contains('pin-forgot-confirm');
      const pinGroup = document.getElementById('deleteAllDataPinGroup');
      const pinInput = document.getElementById('deleteAllDataPinInput');
      const confirmInput = document.getElementById('deleteAllDataConfirmInput');
      const errorEl = document.getElementById('deleteAllDataError');
      const confirmBtn = document.getElementById('confirmDeleteAllDataBtn');
      if (pinGroup) pinGroup.hidden = isForgotPinReset || !isPinLockEnabled();
      if (pinInput) pinInput.value = '';
      if (confirmInput) confirmInput.value = '';
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
      }
      if (confirmBtn) confirmBtn.disabled = true;
    }

    function syncDeleteAllDataConfirmState() {
      const confirmInput = document.getElementById('deleteAllDataConfirmInput');
      const confirmBtn = document.getElementById('confirmDeleteAllDataBtn');
      const errorEl = document.getElementById('deleteAllDataError');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
      }
      if (!confirmInput || !confirmBtn) return;
      confirmBtn.disabled = confirmInput.value.trim().toUpperCase() !== 'HAPUS';
    }

    document.getElementById('deleteAllDataConfirmInput')?.addEventListener('input', syncDeleteAllDataConfirmState);
    document.getElementById('deleteAllDataPinInput')?.addEventListener('input', () => {
      const errorEl = document.getElementById('deleteAllDataError');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
      }
    });

    document.getElementById('deleteAllDataBtn').onclick = () => openModal('deleteAllDataModal');
    document.getElementById('confirmDeleteAllDataBtn').onclick = async () => {
      const deleteModal = document.getElementById('deleteAllDataModal');
      const isForgotPinReset = deleteModal.classList.contains('pin-forgot-confirm');
      const confirmInput = document.getElementById('deleteAllDataConfirmInput');
      const pinInput = document.getElementById('deleteAllDataPinInput');
      const errorEl = document.getElementById('deleteAllDataError');
      if (!confirmInput || confirmInput.value.trim().toUpperCase() !== 'HAPUS') {
        if (errorEl) {
          errorEl.textContent = 'Ketik HAPUS untuk mengonfirmasi penghapusan.';
          errorEl.classList.add('show');
        }
        return;
      }
      if (!isForgotPinReset && isPinLockEnabled()) {
        const pinAttempt = pinInput ? pinInput.value.trim() : '';
        if (!pinAttempt || !(await verifyPinHash(pinAttempt, state.settings.pinHash))) {
          if (errorEl) {
            errorEl.textContent = 'PIN salah. Penghapusan dibatalkan.';
            errorEl.classList.add('show');
          }
          showToast('PIN salah. Penghapusan dibatalkan.', 'warning');
          pinInput?.focus();
          return;
        }
      }

      state = applyUIPreferences(normalizeStateSettings(createBlankState()));
      state.settings.pinEnabled = false;
      state.settings.pinHash = '';
      state.settings.pinLength = 0;
      state.settings.autoLockEnabled = false;
      state.settings.biometricEnabled = false;
      state.settings.biometricCredentialId = '';
      try {
        [
          STORAGE_KEY,
          UI_PREFERENCES_KEY,
          THEME_BOOTSTRAP_KEY,
          PROFILE_NAME_KEY,
          SETUP_COMPLETED_KEY,
          SEEN_APP_VERSION_KEY,
          DISMISSED_UPDATE_NOTIFICATIONS_KEY
        ].forEach(key => localStorage.removeItem(key));
      } catch (err) {}
      setPinSessionUnlocked(false);
      try { sessionStorage.removeItem(LAST_TAB_SESSION_KEY); } catch (err) {}
      saveUIPreferences();
      closeModal('deleteAllDataModal');
      closeModal('forgotPinModal');
      document.getElementById('pinLockOverlay').hidden = true;
      document.documentElement.classList.remove('pin-boot-locked');
      try {
        await showPinLockIfEnabled(false);
        await saveState();
      } catch (err) {
        console.warn('Gagal menyimpan status reset data:', err);
      }
      window.location.reload();
    };

    let deferredInstallPrompt = null;

    function isAppInstalled() {
      return window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: window-controls-overlay)').matches ||
        window.navigator.standalone === true;
    }

    function syncInstallButtonVisibility() {
      const installButton = document.getElementById('pwaInstallBtn');
      const hidden = isAppInstalled() || !deferredInstallPrompt;
      if (installButton) installButton.hidden = hidden;
      const installRow = document.getElementById('installAppSettingRow');
      if (installRow) installRow.hidden = hidden;
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = isAppInstalled() ? null : event;
      syncInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      syncInstallButtonVisibility();
    });

    window.matchMedia('(display-mode: standalone)').addEventListener('change', syncInstallButtonVisibility);
    syncInstallButtonVisibility();

    document.getElementById('pwaInstallBtn').onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      syncInstallButtonVisibility();
    };

    function getLocalDateKey(date = new Date()) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    async function checkDailyAppUpdate(reg) {
      if (!navigator.onLine || !reg || typeof reg.update !== 'function') return;
      const today = getLocalDateKey();
      try {
        if (localStorage.getItem('lastSwCheckDate') === today) return;
        localStorage.setItem('lastSwCheckDate', today);
      } catch (err) {
        return;
      }
      try { await reg.update(); } catch (err) {}
    }

    function requestSafeUpdateReload() {
      // Tidak memaksa reload otomatis saat refresh manual agar tidak terjadi double-refresh.
    }

    async function registerServiceWorker() {
      if (!('serviceWorker' in navigator)) return;
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
        await checkDailyAppUpdate(registration);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkDailyAppUpdate(registration);
        });
        window.addEventListener('focus', () => checkDailyAppUpdate(registration));
      } catch (err) {
        console.error('Gagal mendaftarkan Service Worker:', err);
      }
    }

    if ('serviceWorker' in navigator) {
      let hadControllerAtLoad = !!navigator.serviceWorker.controller;
      let controllerChangeHandled = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadControllerAtLoad) {
          hadControllerAtLoad = true;
          return;
        }
        if (controllerChangeHandled) return;
        controllerChangeHandled = true;
      });
    }

    /* =========================================================================
       8. INITIALIZATION
    ========================================================================= */
    document.addEventListener('DOMContentLoaded', async () => {
      syncInstallButtonVisibility();
      bindHomeWalletReordering();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => fitAllCurrencyTexts()).catch(() => {});
      }
      updateKeyboardInset();
      document.addEventListener('focusin', scrollFocusedModalFieldIntoView);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', scheduleKeyboardInsetUpdate, { passive: true });
        window.visualViewport.addEventListener('scroll', scheduleKeyboardInsetUpdate, { passive: true });
      }
      window.addEventListener('resize', () => {
        scheduleCurrencyTextFit();
        scheduleKeyboardInsetUpdate();
        if (!bottomNavIndicatorInitialized) return;
        const activeTab = document.querySelector('.bottom-nav-btn.active')?.dataset.tab || state.activeTab || 'home';
        updateBottomNavIndicator(activeTab);
      });
      try {
        biometricPlatformAvailable = await isBiometricSupported();
        await initializeState();
        const initialTab = getSavedSessionTab() || 'home';
        await switchTab(initialTab);
        await checkAppUpdateNotification();
        updateBottomNavIndicator(initialTab);
        syncThemeColor();
        setSetupVisibility(!state.setupCompleted);
        if (isPinLockEnabled() && !shouldAutoLockApp() && isPinSessionUnlocked()) {
          await showPinLockIfEnabled(false);
        } else {
          if (shouldAutoLockApp()) setPinSessionUnlocked(false);
          await openPinLockOverlay();
        }
      } catch (err) {
        console.error('Gagal memulai penyimpanan IndexedDB:', err);
        state = applyUIPreferences(normalizeStateSettings(createBlankState()));
        renderAll();
        updateBottomNavIndicator(state.activeTab || 'home');
        setSetupVisibility(true);
      }
      document.documentElement.classList.remove('pin-boot-locked');
      registerServiceWorker();
    });
