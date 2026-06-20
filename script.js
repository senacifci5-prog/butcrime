// --- 1. YEREL SİMÜLASYON VERİLERİ (2016-2026) ---
const historicalData = [
    { year: 2016, unemployment: 10.9, inflation: 8.53, gini: 0.404, crimeCount: 2721, eduBudget: 4.3, rehabPart: 42431, recidivism: 21.4, parole: 325410, catchRate: 94.2, prisonPop: 200727, sentenceDuration: 2.8 },
    { year: 2017, unemployment: 10.9, inflation: 11.92, gini: 0.405, crimeCount: 3494, eduBudget: 4.3, rehabPart: 48922, recidivism: 22.1, parole: 352817, catchRate: 93.8, prisonPop: 235888, sentenceDuration: 2.95 },
    { year: 2018, unemployment: 11.0, inflation: 20.30, gini: 0.408, crimeCount: 3679, eduBudget: 4.3, rehabPart: 55104, recidivism: 23.5, parole: 380224, catchRate: 95.1, prisonPop: 264842, sentenceDuration: 3.1 },
    { year: 2019, unemployment: 13.4, inflation: 11.84, gini: 0.395, crimeCount: 3623, eduBudget: 4.4, rehabPart: 62337, recidivism: 24.8, parole: 415168, catchRate: 96.3, prisonPop: 291546, sentenceDuration: 2.75 },
    { year: 2020, unemployment: 13.2, inflation: 14.60, gini: 0.410, crimeCount: 3682, eduBudget: 4.2, rehabPart: 31450, recidivism: 26.2, parole: 450112, catchRate: 96.8, prisonPop: 266831, sentenceDuration: 2.4 },
    { year: 2021, unemployment: 11.2, inflation: 36.08, gini: 0.401, crimeCount: 3801, eduBudget: 3.8, rehabPart: 35802, recidivism: 27.5, parole: 481206, catchRate: 97.1, prisonPop: 297019, sentenceDuration: 2.3 },
    { year: 2022, unemployment: 10.4, inflation: 64.27, gini: 0.415, crimeCount: 3984, eduBudget: 3.5, rehabPart: 78411, recidivism: 29.1, parole: 512300, catchRate: 97.4, prisonPop: 341497, sentenceDuration: 2.2 },
    { year: 2023, unemployment: 9.4, inflation: 64.77, gini: 0.433, crimeCount: 3773, eduBudget: 3.4, rehabPart: 92155, recidivism: 30.4, parole: 546375, catchRate: 97.9, prisonPop: 307668, sentenceDuration: 2.05 },
    { year: 2024, unemployment: 8.7, inflation: 44.38, gini: 0.413, crimeCount: 3801, eduBudget: 3.6, rehabPart: 104600, recidivism: 31.2, parole: 580450, catchRate: 98.2, prisonPop: 329151, sentenceDuration: 1.9 },
    { year: 2025, unemployment: 7.7, inflation: 30.89, gini: 0.410, crimeCount: 3422, eduBudget: 3.5, rehabPart: 112300, recidivism: 32.5, parole: 597725, catchRate: 98.5, prisonPop: 352410, sentenceDuration: 1.85 },
    { year: 2026, unemployment: 8.1, inflation: 32.37, gini: 0.410, crimeCount: 3422, eduBudget: 3.5, rehabPart: 118000, recidivism: 33.1, parole: 615000, catchRate: 98.3, prisonPop: 362422, sentenceDuration: 1.8 }
];

let inputs = { unemployment: 8.1, inflation: 32.4, gini: 0.410, catchRate: 98.3, sentenceDuration: 1.8, eduBudget: 3.5 };
let outputs = { crimeCount: 3422, recidivism: 33.1, prisonPop: 362422, parole: 615000, rehabPart: 118000 };
let simHistory = [];
let currentSimYear = 2026;

let crimeChart, prisonChart;

// --- 2. KÜRESEL UNODC VERİLERİ DEĞİŞKENLERİ ---
let scatterChartObj, victimChartObj, topCountriesChartObj;
let selectedCountryCode = null;

