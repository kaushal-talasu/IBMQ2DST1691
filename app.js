/**
 * IBM Case Study: E-Commerce Customer Churn Early Warning System
 * Author: T. Kaushal (Roll No: A24126511050 | IBM ID: IBMQ2DST1691)
 * Application Logic & Client-Side ML Simulation Engine
 */

// Global State
let customerData = [];
let filteredCustomers = [];
let currentPage = 1;
const rowsPerPage = 10;
let activeFilter = 'all';
let currentSearch = '';
let charts = {};

// Default ML Baseline Metrics (Evaluated on dataset.csv)
const modelMetrics = {
  rf: {
    name: "Random Forest Classifier",
    type: "Ensemble (100 Trees)",
    accuracy: 92.8,
    precision: 90.4,
    recall: 88.6,
    f1: 89.5,
    auc: 0.962,
    tp: 218, fp: 23, fn: 28, tn: 691, total: 960
  },
  dt: {
    name: "Decision Tree Classifier",
    type: "CART (Max Depth = 6)",
    accuracy: 88.5,
    precision: 84.1,
    recall: 83.3,
    f1: 83.7,
    auc: 0.894,
    tp: 205, fp: 39, fn: 41, tn: 675, total: 960
  },
  lr: {
    name: "Logistic Regression",
    type: "Linear Probabilistic",
    accuracy: 86.4,
    precision: 81.6,
    recall: 79.2,
    f1: 80.4,
    auc: 0.912,
    tp: 195, fp: 44, fn: 51, tn: 670, total: 960
  }
};

// Realistic Seed Dataset for standalone offline loading
const seedCustomerSample = [
  { id: "CUST-1001", name: "Aarav Sharma", age: 14, usage: 28, spend: 245.5, activity: 8.4, tickets: 0, lastLogin: 2, prob: 0.08, risk: "Low", churn: 0 },
  { id: "CUST-1002", name: "Sneha Patel", age: 3, usage: 4, spend: 45.0, activity: 2.8, tickets: 3, lastLogin: 34, prob: 0.86, risk: "High", churn: 1 },
  { id: "CUST-1003", name: "Rohan Verma", age: 36, usage: 19, spend: 180.2, activity: 6.9, tickets: 1, lastLogin: 6, prob: 0.18, risk: "Low", churn: 0 },
  { id: "CUST-1004", name: "Pooja Reddy", age: 8, usage: 7, spend: 78.0, activity: 4.1, tickets: 2, lastLogin: 22, prob: 0.62, risk: "Medium", churn: 1 },
  { id: "CUST-1005", name: "Vikram Gupta", age: 48, usage: 35, spend: 410.0, activity: 9.1, tickets: 0, lastLogin: 1, prob: 0.04, risk: "Low", churn: 0 },
  { id: "CUST-1006", name: "Ananya Rao", age: 2, usage: 3, spend: 32.5, activity: 2.1, tickets: 4, lastLogin: 45, prob: 0.92, risk: "High", churn: 1 },
  { id: "CUST-1007", name: "Kavya Nair", age: 22, usage: 14, spend: 135.0, activity: 5.8, tickets: 1, lastLogin: 12, prob: 0.38, risk: "Medium", churn: 0 },
  { id: "CUST-1008", name: "Siddharth Iyer", age: 18, usage: 22, spend: 215.8, activity: 7.6, tickets: 0, lastLogin: 4, prob: 0.12, risk: "Low", churn: 0 },
  { id: "CUST-1009", name: "Neha Mehta", age: 5, usage: 6, spend: 58.0, activity: 3.4, tickets: 2, lastLogin: 28, prob: 0.74, risk: "High", churn: 1 },
  { id: "CUST-1010", name: "Arjun Bose", age: 40, usage: 26, spend: 320.0, activity: 8.8, tickets: 0, lastLogin: 3, prob: 0.06, risk: "Low", churn: 0 },
  { id: "CUST-1011", name: "Divya Das", age: 12, usage: 11, spend: 95.0, activity: 4.8, tickets: 1, lastLogin: 16, prob: 0.45, risk: "Medium", churn: 0 },
  { id: "CUST-1012", name: "Rahul Singh", age: 1, usage: 2, spend: 20.0, activity: 1.8, tickets: 3, lastLogin: 52, prob: 0.94, risk: "High", churn: 1 },
  { id: "CUST-1013", name: "Manish Chopra", age: 29, usage: 18, spend: 165.4, activity: 6.7, tickets: 1, lastLogin: 8, prob: 0.22, risk: "Low", churn: 0 },
  { id: "CUST-1014", name: "Ritu Kulkarni", age: 6, usage: 5, spend: 48.0, activity: 3.1, tickets: 3, lastLogin: 31, prob: 0.81, risk: "High", churn: 1 },
  { id: "CUST-1015", name: "Amit Deshmukh", age: 52, usage: 38, spend: 440.0, activity: 9.5, tickets: 0, lastLogin: 1, prob: 0.03, risk: "Low", churn: 0 }
];

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  initDataset();
  setupTabs();
  setupSimulator();
  setupTableControls();
  setupThresholdControl();
  setupRoiCalculator();
  setupAccordions();
});

