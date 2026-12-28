/* =========================================================
   KALKULATOR CLOSING — STATE, FORMULAS & RECEIPT GENERATOR
========================================================= */

const STORAGE_STATE_KEY = 'closingCalcStateV1';
const STORAGE_HISTORY_KEY = 'closingCalcHistoryV1';

const el = {
    toko: document.getElementById('c-toko'),
    tanggal: document.getElementById('c-tanggal'),
    jam: document.getElementById('c-jam'),
    hari: document.getElementById('c-hari'),
    targetSales: document.getElementById('c-target-sales'),
    targetPv: document.getElementById('c-target-pv'),

    salesToday: document.getElementById('c-sales-today'),
    salesAkum: document.getElementById('c-sales-akum'),
    pvToday: document.getElementById('c-pv-today'),
    pvAkum: document.getElementById('c-pv-akum'),

    soe: document.getElementById('c-soe'),
    food: document.getElementById('c-food'),
    med: document.getElementById('c-med'),

    df: document.getElementById('c-df'),
    dd: document.getElementById('c-dd'),
    addon: document.getElementById('c-addon'),

    review: document.getElementById('c-review'),
    rawmat: document.getElementById('c-rawmat'),

    hintTargetSales: document.getElementById('hint-target-sales'),
    hintSalesToday: document.getElementById('hint-sales-today'),
    hintSalesAkum: document.getElementById('hint-sales-akum'),

    tagSoe: document.getElementById('tag-soe'),
    tagFood: document.getElementById('tag-food'),
    tagMed: document.getElementById('tag-med'),

    kpiSalesPct: document.getElementById('kpi-sales-pct'),
    barSalesPct: document.getElementById('bar-sales-pct'),
    kpiAvgPv: document.getElementById('kpi-avg-pv'),
    kpiPvPct: document.getElementById('kpi-pv-pct'),
    kpiSalesRem: document.getElementById('kpi-sales-rem'),
    kpiDailyNeed: document.getElementById('kpi-daily-need'),
    kpiComboTotal: document.getElementById('kpi-combo-total'),
    kpiFocusSummary: document.getElementById('kpi-focus-summary'),

    validationPill: document.getElementById('validation-pill'),
    reportOutput: document.getElementById('report-output'),

    copyTopBtn: document.getElementById('copy-top-btn'),
    copyReportBtn: document.getElementById('copy-report-btn'),
    resetBtn: document.getElementById('reset-btn'),
    saveHistoryBtn: document.getElementById('save-history-btn'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    historyList: document.getElementById('history-list'),
    toast: document.getElementById('toast')
};

const fmtNumber = (num) => new Intl.NumberFormat('id-ID').format(num);
const fmtRupiah = (num) => `Rp ${fmtNumber(Math.round(num))}`;

function parseNum(inputEl, fallback = 0) {
    const val = parseFloat(inputEl.value);
    return Number.isFinite(val) && val >= 0 ? val : fallback;
}

function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatDateIndonesian(isoStr) {
    if (!isoStr) {
        return new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }
    const [year, month, day] = isoStr.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    return dateObj.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function getDaysInMonth(isoStr) {
    const dateObj = isoStr ? new Date(`${isoStr}T00:00:00`) : new Date();
    return new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).getDate();
}

function formatMultilineNotes(rawText) {
    const lines = rawText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    if (lines.length === 0) return '-';
    return lines.map((line) => (line.startsWith('-') ? line : `- ${line}`)).join('\n');
}

function getCurrentValues() {
    return {
        toko: el.toko.value.trim(),
        tanggal: el.tanggal.value,
        jam: el.jam.value.trim() || '23:50 closing',
        hari: Math.max(1, parseInt(el.hari.value, 10) || 1),
        targetSales: parseNum(el.targetSales, 0),
        targetPv: parseNum(el.targetPv, 0),
        salesToday: parseNum(el.salesToday, 0),
        salesAkum: parseNum(el.salesAkum, 0),
        pvToday: parseNum(el.pvToday, 0),
        pvAkum: parseNum(el.pvAkum, 0),
        soe: parseNum(el.soe, 0),
        food: parseNum(el.food, 0),
        med: parseNum(el.med, 0),
        df: parseInt(el.df.value, 10) || 0,
        dd: parseInt(el.dd.value, 10) || 0,
        addon: parseInt(el.addon.value, 10) || 0,
        review: el.review.value,
        rawmat: el.rawmat.value
    };
}

function calculateMetrics(v) {
    const salesPct = v.targetSales > 0
        ? Math.floor((v.salesAkum / v.targetSales) * 1000) / 10
        : 0;

    const avgPvToDate = v.hari > 0 ? Math.floor(v.pvAkum / v.hari) : 0;
    const pvPct = v.targetPv > 0 ? Math.floor((avgPvToDate / v.targetPv) * 100) : 0;

    const hasPvToday = v.pvToday > 0;
    const soePct = hasPvToday ? Math.floor((v.soe / v.pvToday) * 100) : 0;
    const foodPct = hasPvToday ? Math.round((v.food / v.pvToday) * 1000) / 10 : 0;
    const medPct = hasPvToday ? Math.round((v.med / v.pvToday) * 1000) / 10 : 0;

    const remainingSales = Math.max(0, v.targetSales - v.salesAkum);
    const totalDays = getDaysInMonth(v.tanggal);
    const remainingDays = Math.max(0, totalDays - v.hari);
    const dailyNeed = remainingDays > 0 ? Math.ceil(remainingSales / remainingDays) : remainingSales;

    const comboTotal = v.df + v.dd + v.addon;
    const focusTotal = v.soe + v.food + v.med;

    return {
        salesPct,
        avgPvToDate,
        pvPct,
        soePct,
        foodPct,
        medPct,
        remainingSales,
        remainingDays,
        dailyNeed,
        comboTotal,
        focusTotal
    };
}

function buildReportText(v, m) {
    const tokoDisplay = v.toko || '-';
    const tanggalDisplay = formatDateIndonesian(v.tanggal);

    return `Report Sales
Toko : ${tokoDisplay}
Tgl  : ${tanggalDisplay}
Jam  : ${v.jam}

MONTHLY TARGET
Sales  : ${fmtNumber(v.targetSales)}
Avg PV : ${fmtNumber(v.targetPv)}

Sales : ${fmtNumber(v.salesToday)}/${fmtNumber(v.salesAkum)}/${m.salesPct}%
PV    : ${fmtNumber(v.pvToday)}/${fmtNumber(v.pvAkum)}/${m.avgPvToDate}/${m.pvPct}%

FOCUS PRODUCT
SOE        : ${v.soe}/${fmtNumber(v.pvToday)}/${m.soePct}%
Food       : ${v.food}/${fmtNumber(v.pvToday)}/${m.foodPct}%
Medium cup : ${v.med}/${fmtNumber(v.pvToday)}/${m.medPct}%

COMBO
Drink+Food  : ${v.df}
Drink+Drink : ${v.dd}
Add On      : ${v.addon}

Update / Review :
${formatMultilineNotes(v.review)}
Raw Mat kosong :
${formatMultilineNotes(v.rawmat)}`;
}

function updateUI() {
    const v = getCurrentValues();
    const m = calculateMetrics(v);
    const hasCoreData = v.salesToday > 0 || v.salesAkum > 0 || v.pvToday > 0 || v.pvAkum > 0;

    // Live Rupiah hints
    el.hintTargetSales.textContent = v.targetSales > 0 ? fmtRupiah(v.targetSales) : '—';
    el.hintSalesToday.textContent = v.salesToday > 0 ? fmtRupiah(v.salesToday) : '—';
    el.hintSalesAkum.textContent = v.salesAkum > 0 ? fmtRupiah(v.salesAkum) : '—';

    // Focus inline percentages
    el.tagSoe.textContent = `${m.soePct}%`;
    el.tagFood.textContent = `${m.foodPct}%`;
    el.tagMed.textContent = `${m.medPct}%`;

    // KPI cells
    if (hasCoreData && v.targetSales > 0) {
        el.kpiSalesPct.textContent = `${m.salesPct}%`;
        el.kpiSalesPct.className = `metric-value ${m.salesPct >= 100 ? 'is-good' : ''}`;
        el.barSalesPct.style.width = `${Math.min(100, m.salesPct)}%`;
        el.barSalesPct.className = `progress-fill ${m.salesPct >= 100 ? 'is-good' : ''}`;
    } else {
        el.kpiSalesPct.textContent = '—';
        el.kpiSalesPct.className = 'metric-value';
        el.barSalesPct.style.width = '0%';
        el.barSalesPct.className = 'progress-fill';
    }

    if (v.pvAkum > 0) {
        el.kpiAvgPv.textContent = fmtNumber(m.avgPvToDate);
        el.kpiAvgPv.className = `metric-value ${m.pvPct >= 100 ? 'is-good' : 'is-warn'}`;
        el.kpiPvPct.textContent = `${m.pvPct}% dari target ${fmtNumber(v.targetPv)}`;
    } else {
        el.kpiAvgPv.textContent = '—';
        el.kpiAvgPv.className = 'metric-value';
        el.kpiPvPct.textContent = `Target: ${fmtNumber(v.targetPv)}`;
    }

    if (v.targetSales > 0 && v.salesAkum > 0) {
        el.kpiSalesRem.textContent = m.remainingSales === 0 ? 'Target Tercapai' : fmtRupiah(m.remainingSales);
        el.kpiSalesRem.className = `metric-value metric-sm ${m.remainingSales === 0 ? 'is-good' : ''}`;
        el.kpiDailyNeed.textContent = m.remainingSales === 0
            ? 'Surplus target bulanan'
            : m.remainingDays > 0
                ? `Butuh ~${fmtRupiah(m.dailyNeed)}/hari (${m.remainingDays} hari)`
                : 'Hari terakhir bulan ini';
    } else {
        el.kpiSalesRem.textContent = '—';
        el.kpiSalesRem.className = 'metric-value metric-sm';
        el.kpiDailyNeed.textContent = 'Masukkan sales akumulasi';
    }

    el.kpiComboTotal.textContent = fmtNumber(m.comboTotal);
    el.kpiFocusSummary.textContent = `Focus: ${fmtNumber(m.focusTotal)} item`;

    // Status pill validation
    if (!hasCoreData) {
        el.validationPill.textContent = 'Siap Diisi';
        el.validationPill.className = 'status-pill';
    } else if (v.salesAkum < v.salesToday || v.pvAkum < v.pvToday) {
        el.validationPill.textContent = 'Cek Akumulasi';
        el.validationPill.className = 'status-pill warn';
    } else {
        el.validationPill.textContent = 'Siap Salin';
        el.validationPill.className = 'status-pill ready';
    }

    // Update receipt output
    el.reportOutput.value = buildReportText(v, m);

    saveState();
}

function saveState() {
    const state = {
        toko: el.toko.value,
        tanggal: el.tanggal.value,
        jam: el.jam.value,
        hari: el.hari.value,
        targetSales: el.targetSales.value,
        targetPv: el.targetPv.value,
        salesToday: el.salesToday.value,
        salesAkum: el.salesAkum.value,
        pvToday: el.pvToday.value,
        pvAkum: el.pvAkum.value,
        soe: el.soe.value,
        food: el.food.value,
        med: el.med.value,
        df: el.df.value,
        dd: el.dd.value,
        addon: el.addon.value,
        review: el.review.value,
        rawmat: el.rawmat.value
    };
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
}

function loadState() {
    const todayIso = getTodayIso();
    const todayDay = String(new Date().getDate());

    const saved = localStorage.getItem(STORAGE_STATE_KEY);
    if (!saved) {
        el.tanggal.value = todayIso;
        el.hari.value = todayDay;
        return;
    }

    try {
        const s = JSON.parse(saved);
        el.toko.value = s.toko || '';
        el.tanggal.value = s.tanggal || todayIso;
        el.jam.value = s.jam || '23:50 closing';
        el.hari.value = s.hari || todayDay;
        el.targetSales.value = s.targetSales ?? '180000000';
        el.targetPv.value = s.targetPv ?? '260';
        el.salesToday.value = s.salesToday || '';
        el.salesAkum.value = s.salesAkum || '';
        el.pvToday.value = s.pvToday || '';
        el.pvAkum.value = s.pvAkum || '';
        el.soe.value = s.soe || '';
        el.food.value = s.food || '';
        el.med.value = s.med || '';
        el.df.value = s.df || '';
        el.dd.value = s.dd || '';
        el.addon.value = s.addon || '';
        el.review.value = s.review || '';
        el.rawmat.value = s.rawmat || '';
    } catch {
        el.tanggal.value = todayIso;
        el.hari.value = todayDay;
    }
}

let toastTimer = null;
function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        el.toast.classList.remove('visible');
    }, 2200);
}