// --- 3. BAŞLATMA ---
document.addEventListener('DOMContentLoaded', () => {
    // Sekmeler
    document.getElementById('tab-local').addEventListener('click', () => switchTab('local'));
    document.getElementById('tab-global').addEventListener('click', () => switchTab('global'));
    document.getElementById('toggleFullscreen').addEventListener('click', toggleFullscreen);

    // Yerel
    setupSliders();
    initLocalCharts();
    document.getElementById('runSimulationBtn').addEventListener('click', advanceSimulation);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);

    // Küresel
    if (typeof globalData !== 'undefined') {
        populateCountryDropdown();
        initGlobalCharts();
    }
});

function switchTab(tab) {
    if (tab === 'local') {
        document.getElementById('tab-local').classList.add('active');
        document.getElementById('tab-global').classList.remove('active');
        document.getElementById('view-local').style.display = 'flex';
        document.getElementById('view-global').style.display = 'none';
    } else {
        document.getElementById('tab-global').classList.add('active');
        document.getElementById('tab-local').classList.remove('active');
        document.getElementById('view-global').style.display = 'flex';
        document.getElementById('view-local').style.display = 'none';
    }
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => console.log(err));
    } else {
        document.exitFullscreen();
    }
}

// ==========================================
// KISIM A: YEREL SİMÜLASYON FONKSİYONLARI
// ==========================================
function setupSliders() {
    Object.keys(inputs).forEach(key => {
        const el = document.getElementById(key);
        const valEl = document.getElementById(`${key}-val`);
        if (el && valEl) {
            el.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                valEl.innerText = key === 'gini' ? val.toFixed(3) : val.toFixed(1);
                inputs[key] = val;
                calculateProjection();
            });
        }
    });
}

function calculateProjection() {
    const base = historicalData[historicalData.length - 1];
    
    let crimeDelta = (inputs.unemployment - base.unemployment) * 50 
                   + (inputs.inflation - base.inflation) * 8 
                   + (inputs.gini - base.gini) * 2000 
                   - (inputs.catchRate - base.catchRate) * 30 
                   - (inputs.sentenceDuration - base.sentenceDuration) * 150;
    
    outputs.crimeCount = Math.max(1000, Math.round(base.crimeCount + crimeDelta));

    let recDelta = (inputs.unemployment - base.unemployment) * 0.4 
                 - (inputs.sentenceDuration - base.sentenceDuration) * 2.0 
                 - (inputs.eduBudget - base.eduBudget) * 1.5;
    outputs.recidivism = Math.max(10, Math.min(85, base.recidivism + recDelta));

    outputs.prisonPop = Math.round(outputs.crimeCount * 105 * (inputs.sentenceDuration / 1.8));
    outputs.parole = Math.round(outputs.crimeCount * 180 * (1.8 / inputs.sentenceDuration));
    outputs.rehabPart = Math.round(outputs.prisonPop * 0.325 * (inputs.eduBudget / 3.5));

    updateDashboard(base);
}

function updateDashboard(base) {
    document.getElementById('outCrimeCount').innerText = outputs.crimeCount.toLocaleString('tr-TR');
    document.getElementById('outRecidivism').innerText = `%${outputs.recidivism.toFixed(1)}`;
    document.getElementById('outPrisonPop').innerText = outputs.prisonPop.toLocaleString('tr-TR');
    document.getElementById('outParole').innerText = outputs.parole.toLocaleString('tr-TR');
    document.getElementById('outRehab').innerText = outputs.rehabPart.toLocaleString('tr-TR');

    setTrend('trendCrimeCount', outputs.crimeCount - (simHistory.length > 0 ? simHistory[simHistory.length-1].crimeCount : base.crimeCount));
    setTrend('trendRecidivism', outputs.recidivism - (simHistory.length > 0 ? simHistory[simHistory.length-1].recidivism : base.recidivism), true);
    setTrend('trendPrisonPop', outputs.prisonPop - (simHistory.length > 0 ? simHistory[simHistory.length-1].prisonPop : base.prisonPop));
    setTrend('trendParole', outputs.parole - (simHistory.length > 0 ? simHistory[simHistory.length-1].parole : base.parole));
    setTrend('trendRehab', outputs.rehabPart - (simHistory.length > 0 ? simHistory[simHistory.length-1].rehabPart : base.rehabPart));
}