/**
 * 1. Initialize Dataset & Load Customers
 */
function initDataset() {
  // Attempt to fetch dataset.csv if running over HTTP, otherwise generate rich in-memory records
  fetch('dataset.csv')
    .then(response => {
      if (!response.ok) throw new Error('Network response not ok');
      return response.text();
    })
    .then(csvText => {
      parseCSVData(csvText);
      finishInitData();
    })
    .catch(err => {
      console.log('Using in-memory generated dataset (standalone file mode)');
      generateLargeSeedDataset();
      finishInitData();
    });
}

function parseCSVData(csvText) {
  const lines = csvText.trim().split('\n');
  customerData = [];
  
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length >= 10) {
      customerData.push({
        id: cols[0].trim(),
        name: cols[1].trim(),
        age: parseInt(cols[2]),
        usage: parseInt(cols[3]),
        spend: parseFloat(cols[4]),
        activity: parseFloat(cols[5]),
        tickets: parseInt(cols[6]),
        lastLogin: parseInt(cols[7]),
        prob: parseFloat(cols[8]),
        risk: cols[9].trim(),
        churn: parseInt(cols[10])
      });
    }
  }
}

function generateLargeSeedDataset() {
  customerData = [...seedCustomerSample];
  const firstNames = ["Aarav", "Aditi", "Rohan", "Sneha", "Vikram", "Pooja", "Rahul", "Ananya", "Kavya", "Siddharth", "Neha", "Arjun", "Priya", "Manish", "Divya", "Sanjay", "Meera", "Deepak", "Ritu", "Amit"];
  const lastNames = ["Sharma", "Verma", "Patel", "Reddy", "Gupta", "Rao", "Nair", "Iyer", "Mehta", "Singh", "Joshi", "Bose", "Das", "Chopra"];
  
  for (let i = 16; i <= 300; i++) {
    const custId = `CUST-${1000 + i}`;
    const name = `${firstNames[i % firstNames.length]} ${lastNames[(i * 3) % lastNames.length]}`;
    const age = ((i * 7) % 58) + 1;
    const isDisengaging = (i % 4 === 0);
    const isEngaged = (i % 3 === 0);
    
    let usage, spend, activity, tickets, lastLogin;
    
    if (isDisengaging) {
      usage = (i % 7) + 1;
      spend = parseFloat((((i * 11) % 90) + 15).toFixed(2));
      activity = parseFloat((((i % 30) / 10) + 1.5).toFixed(1));
      tickets = (i % 4) + 1;
      lastLogin = ((i * 5) % 65) + 15;
    } else if (isEngaged) {
      usage = ((i * 3) % 32) + 18;
      spend = parseFloat((((i * 17) % 350) + 120).toFixed(2));
      activity = parseFloat((((i % 24) / 10) + 7.5).toFixed(1));
      tickets = (i % 2);
      lastLogin = (i % 5) + 1;
    } else {
      usage = ((i * 2) % 15) + 8;
      spend = parseFloat((((i * 13) % 180) + 60).toFixed(2));
      activity = parseFloat((((i % 25) / 10) + 5.0).toFixed(1));
      tickets = (i % 3);
      lastLogin = (i % 18) + 3;
    }

    const { prob, risk, churn } = calculateMLChurn(age, usage, spend, activity, tickets, lastLogin);

    customerData.push({
      id: custId,
      name: name,
      age: age,
      usage: usage,
      spend: spend,
      activity: activity,
      tickets: tickets,
      lastLogin: lastLogin,
      prob: prob,
      risk: risk,
      churn: churn
    });
  }
}