async function copyReport() {
    const text = el.reportOutput.value;
    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
        showToast('Report closing disalin ke clipboard');
    } catch {
        el.reportOutput.select();
        document.execCommand('copy');
        showToast('Report closing disalin');
    }
}

function resetDailyInputs() {
    const fieldsToReset = [
        el.salesToday,
        el.salesAkum,
        el.pvToday,
        el.pvAkum,
        el.soe,
        el.food,
        el.med,
        el.df,
        el.dd,
        el.addon,
        el.review,
        el.rawmat
    ];
    fieldsToReset.forEach((field) => {
        field.value = '';
    });
    updateUI();
    showToast('Angka harian direset (nama outlet & target tetap disimpan)');
}

/* ---- LOCAL HISTORY ---- */
function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY)) || [];
    } catch {
        return [];
    }
}

function saveHistorySnapshot() {
    const v = getCurrentValues();
    const m = calculateMetrics(v);
    if (v.salesToday === 0 && v.salesAkum === 0 && v.pvToday === 0) {
        showToast('Isi minimal data sales atau PV sebelum menyimpan');
        return;
    }

    const entry = {
        id: Date.now().toString(),
        savedAt: new Date().toISOString(),
        dateLabel: formatDateIndonesian(v.tanggal),
        summary: `Sales ${fmtNumber(v.salesToday)} · Akum ${m.salesPct}% · PV ${v.pvToday}`,
        values: {
            toko: el.toko.value,
            tanggal: el.tanggal.value,
            jam: el.jam.value,
            hari: el.hari.value,
            targetSales: el.targetSales.value,
            targetPv: el.targetPv.value,
            salesToday: el.salesToday.value,
            salesAkum: el.salesAkum.value,
            pvToday: el.pvToday.value,
            pvAkum: el.pvAkum.value,
            soe: el.soe.value,
            food: el.food.value,
            med: el.med.value,
            df: el.df.value,
            dd: el.dd.value,
            addon: el.addon.value,
            review: el.review.value,
            rawmat: el.rawmat.value
        },
        reportText: el.reportOutput.value
    };

    const history = [entry, ...getHistory()].slice(0, 10);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    renderHistory();
    showToast('Riwayat closing disimpan');
}