function setTrend(elementId, diff, isPercentage = false) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (diff > 0) {
        el.className = 'stat-trend trend-up';
        el.innerHTML = `<i class="fa-solid fa-arrow-up"></i> +${isPercentage ? diff.toFixed(1) : Math.round(diff).toLocaleString('tr-TR')}`;
        if(elementId === 'trendRehab' || elementId === 'trendParole') el.className = 'stat-trend trend-down';
    } else if (diff < 0) {
        el.className = 'stat-trend trend-down';
        el.innerHTML = `<i class="fa-solid fa-arrow-down"></i> ${isPercentage ? diff.toFixed(1) : Math.round(diff).toLocaleString('tr-TR')}`;
        if(elementId === 'trendRehab' || elementId === 'trendParole') el.className = 'stat-trend trend-up';
    } else {
        el.className = 'stat-trend';
        el.innerHTML = `<i class="fa-solid fa-minus"></i> 0`;
    }
}

function advanceSimulation() {
    currentSimYear++;
    simHistory.push({
        year: currentSimYear, crimeCount: outputs.crimeCount, prisonPop: outputs.prisonPop,
        recidivism: outputs.recidivism, parole: outputs.parole, rehabPart: outputs.rehabPart
    });
    updateLocalCharts();
}

function initLocalCharts() {
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    crimeChart = new Chart(document.getElementById('crimeChart').getContext('2d'), {
        type: 'line', data: { labels: [], datasets: [] }, options: getChartOptions('Suç Sayısı')
    });
    prisonChart = new Chart(document.getElementById('prisonChart').getContext('2d'), {
        type: 'line', data: { labels: [], datasets: [] }, options: getChartOptions('Kişi Sayısı')
    });
    updateLocalCharts();
}

function getChartOptions(yLabel) {
    return {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top' }, tooltip: { mode: 'index', intersect: false } },
        scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' }, title: { display: true, text: yLabel } }, x: { grid: { display: false } } }
    };
}

function updateLocalCharts() {
    const labels = [];
    const hCrime = [], sCrime = [], hPrison = [], sPrison = [], hParole = [], sParole = [];

    historicalData.forEach(d => {
        labels.push(d.year); hCrime.push(d.crimeCount); sCrime.push(null);
        hPrison.push(d.prisonPop); sPrison.push(null); hParole.push(d.parole); sParole.push(null);
    });

    const last = historicalData.length - 1;
    sCrime[last] = hCrime[last]; sPrison[last] = hPrison[last]; sParole[last] = hParole[last];

    simHistory.forEach(d => {
        labels.push(d.year); hCrime.push(null); hPrison.push(null); hParole.push(null);
        sCrime.push(d.crimeCount); sPrison.push(d.prisonPop); sParole.push(d.parole);
    });

    crimeChart.data.labels = labels;
    crimeChart.data.datasets = [
        createDataset('Tarihsel (Suç)', hCrime, '#00f0ff', true),
        createDataset('Projeksiyon (Suç)', sCrime, '#a855f7', false)
    ];
    crimeChart.update();

    prisonChart.data.labels = labels;
    prisonChart.data.datasets = [
        createDataset('Tarihsel Cezaevi', hPrison, '#00f0ff', true), createDataset('Projeksiyon Cezaevi', sPrison, '#a855f7', false),
        createDataset('Tarihsel Denetimli', hParole, '#94a3b8', true, [5,5]), createDataset('Projeksiyon Denetimli', sParole, '#ff3366', false, [5,5])
    ];
    prisonChart.update();
}

function createDataset(label, data, color, isDashed, borderDash = [5, 5]) {
    return {
        label: label, data: data, borderColor: color, backgroundColor: color.replace(')', ', 0.1)').replace('rgb', 'rgba'),
        borderWidth: isDashed ? 2 : 3, borderDash: isDashed ? borderDash : [], tension: 0.4, fill: false, pointBackgroundColor: color, pointRadius: isDashed ? 0 : 4
    };
}