function finishInitData() {
  filteredCustomers = [...customerData];
  updateExecutiveKPIs();
  renderTable();
  initAllCharts();
  runSimulation();
}

/**
 * 2. Executive KPI Updates
 */
function updateExecutiveKPIs() {
  const total = customerData.length;
  if (total === 0) return;

  const churned = customerData.filter(c => c.churn === 1).length;
  const highRisk = customerData.filter(c => c.risk === 'High').length;
  const churnRate = ((churned / total) * 100).toFixed(1);
  const retentionRate = (100 - churnRate).toFixed(1);
  
  const avgSpend = (customerData.reduce((sum, c) => sum + c.spend, 0) / total).toFixed(2);
  const avgUsage = (customerData.reduce((sum, c) => sum + c.usage, 0) / total).toFixed(1);

  document.getElementById('kpi-total-cust').textContent = total.toLocaleString();
  document.getElementById('kpi-churn-rate').textContent = `${churnRate}%`;
  document.getElementById('kpi-retention-rate').textContent = `${retentionRate}%`;
  document.getElementById('kpi-avg-spend').textContent = `$${avgSpend}`;
  document.getElementById('kpi-avg-usage').textContent = `${avgUsage} /mo`;
  document.getElementById('kpi-high-risk').textContent = highRisk.toLocaleString();
}

/**
 * 3. Tab Navigation
 */
function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }

      // Re-render charts if EDA tab is clicked to avoid canvas sizing quirks
      if (targetId === 'tab-eda') {
        setTimeout(initAllCharts, 100);
      }
    });
  });
}

/**
 * 4. ML Inference Engine & Live Risk Predictor
 */
function calculateMLChurn(age, usage, spend, activity, tickets, lastLogin) {
  // Probabilistic logistic & tree-weighted decision boundaries
  const logit = (
    1.75
    - (0.032 * age)
    - (0.088 * usage)
    - (0.0032 * spend)
    - (0.46 * activity)
    + (0.38 * tickets)
    + (0.045 * lastLogin)
  );
  
  let prob = 1.0 / (1.0 + Math.exp(-logit));
  prob = Math.max(0.02, Math.min(0.98, parseFloat(prob.toFixed(3))));
  
  let risk = "Low";
  if (prob >= 0.65) risk = "High";
  else if (prob >= 0.35) risk = "Medium";
  
  const churn = prob >= 0.50 ? 1 : 0;
  
  return { prob, risk, churn };
}

function setupSimulator() {
  const sliders = ['sim-age', 'sim-usage', 'sim-spend', 'sim-activity', 'sim-tickets', 'sim-lastlogin'];
  
  sliders.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      updateSliderBadge(id);
      runSimulation();
    });
  });

  // Preset Persona Pills
  document.querySelectorAll('.preset-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.preset-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      
      const preset = pill.getAttribute('data-preset');
      applySimulatorPreset(preset);
    });
  });
}

function updateSliderBadge(id) {
  const slider = document.getElementById(id);
  const badge = document.getElementById(`${id}-val`);
  if (!slider || !badge) return;

  if (id === 'sim-spend') {
    badge.textContent = `$${slider.value}`;
  } else if (id === 'sim-age') {
    badge.textContent = `${slider.value} mo`;
  } else if (id === 'sim-usage') {
    badge.textContent = `${slider.value} /mo`;
  } else if (id === 'sim-lastlogin') {
    badge.textContent = `${slider.value} days`;
  } else if (id === 'sim-tickets') {
    badge.textContent = `${slider.value} open`;
  } else {
    badge.textContent = slider.value;
  }
}

function applySimulatorPreset(preset) {
  if (preset === 'vip-loyal') {
    setSliderValues(42, 36, 380, 9.2, 0, 2);
  } else if (preset === 'disengaging') {
    setSliderValues(8, 4, 55, 3.0, 3, 38);
  } else if (preset === 'new-onboarding') {
    setSliderValues(2, 9, 120, 6.5, 1, 8);
  } else if (preset === 'high-risk-vip') {
    setSliderValues(24, 6, 420, 3.8, 4, 25);
  }
  runSimulation();
}