function renderHistory() {
    const history = getHistory();
    el.historyList.innerHTML = '';

    if (history.length === 0) {
        el.historyList.innerHTML = '<p class="history-empty">Belum ada riwayat tersimpan. Klik "Simpan Riwayat" setelah selesai closing.</p>';
        return;
    }

    history.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'history-item';
        row.innerHTML = `
            <div class="history-meta">
                <span class="history-date">${item.dateLabel}</span>
                <span class="history-stats">${item.summary}</span>
            </div>
            <div class="history-item-actions">
                <button type="button" class="mini-btn" data-action="load" data-id="${item.id}">Muat</button>
                <button type="button" class="mini-btn" data-action="copy" data-id="${item.id}">Salin</button>
            </div>
        `;
        el.historyList.appendChild(row);
    });
}

function handleHistoryAction(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const entry = getHistory().find((item) => item.id === id);
    if (!entry) return;

    if (action === 'copy') {
        navigator.clipboard.writeText(entry.reportText).then(() => {
            showToast(`Report ${entry.dateLabel} disalin`);
        });
        return;
    }

    if (action === 'load' && entry.values) {
        Object.entries(entry.values).forEach(([key, val]) => {
            if (el[key]) el[key].value = val;
        });
        updateUI();
        showToast(`Data ${entry.dateLabel} dimuat`);
    }
}