// ==========================================
// KISIM B: KÜRESEL UNODC GRAFİKLERİ
// ==========================================
function populateCountryDropdown() {
    const select = document.getElementById('countrySelect');
    globalData.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.countryCode;
        opt.textContent = c.countryName;
        select.appendChild(opt);
    });

    select.addEventListener('change', (e) => {
        selectedCountryCode = e.target.value === 'none' ? null : e.target.value;
        updateGlobalView();
    });
}

function updateGlobalView() {
    if (selectedCountryCode) {
        document.getElementById('countryDetails').style.display = 'block';
        const country = globalData.find(c => c.countryCode === selectedCountryCode);
        if (country) {
            document.getElementById('detHomicideRate').innerText = country.homicideRate ? parseFloat(country.homicideRate).toFixed(1) : "Veri Yok";
            document.getElementById('detGdp').innerText = country.gdpPerCapita ? "$" + Math.round(country.gdpPerCapita).toLocaleString('tr-TR') : "Veri Yok";
            document.getElementById('detUnemployment').innerText = country.unemployment ? "%" + parseFloat(country.unemployment).toFixed(1) : "Veri Yok";
            document.getElementById('detYear').innerText = country.homicideYear || "Bilinmiyor";

            // Sadece veri varsa Cinsiyet Panelini göster
            if (country.homicideMale && country.homicideFemale) {
                document.getElementById('genderPanel').style.display = 'block';
                const total = country.homicideMale + country.homicideFemale;
                const maleVal = (country.homicideMale / total) * 100;
                const femaleVal = (country.homicideFemale / total) * 100;
                
                victimChartObj.data.datasets[0].data = [maleVal, femaleVal];
                victimChartObj.update();
            } else {
                // Veri yoksa paneli tamamen gizle (hayali veri ekleme kuralı)
                document.getElementById('genderPanel').style.display = 'none';
            }
        }
    } else {
        document.getElementById('countryDetails').style.display = 'none';
        document.getElementById('genderPanel').style.display = 'none';
    }
    
    // Scatter Plot Güncellemesi
    scatterChartObj.data.datasets[0].pointBackgroundColor = globalData.map(c => 
        (c.countryCode === selectedCountryCode) ? '#00f0ff' : 'rgba(148, 163, 184, 0.2)'
    );
    scatterChartObj.data.datasets[0].pointBorderColor = globalData.map(c => 
        (c.countryCode === selectedCountryCode) ? '#fff' : 'transparent'
    );
    scatterChartObj.data.datasets[0].pointRadius = globalData.map(c => 
        (c.countryCode === selectedCountryCode) ? 8 : 4
    );
    scatterChartObj.update();

    // Bar Chart Highlight Update
    topCountriesChartObj.data.datasets[0].backgroundColor = topCountriesChartObj.data.labels.map(label => {
        const c = globalData.find(x => x.countryName === label);
        return (c && c.countryCode === selectedCountryCode) ? '#00f0ff' : 'rgba(255, 51, 102, 0.5)';
    });
    topCountriesChartObj.update();
}