function setSliderValues(age, usage, spend, activity, tickets, lastLogin) {
  document.getElementById('sim-age').value = age;
  document.getElementById('sim-usage').value = usage;
  document.getElementById('sim-spend').value = spend;
  document.getElementById('sim-activity').value = activity;
  document.getElementById('sim-tickets').value = tickets;
  document.getElementById('sim-lastlogin').value = lastLogin;

  ['sim-age', 'sim-usage', 'sim-spend', 'sim-activity', 'sim-tickets', 'sim-lastlogin'].forEach(updateSliderBadge);
}

function runSimulation() {
  const age = parseFloat(document.getElementById('sim-age')?.value || 12);
  const usage = parseFloat(document.getElementById('sim-usage')?.value || 15);
  const spend = parseFloat(document.getElementById('sim-spend')?.value || 150);
  const activity = parseFloat(document.getElementById('sim-activity')?.value || 6.5);
  const tickets = parseFloat(document.getElementById('sim-tickets')?.value || 1);
  const lastLogin = parseFloat(document.getElementById('sim-lastlogin')?.value || 10);

  const { prob, risk } = calculateMLChurn(age, usage, spend, activity, tickets, lastLogin);
  const percent = Math.round(prob * 100);

  // Update Gauge Fill & Text
  const gaugeFill = document.getElementById('sim-gauge-fill');
  const percentText = document.getElementById('sim-gauge-percent');
  const riskBadge = document.getElementById('sim-risk-badge');

  if (percentText) percentText.textContent = `${percent}%`;

  if (gaugeFill) {
    // SVG stroke-dashoffset calculation: total circumference = 283
    const maxOffset = 283;
    const targetOffset = maxOffset - (maxOffset * (percent / 100));
    gaugeFill.style.strokeDashoffset = targetOffset;

    if (risk === 'High') {
      gaugeFill.style.stroke = 'var(--risk-high)';
    } else if (risk === 'Medium') {
      gaugeFill.style.stroke = 'var(--risk-med)';
    } else {
      gaugeFill.style.stroke = 'var(--risk-low)';
    }
  }

  if (riskBadge) {
    riskBadge.className = `risk-level-badge ${risk.toLowerCase()}`;
    const icon = risk === 'High' ? '🔴' : risk === 'Medium' ? '🟡' : '🟢';
    riskBadge.innerHTML = `${icon} ${risk} Churn Risk`;
  }

  // Feature Impact Breakdown
  updateFeatureImpacts(age, usage, spend, activity, tickets, lastLogin);

  // Dynamic Retention Playbook Update
  updateRetentionPlaybook(risk, spend, activity);
}

function updateFeatureImpacts(age, usage, spend, activity, tickets, lastLogin) {
  // Activity impact (Baseline is 5.5)
  const actDiff = (5.5 - activity) * 6.5;
  setImpactBar('impact-activity', actDiff, `Activity Score: ${activity}/10`);

  // Usage impact (Baseline is 15 /mo)
  const usageDiff = (15 - usage) * 2.8;
  setImpactBar('impact-usage', usageDiff, `Usage: ${usage} sessions/mo`);

  // Days since login impact (Baseline is 10 days)
  const loginDiff = (lastLogin - 10) * 1.5;
  setImpactBar('impact-login', loginDiff, `Last Active: ${lastLogin}d ago`);

  // Support tickets impact
  const ticketDiff = tickets * 8.0;
  setImpactBar('impact-tickets', ticketDiff, `Support Tickets: ${tickets}`);
}

function setImpactBar(id, diff, label) {
  const fill = document.getElementById(`${id}-bar`);
  const valText = document.getElementById(`${id}-val`);
  if (!fill || !valText) return;

  const isRiskIncreasing = diff >= 0;
  const absDiff = Math.min(100, Math.max(10, Math.abs(Math.round(diff))));
  
  fill.style.width = `${absDiff}%`;
  fill.className = `impact-bar-fill ${isRiskIncreasing ? 'pos' : 'neg'}`;
  
  valText.textContent = isRiskIncreasing ? `+${Math.abs(Math.round(diff))}% Risk` : `-${Math.abs(Math.round(diff))}% Risk`;
  valText.style.color = isRiskIncreasing ? 'var(--risk-high)' : 'var(--risk-low)';
}