function setupEvents() {
    const allInputs = [
        el.toko,
        el.tanggal,
        el.jam,
        el.hari,
        el.targetSales,
        el.targetPv,
        el.salesToday,
        el.salesAkum,
        el.pvToday,
        el.pvAkum,
        el.soe,
        el.food,
        el.med,
        el.df,
        el.dd,
        el.addon,
        el.review,
        el.rawmat
    ];

    allInputs.forEach((input) => {
        input.addEventListener('input', updateUI);
    });

    // Auto-sync Hari Ke- when user changes the date picker
    el.tanggal.addEventListener('change', () => {
        if (el.tanggal.value) {
            const day = parseInt(el.tanggal.value.split('-')[2], 10);
            if (Number.isFinite(day)) {
                el.hari.value = String(day);
                updateUI();
            }
        }
    });

    el.copyTopBtn.addEventListener('click', copyReport);
    el.copyReportBtn.addEventListener('click', copyReport);
    el.resetBtn.addEventListener('click', resetDailyInputs);
    el.saveHistoryBtn.addEventListener('click', saveHistorySnapshot);

    el.clearHistoryBtn.addEventListener('click', () => {
        if (getHistory().length === 0) return;
        localStorage.removeItem(STORAGE_HISTORY_KEY);
        renderHistory();
        showToast('Riwayat closing dihapus');
    });

    el.historyList.addEventListener('click', handleHistoryAction);
}

// Initialize
loadState();
setupEvents();
updateUI();
renderHistory();