function initGlobalCharts() {
    // 1. Top Countries Bar Chart
    // Sort globalData by homicide rate descending and get top 15
    const topData = [...globalData].filter(c => c.homicideRate != null)
                                   .sort((a, b) => b.homicideRate - a.homicideRate)
                                   .slice(0, 15);
    
    const ctxTop = document.getElementById('topCountriesChart').getContext('2d');
    topCountriesChartObj = new Chart(ctxTop, {
        type: 'bar',
        data: {
            labels: topData.map(c => c.countryName),
            datasets: [{
                label: 'Cinayet Oranı (100.000 Kişide)',
                data: topData.map(c => c.homicideRate),
                backgroundColor: 'rgba(255, 51, 102, 0.5)',
                borderColor: '#ff3366',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
                x: { grid: { display: false }, ticks: { font: {size: 10} } }
            },
            onClick: (e, elements) => {
                if(elements.length > 0) {
                    const idx = elements[0].index;
                    const countryName = topCountriesChartObj.data.labels[idx];
                    const country = globalData.find(c => c.countryName === countryName);
                    if(country) {
                        document.getElementById('countrySelect').value = country.countryCode;
                        selectedCountryCode = country.countryCode;
                        updateGlobalView();
                    }
                }
            }
        }
    });

    // 2. Scatter Plot (GDP vs Homicide Rate)
    const scatterDataArray = globalData
        .filter(c => c.gdpPerCapita != null && c.homicideRate != null)
        .map(c => ({
            x: c.gdpPerCapita, y: c.homicideRate, country: c.countryName, code: c.countryCode
        }));

    const ctxScatter = document.getElementById('scatterChart').getContext('2d');
    scatterChartObj = new Chart(ctxScatter, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Ülkeler',
                data: scatterDataArray,
                backgroundColor: 'rgba(148, 163, 184, 0.2)',
                borderColor: 'transparent',
                pointRadius: 4, pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(ctx) { return `${ctx.raw.country}: GDP $${Math.round(ctx.raw.x).toLocaleString('tr-TR')} | Cinayet: ${ctx.raw.y.toFixed(1)}`; }
                    }
                }
            },
            scales: {
                x: {
                    type: 'logarithmic',
                    title: { display: true, text: 'Milli Gelir (GDP) - Logaritmik' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                y: {
                    title: { display: true, text: 'Cinayet Oranı (100b)' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                }
            },
            onClick: (e, elements) => {
                if(elements.length > 0) {
                    const idx = elements[0].index;
                    const countryData = scatterChartObj.data.datasets[0].data[idx];
                    document.getElementById('countrySelect').value = countryData.code;
                    selectedCountryCode = countryData.code;
                    updateGlobalView();
                }
            }
        }
    });

    // 3. Gender Victim Chart (Only shown if data exists)
    const ctxVictim = document.getElementById('victimChart').getContext('2d');
    victimChartObj = new Chart(ctxVictim, {
        type: 'doughnut',
        data: {
            labels: ['E Kurban (%)', 'K Kurban (%)'],
            datasets: [{
                data: [50, 50], // Temporary data, overwritten on updateGlobalView
                backgroundColor: ['#00f0ff', '#ff3366'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '70%',
            plugins: { 
                legend: { display: true, position: 'bottom', labels: {color: '#94a3b8', font: {size: 10}} }, 
                tooltip: {callbacks: {label: function(context) { return context.label + ': ' + Math.round(context.parsed) + '%'; }}} 
            }
        }
    });
}

// ==========================================
// KISIM C: CSV DISA AKTARMA
// ==========================================
function exportCSV() {
    // Baslik satiri
    const headers = ['Yil', 'Issizlik', 'Enflasyon', 'Gini', 'Suc_Sayisi', 'Tekerrur_Orani', 'Cezaevi_Mevcudu', 'Denetimli_Serbestlik', 'Rehabilitasyon', 'Yakalanma_Orani', 'Egitim_Butcesi', 'Ceza_Suresi'];
    const rows = [headers.join(',')];

    // Tarihsel veriler (2016-2026)
    historicalData.forEach(d => {
        rows.push([
            d.year, d.unemployment, d.inflation, d.gini,
            d.crimeCount, d.recidivism, d.prisonPop,
            d.parole, d.rehabPart, d.catchRate,
            d.eduBudget, d.sentenceDuration
        ].join(','));
    });

    // Simulasyon verileri (2027+)
    simHistory.forEach(d => {
        rows.push([
            d.year, inputs.unemployment, inputs.inflation, inputs.gini,
            d.crimeCount, d.recidivism.toFixed(1), d.prisonPop,
            d.parole, d.rehabPart, inputs.catchRate,
            inputs.eduBudget, inputs.sentenceDuration
        ].join(','));
    });

    // Mevcut projeksiyon (henuz ilerletilmemis ama slider'dan hesaplanan)
    if (simHistory.length === 0 || simHistory[simHistory.length - 1].year < currentSimYear + 1) {
        rows.push([
            'Projeksiyon', inputs.unemployment, inputs.inflation, inputs.gini,
            outputs.crimeCount, outputs.recidivism.toFixed(1), outputs.prisonPop,
            outputs.parole, outputs.rehabPart, inputs.catchRate,
            inputs.eduBudget, inputs.sentenceDuration
        ].join(','));
    }

    // CSV dosyasini indir
    const csvContent = '\uFEFF' + rows.join('\n'); // BOM for Excel Turkish char support
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simulasyon_verileri.csv';
    link.click();
    URL.revokeObjectURL(url);
}