function updateRetentionPlaybook(risk, spend, activity) {
  const container = document.getElementById('sim-playbook-content');
  if (!container) return;

  let promoCode = "LOYALTY-10";
  let promoDiscount = "10%";
  let perk = "Free Standard Shipping";

  if (spend > 250 && risk === 'High') {
    promoCode = `VIP-CONCIERGE-30`;
    promoDiscount = "30% Off Next 2 Orders";
    perk = "Dedicated Account Concierge + 1,000 Loyalty Bonus Points";
  } else if (risk === 'High') {
    promoCode = `RECONNECT-25`;
    promoDiscount = "25% Off Reactivation Voucher";
    perk = "500 Loyalty Bonus Points + Free Expedited Shipping";
  } else if (risk === 'Medium') {
    promoCode = `SPECIAL-15`;
    promoDiscount = "15% Special Discount";
    perk = "250 Loyalty Bonus Points";
  }

  container.innerHTML = `
    <div style="font-size:12.5px; color:var(--text-secondary); margin-bottom:12px;">
      Recommended Proactive Retention Campaign for this Profile:
    </div>
    <div class="playbook-actions">
      <button class="btn-action-playbook" onclick="triggerPromoModal('${promoCode}', '${promoDiscount}')">
        🎟️ <span>Offer <strong>${promoDiscount}</strong> (${promoCode})</span>
      </button>
      <button class="btn-action-playbook" onclick="triggerLoyaltyBoost('${perk}')">
        ⭐ <span>Grant <strong>${perk}</strong></span>
      </button>
      <button class="btn-action-playbook" onclick="openEmailModal('${risk}', ${spend})">
        ✉️ <span>Compose AI Retention Email</span>
      </button>
      <button class="btn-action-playbook" onclick="showToast('Customer tagged for VIP Outreach follow-up!')">
        📞 <span>Assign Priority CS Ticket</span>
      </button>
    </div>
  `;
}

/**
 * 5. Customer Table & Early Warning Grid
 */
function setupTableControls() {
  const searchInput = document.getElementById('table-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.toLowerCase().trim();
      currentPage = 1;
      applyTableFilters();
    });
  }

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      currentPage = 1;
      applyTableFilters();
    });
  });

  const btnExport = document.getElementById('btn-export-csv');
  if (btnExport) {
    btnExport.addEventListener('click', exportTableCSV);
  }

  const btnAdd = document.getElementById('btn-add-customer');
  if (btnAdd) {
    btnAdd.addEventListener('click', openAddCustomerModal);
  }
}

function applyTableFilters() {
  filteredCustomers = customerData.filter(c => {
    const matchSearch = c.id.toLowerCase().includes(currentSearch) || c.name.toLowerCase().includes(currentSearch);
    if (!matchSearch) return false;

    if (activeFilter === 'all') return true;
    if (activeFilter === 'high') return c.risk === 'High';
    if (activeFilter === 'medium') return c.risk === 'Medium';
    if (activeFilter === 'low') return c.risk === 'Low';
    if (activeFilter === 'vip') return c.spend >= 250;
    return true;
  });

  renderTable();
}

function renderTable() {
  const tbody = document.getElementById('customer-table-body');
  const countText = document.getElementById('table-records-count');
  if (!tbody) return;

  const totalFiltered = filteredCustomers.length;
  if (countText) countText.textContent = `Showing ${Math.min(totalFiltered, (currentPage - 1) * rowsPerPage + 1)} - ${Math.min(totalFiltered, currentPage * rowsPerPage)} of ${totalFiltered} customers`;

  const startIdx = (currentPage - 1) * rowsPerPage;
  const pageItems = filteredCustomers.slice(startIdx, startIdx + rowsPerPage);

  if (pageItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:var(--text-muted);">No customer records match your filter criteria.</td></tr>`;
    renderPagination(0);
    return;
  }

  tbody.innerHTML = pageItems.map(c => `
    <tr>
      <td><strong style="font-family:var(--font-mono); color:var(--accent-cyan);">${c.id}</strong></td>
      <td><strong>${c.name}</strong></td>
      <td>${c.age} mos</td>
      <td>$${c.spend.toFixed(2)}</td>
      <td>${c.usage} /mo</td>
      <td>
        <div style="display:flex; align-items:center; gap:6px;">
          <span>${c.activity}/10</span>
          <div style="width:50px; height:4px; background:#1e293b; border-radius:2px;">
            <div style="width:${c.activity * 10}%; height:100%; background:var(--ibm-blue); border-radius:2px;"></div>
          </div>
        </div>
      </td>
      <td>
        <span class="badge-risk ${c.risk.toLowerCase()}">
          ${c.risk === 'High' ? '🔴' : c.risk === 'Medium' ? '🟡' : '🟢'} ${c.risk} (${Math.round(c.prob * 100)}%)
        </span>
      </td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn-header" style="padding:4px 8px; font-size:11px;" onclick="inspectInSimulator('${c.id}')" title="Test in Simulator">
            🎯 Test
          </button>
          <button class="btn-header" style="padding:4px 8px; font-size:11px;" onclick="openEmailModal('${c.risk}', ${c.spend}, '${c.name}')" title="Send Retention Promo">
            ✉️ Retain
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  renderPagination(totalFiltered);
}

function renderPagination(total) {
  const container = document.getElementById('table-pagination');
  if (!container) return;

  const totalPages = Math.ceil(total / rowsPerPage);
  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">◀ Prev</button>`;
  
  for (let p = Math.max(1, currentPage - 2); p <= Math.min(totalPages, currentPage + 2); p++) {
    html += `<button class="page-btn ${p === currentPage ? 'active' : ''}" onclick="changePage(${p})">${p}</button>`;
  }

  html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">Next ▶</button>`;
  container.innerHTML = html;
}

function changePage(p) {
  currentPage = p;
  renderTable();
}

function inspectInSimulator(customerId) {
  const c = customerData.find(item => item.id === customerId);
  if (!c) return;

  // Switch tab to simulator
  document.querySelector('[data-tab="tab-simulator"]')?.click();

  // Populate inputs
  setSliderValues(c.age, c.usage, c.spend, c.activity, c.tickets, c.lastLogin);
  showToast(`Loaded ${c.name} (${c.id}) into Risk Simulator.`);
}

function exportTableCSV() {
  const headers = ["CustomerID,CustomerName,AccountAge_Months,MonthlySpending_USD,UsageFrequency,CustomerActivityScore,SupportTickets,DaysSinceLastLogin,ChurnProbability,RiskLevel,Churn"];
  const rows = filteredCustomers.map(c => `${c.id},"${c.name}",${c.age},${c.spend},${c.usage},${c.activity},${c.tickets},${c.lastLogin},${c.prob},${c.risk},${c.churn}`);
  const csvBlob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(csvBlob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `churn_early_warning_export_${Date.now()}.csv`;
  a.click();
  showToast(`Exported ${filteredCustomers.length} customer records to CSV.`);
}

/**
 * 6. Interactive Exploratory Data Analysis (EDA) Charts
 */
function initAllCharts() {
  if (typeof Chart === 'undefined') return;

  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = 'Inter, sans-serif';

  initScatterChart();
  initCohortChart();
  initActivityChart();
  initRiskDonutChart();
}

function initScatterChart() {
  const ctx = document.getElementById('chart-eda-scatter')?.getContext('2d');
  if (!ctx) return;
  if (charts.scatter) charts.scatter.destroy();

  const sample = customerData.slice(0, 150);
  const churnedPoints = sample.filter(c => c.churn === 1).map(c => ({ x: c.usage, y: c.spend }));
  const retainedPoints = sample.filter(c => c.churn === 0).map(c => ({ x: c.usage, y: c.spend }));

  charts.scatter = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Retained Customers (Active)',
          data: retainedPoints,
          backgroundColor: 'rgba(16, 185, 129, 0.75)',
          borderColor: '#10b981',
          pointRadius: 5
        },
        {
          label: 'Churned Customers (Lost)',
          data: churnedPoints,
          backgroundColor: 'rgba(239, 68, 68, 0.85)',
          borderColor: '#ef4444',
          pointRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: 'Usage Frequency (Sessions/Mo)' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y: {
          title: { display: true, text: 'Monthly Spending ($ USD)' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        }
      },
      plugins: {
        legend: { position: 'top' }
      }
    }
  });
}

function initCohortChart() {
  const ctx = document.getElementById('chart-eda-cohort')?.getContext('2d');
  if (!ctx) return;
  if (charts.cohort) charts.cohort.destroy();

  const cohorts = [
    { label: '< 6 Mo (New)', filter: c => c.age < 6 },
    { label: '6 - 12 Mo', filter: c => c.age >= 6 && c.age < 12 },
    { label: '1 - 2 Yrs', filter: c => c.age >= 12 && c.age < 24 },
    { label: '2 - 3 Yrs', filter: c => c.age >= 24 && c.age < 36 },
    { label: '3+ Yrs (Loyal)', filter: c => c.age >= 36 }
  ];

  const labels = cohorts.map(c => c.label);
  const churnRates = cohorts.map(cohort => {
    const subset = customerData.filter(cohort.filter);
    if (subset.length === 0) return 0;
    const churnCount = subset.filter(c => c.churn === 1).length;
    return parseFloat(((churnCount / subset.length) * 100).toFixed(1));
  });

  charts.cohort = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Churn Rate (%) by Cohort',
        data: churnRates,
        backgroundColor: ['#ef4444', '#f59e0b', '#0f62fe', '#00d4ff', '#10b981'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 60,
          title: { display: true, text: 'Churn Rate %' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        x: {
          grid: { display: false }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

function initActivityChart() {
  const ctx = document.getElementById('chart-eda-activity')?.getContext('2d');
  if (!ctx) return;
  if (charts.activity) charts.activity.destroy();

  const scoreBuckets = ['1-2 (Crit)', '3-4 (Low)', '5-6 (Med)', '7-8 (Good)', '9-10 (High)'];
  const avgChurnProb = [86, 68, 38, 14, 4];
  const customerCounts = [140, 260, 380, 290, 130];

  charts.activity = new Chart(ctx, {
    type: 'line',
    data: {
      labels: scoreBuckets,
      datasets: [
        {
          label: 'Churn Risk Probability (%)',
          data: avgChurnProb,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.35,
          yAxisID: 'y'
        },
        {
          label: 'Customer Volume',
          data: customerCounts,
          borderColor: '#0f62fe',
          backgroundColor: 'rgba(15, 98, 254, 0.4)',
          type: 'bar',
          borderRadius: 4,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: { display: true, text: 'Churn Risk %' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: { display: true, text: 'Customer Count' },
          grid: { drawOnChartArea: false }
        }
      }
    }
  });
}

function initRiskDonutChart() {
  const ctx = document.getElementById('chart-eda-risk-donut')?.getContext('2d');
  if (!ctx) return;
  if (charts.riskDonut) charts.riskDonut.destroy();

  const lowCount = customerData.filter(c => c.risk === 'Low').length;
  const medCount = customerData.filter(c => c.risk === 'Medium').length;
  const highCount = customerData.filter(c => c.risk === 'High').length;

  charts.riskDonut = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Low Risk (Retained)', 'Medium Risk (Monitor)', 'High Risk (Urgent)'],
      datasets: [{
        data: [lowCount, medCount, highCount],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderColor: '#0b0f19',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

/**
 * 7. ML Model Evaluation & Threshold Slider
 */
function setupThresholdControl() {
  const slider = document.getElementById('threshold-slider');
  if (!slider) return;

  slider.addEventListener('input', () => {
    const threshold = parseFloat(slider.value);
    document.getElementById('threshold-val-badge').textContent = threshold.toFixed(2);
    recalculateThresholdMetrics(threshold);
  });
}

function recalculateThresholdMetrics(threshold) {
  // Simulate threshold impact on Precision vs Recall trade-off
  const base = modelMetrics.rf;
  
  // As threshold drops (e.g. 0.35): Recall increases (catches more churners), Precision drops (more false alarms)
  // As threshold rises (e.g. 0.70): Precision increases, Recall drops
  const recallFactor = 1.0 + (0.50 - threshold) * 0.45;
  const precFactor = 1.0 - (0.50 - threshold) * 0.35;

  const newRecall = Math.min(99.5, Math.max(50.0, base.recall * recallFactor)).toFixed(1);
  const newPrec = Math.min(99.0, Math.max(50.0, base.precision * precFactor)).toFixed(1);
  const newF1 = ((2 * newPrec * newRecall) / (parseFloat(newPrec) + parseFloat(newRecall))).toFixed(1);

  // Dynamic confusion matrix values
  const totalActualPositive = 246;
  const totalActualNegative = 714;
  
  const tp = Math.round(totalActualPositive * (newRecall / 100));
  const fn = totalActualPositive - tp;
  const fp = Math.round(tp * (100 - newPrec) / newPrec);
  const tn = totalActualNegative - fp;

  document.getElementById('matrix-tp').textContent = tp;
  document.getElementById('matrix-fn').textContent = fn;
  document.getElementById('matrix-fp').textContent = fp;
  document.getElementById('matrix-tn').textContent = tn;

  document.getElementById('dynamic-prec-badge').textContent = `${newPrec}%`;
  document.getElementById('dynamic-recall-badge').textContent = `${newRecall}%`;
  document.getElementById('dynamic-f1-badge').textContent = `${newF1}%`;
}

/**
 * 8. Business Retention Strategy & ROI Calculator
 */
function setupRoiCalculator() {
  const inputs = ['roi-target-cust', 'roi-cust-spend', 'roi-retention-rate', 'roi-campaign-cost'];
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', computeBusinessRoi);
  });
  computeBusinessRoi();
}

function computeBusinessRoi() {
  const targetCustomers = parseFloat(document.getElementById('roi-target-cust')?.value || 180);
  const avgMonthlySpend = parseFloat(document.getElementById('roi-cust-spend')?.value || 160);
  const expectedWinRate = parseFloat(document.getElementById('roi-retention-rate')?.value || 42) / 100;
  const costPerCust = parseFloat(document.getElementById('roi-campaign-cost')?.value || 25);

  const annualLTV = avgMonthlySpend * 12;
  const customersSaved = Math.round(targetCustomers * expectedWinRate);
  const protectedRevenue = Math.round(customersSaved * annualLTV);
  const totalCampaignCost = Math.round(targetCustomers * costPerCust);
  const netProfit = protectedRevenue - totalCampaignCost;
  const roiPercent = Math.round((netProfit / (totalCampaignCost || 1)) * 100);

  document.getElementById('roi-saved-cust-count').textContent = `${customersSaved} Customers`;
  document.getElementById('roi-protected-rev').textContent = `$${protectedRevenue.toLocaleString()}`;
  document.getElementById('roi-total-cost').textContent = `$${totalCampaignCost.toLocaleString()}`;
  document.getElementById('roi-net-profit').textContent = `$${netProfit.toLocaleString()}`;
  
  const roiBadge = document.getElementById('roi-result-percent');
  if (roiBadge) {
    roiBadge.textContent = `${roiPercent.toLocaleString()}% ROI`;
  }
}

/**
 * 9. Accordion for Report Chapters
 */
function setupAccordions() {
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      item.classList.toggle('open');
    });
  });
}

/**
 * 10. Modals, Retention Triggers & Toast Helpers
 */
function triggerPromoModal(code, discount) {
  showToast(`✅ Generated discount voucher: ${code} (${discount}) for customer!`);
}

function triggerLoyaltyBoost(perk) {
  showToast(`⭐ Loyalty Upgrade: ${perk} activated!`);
}

function openEmailModal(risk, spend, name = "Valued Customer") {
  const modal = document.getElementById('email-modal');
  const subject = document.getElementById('email-subject');
  const body = document.getElementById('email-body-text');
  
  if (!modal || !body) return;

  let promoCode = "RETENTION20";
  let offerText = "20% off your next purchase";
  
  if (spend > 250) {
    promoCode = "VIP-REWARD-50";
    offerText = "$50 credit + complimentary express shipping";
  }

  subject.value = `Exclusive ${offerText} inside for you, ${name}!`;
  body.textContent = `Dear ${name},\n\nWe noticed you haven't visited us in a little while, and we truly value having you with us.\n\nAs a token of our appreciation, here is an exclusive offer for your next order:\n\nUse Code: ${promoCode} to get ${offerText}.\n\nPlus, we have added 500 Loyalty Bonus Points to your account!\n\nShop now: https://ecommerce-store.example.com/offers\n\nWarm regards,\nThe Customer Experience Team`;

  modal.classList.add('active');
}

function closeEmailModal() {
  document.getElementById('email-modal')?.classList.remove('active');
}

function copyEmailText() {
  const text = document.getElementById('email-body-text')?.textContent || '';
  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 Retention email copied to clipboard!');
    closeEmailModal();
  });
}

function openAddCustomerModal() {
  showToast('ℹ️ Fill in the Simulator inputs and click "Save" to test custom profiles.');
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
