const STORAGE_KEY = 'financas_facil_v1';
const THEME_KEY = 'financas_facil_theme';

const CATEGORIES = {
  expense: [
    { id: 'moradia', label: 'Moradia', color: '#0f766e' },
    { id: 'alimentacao', label: 'Alimentação', color: '#2563eb' },
    { id: 'transporte', label: 'Transporte', color: '#d97706' },
    { id: 'saude', label: 'Saúde', color: '#dc2626' },
    { id: 'lazer', label: 'Lazer', color: '#7c3aed' },
    { id: 'educacao', label: 'Educação', color: '#0891b2' },
    { id: 'assinaturas', label: 'Assinaturas', color: '#db2777' },
    { id: 'outros_desp', label: 'Outros', color: '#64748b' },
  ],
  income: [
    { id: 'salario', label: 'Salário', color: '#15803d' },
    { id: 'freelance', label: 'Freelance', color: '#0d9488' },
    { id: 'investimentos', label: 'Investimentos', color: '#2563eb' },
    { id: 'reembolso', label: 'Reembolso', color: '#ca8a04' },
    { id: 'outros_rec', label: 'Outras receitas', color: '#64748b' },
  ],
};

const ALL_CATEGORIES = [...CATEGORIES.expense, ...CATEGORIES.income];
const CATEGORY_MAP = new Map(ALL_CATEGORIES.map((c) => [c.id, c]));

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthLabelFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const shortMonthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
  timeZone: 'UTC',
});

/** @type {{ transactions: Array<{id: string, type: 'income'|'expense', description: string, amountCents: number, category: string, date: string, notes?: string}>, monthlyBudgetCents: number }} */
let state = loadState();
let currentMonth = getTodayISO().slice(0, 7); // YYYY-MM
let toastTimer = null;

// DOM Elements
const monthPicker = document.getElementById('month-picker');
const prevMonthBtn = document.getElementById('prev-month-btn');
const nextMonthBtn = document.getElementById('next-month-btn');
const currentMonthLabel = document.getElementById('current-month-label');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeLabel = document.getElementById('theme-label');
const appMenuBtn = document.getElementById('app-menu-btn');
const appMenu = document.getElementById('app-menu');

const kpiBalance = document.getElementById('kpi-balance');
const balanceBadge = document.getElementById('balance-badge');
const kpiSavingsRate = document.getElementById('kpi-savings-rate');
const kpiIncome = document.getElementById('kpi-income');
const kpiIncomeCount = document.getElementById('kpi-income-count');
const kpiExpense = document.getElementById('kpi-expense');
const kpiExpenseCount = document.getElementById('kpi-expense-count');
const kpiBudget = document.getElementById('kpi-budget');
const budgetProgressBar = document.getElementById('budget-progress-bar');
const kpiBudgetStatus = document.getElementById('kpi-budget-status');

const categoryDonut = document.getElementById('category-donut');
const donutTotal = document.getElementById('donut-total');
const categoryLegend = document.getElementById('category-legend');
const historyChart = document.getElementById('history-chart');

const filterForm = document.getElementById('filter-form');
const searchInput = document.getElementById('search-input');
const typeFilter = document.getElementById('type-filter');
const categoryFilter = document.getElementById('category-filter');
const sortFilter = document.getElementById('sort-filter');

const transactionsTbody = document.getElementById('transactions-tbody');
const transactionsTable = document.getElementById('transactions-table');
const transactionsSummary = document.getElementById('transactions-summary');
const emptyState = document.getElementById('empty-state');
const liveStatus = document.getElementById('live-status');

// Dialogs & Forms
const txDialog = document.getElementById('transaction-dialog');
const txDialogTitle = document.getElementById('tx-dialog-title');
const txForm = document.getElementById('transaction-form');
const txIdInput = document.getElementById('tx-id');
const txDescInput = document.getElementById('tx-description');
const txAmountInput = document.getElementById('tx-amount');
const txDateInput = document.getElementById('tx-date');
const txCategorySelect = document.getElementById('tx-category');
const txNotesInput = document.getElementById('tx-notes');
const txCancelBtn = document.getElementById('tx-cancel-btn');

const budgetDialog = document.getElementById('budget-dialog');
const budgetForm = document.getElementById('budget-form');
const budgetAmountInput = document.getElementById('budget-amount');
const budgetCancelBtn = document.getElementById('budget-cancel-btn');

const confirmDialog = document.getElementById('confirm-dialog');
const confirmTitle = document.getElementById('confirm-title');
const confirmMessage = document.getElementById('confirm-message');
const confirmOkBtn = document.getElementById('confirm-ok-btn');

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatBRL(cents) {
  return brlFormatter.format(cents / 100);
}

function parseBRLToCents(raw) {
  if (typeof raw !== 'string') return NaN;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/^R\$\s?/i, '');
  if (!cleaned) return NaN;
  // Support both "1.234,56" (pt-BR) and "1234.56"
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned;
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return NaN;
  return Math.round(num * 100);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { transactions: [], monthlyBudgetCents: 0 };
    const parsed = JSON.parse(raw);
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      monthlyBudgetCents: Number.isInteger(parsed.monthlyBudgetCents) ? parsed.monthlyBudgetCents : 0,
    };
  } catch {
    return { transactions: [], monthlyBudgetCents: 0 };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    announce('Não foi possível salvar no armazenamento local.');
  }
}

function announce(message) {
  liveStatus.textContent = message;
  liveStatus.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    liveStatus.classList.remove('visible');
  }, 3200);
}

function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function formatMonthTitle(ym) {
  const [y, m] = ym.split('-').map(Number);
  const label = monthLabelFormatter.format(new Date(Date.UTC(y, m - 1, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Theme management
function initTheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const getSystemScheme = () =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const applyThemeMeta = () => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      meta.content = stored === 'light' || stored === 'dark' ? stored : 'light dark';
    } catch {
      meta.content = 'light dark';
    }
  };

  themeToggleBtn.addEventListener('click', () => {
    let stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      stored = null;
    }
    const system = getSystemScheme();
    const currentRendered = stored === 'light' || stored === 'dark' ? stored : system;
    const target = currentRendered === 'dark' ? 'light' : 'dark';

    try {
      if (target === system) {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, target);
      }
    } catch {
      // Ignore storage errors.
    }
    meta.content = target === system ? 'light dark' : target;
    updateThemeLabel();
    closeAppMenu();
    announce(`Tema alterado para ${target === 'dark' ? 'escuro' : 'claro'}.`);
  });

  const updateThemeLabel = () => {
    let stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      stored = null;
    }
    const current = stored === 'light' || stored === 'dark' ? stored : getSystemScheme();
    themeLabel.textContent = current === 'dark' ? 'Tema: Escuro (mudar)' : 'Tema: Claro (mudar)';
  };

  updateThemeLabel();
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) {
      applyThemeMeta();
      updateThemeLabel();
    }
  });
}

function closeAppMenu() {
  if (appMenu && typeof appMenu.hidePopover === 'function' && appMenu.matches(':popover-open')) {
    appMenu.hidePopover();
  }
}

function setupAppMenu() {
  if (!appMenu || !appMenuBtn) return;

  appMenu.addEventListener('toggle', (e) => {
    if (e.newState !== 'open') return;
    const rect = appMenuBtn.getBoundingClientRect();
    const top = rect.bottom + 8;
    const right = Math.max(12, window.innerWidth - rect.right);
    appMenu.style.insetBlockStart = `${top}px`;
    appMenu.style.insetInlineEnd = `${right}px`;
  });

  document.getElementById('menu-budget-btn')?.addEventListener('click', () => {
    closeAppMenu();
    openBudgetDialog();
  });
}

// Light-dismiss fallback for browsers without native <dialog closedby="any">
function setupDialogLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close('cancel');
    });
  }
}

function populateCategoryFilter() {
  const current = categoryFilter.value;
  categoryFilter.replaceChildren();
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = 'Todas';
  categoryFilter.appendChild(allOpt);

  for (const cat of ALL_CATEGORIES) {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.label;
    categoryFilter.appendChild(opt);
  }
  categoryFilter.value = CATEGORY_MAP.has(current) ? current : 'all';
}

function populateTxCategories(type, selectedId = '') {
  const list = CATEGORIES[type] || CATEGORIES.expense;
  txCategorySelect.replaceChildren();
  for (const cat of list) {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.label;
    txCategorySelect.appendChild(opt);
  }
  if (selectedId && list.some((c) => c.id === selectedId)) {
    txCategorySelect.value = selectedId;
  }
}

function clearTxValidation() {
  for (const [inputId, errId] of [
    ['tx-description', 'tx-description-err'],
    ['tx-amount', 'tx-amount-err'],
    ['tx-date', 'tx-date-err'],
    ['tx-category', 'tx-category-err'],
  ]) {
    const el = document.getElementById(inputId);
    const err = document.getElementById(errId);
    el.removeAttribute('aria-invalid');
    err.textContent = '';
  }
}

function openTxDialog(tx = null) {
  clearTxValidation();
  if (tx) {
    txDialogTitle.textContent = 'Editar lançamento';
    txIdInput.value = tx.id;
    txForm.elements.type.value = tx.type;
    populateTxCategories(tx.type, tx.category);
    txDescInput.value = tx.description;
    txAmountInput.value = (tx.amountCents / 100).toFixed(2).replace('.', ',');
    txDateInput.value = tx.date;
    txNotesInput.value = tx.notes || '';
  } else {
    txDialogTitle.textContent = 'Novo lançamento';
    txIdInput.value = '';
    txForm.elements.type.value = 'expense';
    populateTxCategories('expense');
    txDescInput.value = '';
    txAmountInput.value = '';
    const today = getTodayISO();
    txDateInput.value = today.startsWith(currentMonth) ? today : `${currentMonth}-01`;
    txNotesInput.value = '';
  }
  txDialog.showModal();
}

function askConfirmation(title, message, okLabel = 'Confirmar') {
  return new Promise((resolve) => {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmOkBtn.textContent = okLabel;
    const onClose = () => {
      const result = confirmDialog.returnValue === 'confirm';
      confirmDialog.returnValue = '';
      confirmDialog.removeEventListener('close', onClose);
      resolve(result);
    };
    confirmDialog.addEventListener('close', onClose);
    confirmDialog.showModal();
  });
}

function render() {
  monthPicker.value = currentMonth;
  currentMonthLabel.textContent = formatMonthTitle(currentMonth);

  const monthTxs = state.transactions.filter((tx) => tx.date.startsWith(currentMonth));
  let incomeCents = 0;
  let incomeCount = 0;
  let expenseCents = 0;
  let expenseCount = 0;

  for (const tx of monthTxs) {
    if (tx.type === 'income') {
      incomeCents += tx.amountCents;
      incomeCount += 1;
    } else {
      expenseCents += tx.amountCents;
      expenseCount += 1;
    }
  }

  const balanceCents = incomeCents - expenseCents;
  kpiBalance.textContent = formatBRL(balanceCents);
  kpiIncome.textContent = formatBRL(incomeCents);
  kpiIncomeCount.textContent = `${incomeCount} ${incomeCount === 1 ? 'lançamento' : 'lançamentos'}`;
  kpiExpense.textContent = formatBRL(expenseCents);
  kpiExpenseCount.textContent = `${expenseCount} ${expenseCount === 1 ? 'lançamento' : 'lançamentos'}`;

  balanceBadge.className = 'kpi-badge';
  if (balanceCents > 0) {
    balanceBadge.textContent = 'Positivo';
    balanceBadge.classList.add('positive');
  } else if (balanceCents < 0) {
    balanceBadge.textContent = 'Negativo';
    balanceBadge.classList.add('negative');
  } else {
    balanceBadge.textContent = 'Neutro';
  }

  const savingsRate = incomeCents > 0 ? Math.round((balanceCents / incomeCents) * 100) : 0;
  kpiSavingsRate.textContent = `Taxa de economia: ${savingsRate}%`;

  // Budget KPI
  budgetProgressBar.className = 'progress-fill';
  if (state.monthlyBudgetCents > 0) {
    kpiBudget.textContent = formatBRL(state.monthlyBudgetCents);
    const pct = Math.round((expenseCents / state.monthlyBudgetCents) * 100);
    budgetProgressBar.style.inlineSize = `${Math.min(pct, 100)}%`;
    if (pct >= 100) {
      budgetProgressBar.classList.add('danger');
      kpiBudgetStatus.textContent = `Limite excedido (${pct}% utilizado).`;
    } else if (pct >= 80) {
      budgetProgressBar.classList.add('warning');
      kpiBudgetStatus.textContent = `Atenção: ${pct}% da meta utilizada.`;
    } else {
      kpiBudgetStatus.textContent = `${pct}% da meta utilizada (${formatBRL(state.monthlyBudgetCents - expenseCents)} disponíveis).`;
    }
  } else {
    kpiBudget.textContent = 'Sem meta';
    budgetProgressBar.style.inlineSize = '0%';
    kpiBudgetStatus.textContent = 'Defina um limite mensal para acompanhar.';
  }

  renderDonutChart(monthTxs, expenseCents);
  renderHistoryChart();
  renderTransactionsTable(monthTxs);
}

function renderDonutChart(monthTxs, totalExpenseCents) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const titleEl = categoryDonut.querySelector('title');
  categoryDonut.replaceChildren(titleEl);
  categoryLegend.replaceChildren();
  donutTotal.textContent = formatBRL(totalExpenseCents);

  if (totalExpenseCents === 0) {
    const bgCircle = document.createElementNS(svgNS, 'circle');
    bgCircle.setAttribute('cx', '100');
    bgCircle.setAttribute('cy', '100');
    bgCircle.setAttribute('r', '74');
    bgCircle.setAttribute('fill', 'none');
    bgCircle.setAttribute('stroke', 'var(--bg-subtle)');
    bgCircle.setAttribute('stroke-width', '26');
    categoryDonut.appendChild(bgCircle);

    const li = document.createElement('li');
    li.className = 'legend-item';
    li.textContent = 'Nenhuma despesa registrada neste mês.';
    categoryLegend.appendChild(li);
    return;
  }

  const byCategory = new Map();
  for (const tx of monthTxs) {
    if (tx.type !== 'expense') continue;
    byCategory.set(tx.category, (byCategory.get(tx.category) || 0) + tx.amountCents);
  }

  const sorted = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  for (const [catId, cents] of sorted) {
    const cat = CATEGORY_MAP.get(catId) || { label: catId, color: '#64748b' };
    const fraction = cents / totalExpenseCents;
    const dash = fraction * circumference;

    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', cat.color);
    circle.setAttribute('stroke-width', '26');
    circle.setAttribute('stroke-dasharray', `${dash} ${circumference - dash}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));
    circle.setAttribute('transform', 'rotate(-90 100 100)');
    categoryDonut.appendChild(circle);

    offset += dash;

    const li = document.createElement('li');
    li.className = 'legend-item';

    const left = document.createElement('span');
    left.className = 'legend-left';

    const swatch = document.createElement('span');
    swatch.className = 'legend-swatch';
    swatch.style.backgroundColor = cat.color;

    const name = document.createElement('span');
    name.className = 'legend-name';
    name.textContent = `${cat.label} (${Math.round(fraction * 100)}%)`;

    left.append(swatch, name);

    const right = document.createElement('span');
    right.className = 'legend-right';
    right.textContent = formatBRL(cents);

    li.append(left, right);
    categoryLegend.appendChild(li);
  }
}

function renderHistoryChart() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const titleEl = historyChart.querySelector('title');
  historyChart.replaceChildren(titleEl);

  const months = [];
  for (let i = -5; i <= 0; i += 1) {
    months.push(shiftMonth(currentMonth, i));
  }

  const series = months.map((ym) => {
    let inc = 0;
    let exp = 0;
    for (const tx of state.transactions) {
      if (!tx.date.startsWith(ym)) continue;
      if (tx.type === 'income') inc += tx.amountCents;
      else exp += tx.amountCents;
    }
    const [y, m] = ym.split('-').map(Number);
    const label = shortMonthFormatter.format(new Date(Date.UTC(y, m - 1, 1))).replace('.', '');
    return { ym, label: label.charAt(0).toUpperCase() + label.slice(1), inc, exp };
  });

  const maxCents = Math.max(10000, ...series.flatMap((s) => [s.inc, s.exp]));
  const chartBottom = 175;
  const chartHeight = 145;
  const groupWidth = 88;
  const startX = 22;

  // Baseline
  const baseline = document.createElementNS(svgNS, 'line');
  baseline.setAttribute('x1', '12');
  baseline.setAttribute('x2', '548');
  baseline.setAttribute('y1', String(chartBottom));
  baseline.setAttribute('y2', String(chartBottom));
  baseline.setAttribute('stroke', 'var(--border-color)');
  baseline.setAttribute('stroke-width', '1');
  historyChart.appendChild(baseline);

  series.forEach((item, idx) => {
    const gx = startX + idx * groupWidth;
    const incH = Math.max(item.inc > 0 ? 4 : 0, (item.inc / maxCents) * chartHeight);
    const expH = Math.max(item.exp > 0 ? 4 : 0, (item.exp / maxCents) * chartHeight);

    const incRect = document.createElementNS(svgNS, 'rect');
    incRect.setAttribute('x', String(gx));
    incRect.setAttribute('y', String(chartBottom - incH));
    incRect.setAttribute('width', '24');
    incRect.setAttribute('height', String(incH));
    incRect.setAttribute('rx', '4');
    incRect.setAttribute('fill', 'var(--income)');
    const incTitle = document.createElementNS(svgNS, 'title');
    incTitle.textContent = `${item.label}: Receitas ${formatBRL(item.inc)}`;
    incRect.appendChild(incTitle);

    const expRect = document.createElementNS(svgNS, 'rect');
    expRect.setAttribute('x', String(gx + 28));
    expRect.setAttribute('y', String(chartBottom - expH));
    expRect.setAttribute('width', '24');
    expRect.setAttribute('height', String(expH));
    expRect.setAttribute('rx', '4');
    expRect.setAttribute('fill', 'var(--expense)');
    const expTitle = document.createElementNS(svgNS, 'title');
    expTitle.textContent = `${item.label}: Despesas ${formatBRL(item.exp)}`;
    expRect.appendChild(expTitle);

    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', String(gx + 26));
    text.setAttribute('y', '196');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.setAttribute('font-weight', item.ym === currentMonth ? '700' : '500');
    text.setAttribute('fill', item.ym === currentMonth ? 'var(--text-primary)' : 'var(--text-secondary)');
    text.textContent = item.label;

    historyChart.append(incRect, expRect, text);
  });
}

function renderTransactionsTable(monthTxs) {
  const q = searchInput.value.trim().toLowerCase();
  const typeVal = typeFilter.value;
  const catVal = categoryFilter.value;
  const sortVal = sortFilter.value;

  const filtered = monthTxs.filter((tx) => {
    if (typeVal !== 'all' && tx.type !== typeVal) return false;
    if (catVal !== 'all' && tx.category !== catVal) return false;
    if (q) {
      const catLabel = (CATEGORY_MAP.get(tx.category)?.label || '').toLowerCase();
      const haystack = `${tx.description} ${tx.notes || ''} ${catLabel}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortVal === 'date-asc') return a.date.localeCompare(b.date);
    if (sortVal === 'amount-desc') return b.amountCents - a.amountCents;
    if (sortVal === 'amount-asc') return a.amountCents - b.amountCents;
    return b.date.localeCompare(a.date);
  });

  transactionsSummary.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro exibido' : 'registros exibidos'}`;
  transactionsTbody.replaceChildren();

  if (filtered.length === 0) {
    transactionsTable.hidden = true;
    emptyState.hidden = false;
    return;
  }

  transactionsTable.hidden = false;
  emptyState.hidden = true;

  for (const tx of filtered) {
    const tr = document.createElement('tr');
    const cat = CATEGORY_MAP.get(tx.category) || { label: tx.category };

    const thDesc = document.createElement('th');
    thDesc.scope = 'row';
    thDesc.textContent = tx.description;
    if (tx.notes) {
      const noteSpan = document.createElement('span');
      noteSpan.className = 'tx-notes-preview';
      noteSpan.textContent = tx.notes;
      thDesc.appendChild(noteSpan);
    }

    const tdCat = document.createElement('td');
    tdCat.dataset.label = 'Categoria';
    tdCat.textContent = cat.label;

    const tdDate = document.createElement('td');
    tdDate.dataset.label = 'Data';
    const [y, m, d] = tx.date.split('-').map(Number);
    tdDate.textContent = dateFormatter.format(new Date(Date.UTC(y, m - 1, d)));

    const tdType = document.createElement('td');
    tdType.dataset.label = 'Tipo';
    const badge = document.createElement('span');
    badge.className = `badge-type ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}`;
    badge.textContent = tx.type === 'income' ? '▲ Receita' : '▼ Despesa';
    tdType.appendChild(badge);

    const tdAmount = document.createElement('td');
    tdAmount.dataset.label = 'Valor';
    tdAmount.className = `col-amount ${tx.type === 'income' ? 'amount-income' : 'amount-expense'}`;
    tdAmount.textContent = `${tx.type === 'income' ? '+' : '-'} ${formatBRL(tx.amountCents)}`;

    const tdActions = document.createElement('td');
    tdActions.dataset.label = 'Ações';
    tdActions.className = 'col-actions';

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'row-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-secondary btn-sm';
    editBtn.textContent = 'Editar';
    editBtn.setAttribute('aria-label', `Editar ${tx.description}`);
    editBtn.addEventListener('click', () => openTxDialog(tx));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger-outline btn-sm';
    delBtn.textContent = 'Excluir';
    delBtn.setAttribute('aria-label', `Excluir ${tx.description}`);
    delBtn.addEventListener('click', async () => {
      const ok = await askConfirmation(
        'Excluir lançamento',
        `Deseja remover "${tx.description}" (${formatBRL(tx.amountCents)})?`,
        'Excluir'
      );
      if (!ok) return;
      state.transactions = state.transactions.filter((item) => item.id !== tx.id);
      saveState();
      render();
      announce('Lançamento excluído.');
    });

    actionsWrap.append(editBtn, delBtn);
    tdActions.appendChild(actionsWrap);
    tr.append(thDesc, tdCat, tdDate, tdType, tdAmount, tdActions);
    transactionsTbody.appendChild(tr);
  }
}

function loadDemoData() {
  const m0 = currentMonth;
  const m1 = shiftMonth(currentMonth, -1);
  const m2 = shiftMonth(currentMonth, -2);

  const demo = [
    { type: 'income', description: 'Salário mensal', amountCents: 580000, category: 'salario', date: `${m0}-05`, notes: 'Pagamento principal' },
    { type: 'income', description: 'Projeto freelance', amountCents: 125000, category: 'freelance', date: `${m0}-12`, notes: 'Consultoria web' },
    { type: 'expense', description: 'Aluguel e condomínio', amountCents: 185000, category: 'moradia', date: `${m0}-06` },
    { type: 'expense', description: 'Supermercado do mês', amountCents: 74250, category: 'alimentacao', date: `${m0}-08` },
    { type: 'expense', description: 'Transporte e combustível', amountCents: 31000, category: 'transporte', date: `${m0}-10` },
    { type: 'expense', description: 'Plano de saúde', amountCents: 42000, category: 'saude', date: `${m0}-11` },
    { type: 'expense', description: 'Streaming e internet', amountCents: 16990, category: 'assinaturas', date: `${m0}-14` },
    { type: 'expense', description: 'Jantar e cinema', amountCents: 21500, category: 'lazer', date: `${m0}-15` },

    { type: 'income', description: 'Salário mensal', amountCents: 580000, category: 'salario', date: `${m1}-05` },
    { type: 'expense', description: 'Aluguel e condomínio', amountCents: 185000, category: 'moradia', date: `${m1}-06` },
    { type: 'expense', description: 'Supermercado', amountCents: 68000, category: 'alimentacao', date: `${m1}-09` },
    { type: 'expense', description: 'Curso online', amountCents: 29900, category: 'educacao', date: `${m1}-18` },

    { type: 'income', description: 'Salário mensal', amountCents: 560000, category: 'salario', date: `${m2}-05` },
    { type: 'expense', description: 'Aluguel e condomínio', amountCents: 185000, category: 'moradia', date: `${m2}-06` },
    { type: 'expense', description: 'Compras e feira', amountCents: 61000, category: 'alimentacao', date: `${m2}-11` },
  ].map((item) => ({
    ...item,
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
  }));

  state.transactions = [...demo, ...state.transactions];
  if (state.monthlyBudgetCents === 0) {
    state.monthlyBudgetCents = 420000;
  }
  saveState();
  render();
  announce('Dados de exemplo carregados!');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const monthTxs = state.transactions.filter((tx) => tx.date.startsWith(currentMonth));
  if (monthTxs.length === 0) {
    announce('Não há lançamentos neste mês para exportar.');
    return;
  }
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor (R$)', 'Observação'],
    ...monthTxs.map((tx) => [
      tx.date,
      tx.type === 'income' ? 'Receita' : 'Despesa',
      CATEGORY_MAP.get(tx.category)?.label || tx.category,
      tx.description,
      (tx.amountCents / 100).toFixed(2).replace('.', ','),
      tx.notes || '',
    ]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(';')).join('\n');
  downloadFile(csv, `financas-${currentMonth}.csv`, 'text/csv;charset=utf-8;');
  announce('Arquivo CSV exportado.');
}

// Event Listeners
document.getElementById('new-transaction-btn').addEventListener('click', () => openTxDialog());
document.getElementById('empty-add-btn').addEventListener('click', () => openTxDialog());
document.getElementById('load-demo-btn').addEventListener('click', () => {
  closeAppMenu();
  loadDemoData();
});
document.getElementById('empty-demo-btn').addEventListener('click', loadDemoData);
document.getElementById('export-csv-btn').addEventListener('click', () => {
  closeAppMenu();
  exportCSV();
});

document.getElementById('export-json-btn').addEventListener('click', () => {
  closeAppMenu();
  downloadFile(JSON.stringify(state, null, 2), `financas-backup-${getTodayISO()}.json`, 'application/json');
  announce('Backup JSON exportado.');
});

document.getElementById('import-json-input').addEventListener('change', async (e) => {
  closeAppMenu();
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.transactions)) {
      throw new Error('Formato inválido');
    }
    state = {
      transactions: parsed.transactions.filter(
        (t) =>
          t &&
          typeof t.description === 'string' &&
          Number.isInteger(t.amountCents) &&
          (t.type === 'income' || t.type === 'expense') &&
          typeof t.date === 'string'
      ),
      monthlyBudgetCents: Number.isInteger(parsed.monthlyBudgetCents) ? parsed.monthlyBudgetCents : 0,
    };
    saveState();
    render();
    announce(`Backup importado (${state.transactions.length} lançamentos).`);
  } catch {
    announce('Arquivo JSON inválido. Verifique o formato do backup.');
  }
});

document.getElementById('clear-data-btn').addEventListener('click', async () => {
  closeAppMenu();
  if (state.transactions.length === 0 && state.monthlyBudgetCents === 0) {
    announce('Não há dados para limpar.');
    return;
  }
  const ok = await askConfirmation(
    'Limpar todos os dados',
    'Isso apagará permanentemente todos os lançamentos e a meta mensal salvos neste navegador.',
    'Limpar tudo'
  );
  if (!ok) return;
  state = { transactions: [], monthlyBudgetCents: 0 };
  saveState();
  render();
  announce('Todos os dados foram removidos.');
});

prevMonthBtn.addEventListener('click', () => {
  currentMonth = shiftMonth(currentMonth, -1);
  render();
});

nextMonthBtn.addEventListener('click', () => {
  currentMonth = shiftMonth(currentMonth, 1);
  render();
});

monthPicker.addEventListener('change', () => {
  if (monthPicker.value) {
    currentMonth = monthPicker.value;
    render();
  }
});

for (const el of [searchInput, typeFilter, categoryFilter, sortFilter]) {
  el.addEventListener('input', () => renderTransactionsTable(state.transactions.filter((t) => t.date.startsWith(currentMonth))));
  el.addEventListener('change', () => renderTransactionsTable(state.transactions.filter((t) => t.date.startsWith(currentMonth))));
}

filterForm.addEventListener('submit', (e) => e.preventDefault());

txForm.elements.type.forEach((radio) => {
  radio.addEventListener('change', (e) => {
    populateTxCategories(e.target.value);
  });
});

txCancelBtn.addEventListener('click', () => txDialog.close('cancel'));
budgetCancelBtn.addEventListener('click', () => budgetDialog.close('cancel'));

function openBudgetDialog() {
  document.getElementById('budget-err').textContent = '';
  budgetAmountInput.removeAttribute('aria-invalid');
  budgetAmountInput.value =
    state.monthlyBudgetCents > 0 ? (state.monthlyBudgetCents / 100).toFixed(2).replace('.', ',') : '';
  budgetDialog.showModal();
}

document.getElementById('edit-budget-btn').addEventListener('click', openBudgetDialog);

budgetForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = budgetAmountInput.value.trim();
  const errEl = document.getElementById('budget-err');
  if (!raw) {
    state.monthlyBudgetCents = 0;
    saveState();
    budgetDialog.close();
    render();
    announce('Meta mensal removida.');
    return;
  }
  const cents = parseBRLToCents(raw);
  if (Number.isNaN(cents)) {
    budgetAmountInput.setAttribute('aria-invalid', 'true');
    errEl.textContent = 'Informe um valor válido (ex.: 3500,00).';
    budgetAmountInput.focus();
    return;
  }
  state.monthlyBudgetCents = cents;
  saveState();
  budgetDialog.close();
  render();
  announce(cents === 0 ? 'Meta mensal removida.' : 'Meta mensal atualizada!');
});

txForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearTxValidation();

  const desc = txDescInput.value.trim();
  const amountCents = parseBRLToCents(txAmountInput.value);
  const date = txDateInput.value;
  const category = txCategorySelect.value;
  const type = txForm.elements.type.value;
  const notes = txNotesInput.value.trim();

  let firstInvalid = null;

  if (!desc) {
    txDescInput.setAttribute('aria-invalid', 'true');
    document.getElementById('tx-description-err').textContent = 'Informe uma descrição.';
    firstInvalid = firstInvalid || txDescInput;
  }
  if (Number.isNaN(amountCents) || amountCents <= 0) {
    txAmountInput.setAttribute('aria-invalid', 'true');
    document.getElementById('tx-amount-err').textContent = 'Informe um valor maior que zero.';
    firstInvalid = firstInvalid || txAmountInput;
  }
  if (!date) {
    txDateInput.setAttribute('aria-invalid', 'true');
    document.getElementById('tx-date-err').textContent = 'Selecione uma data.';
    firstInvalid = firstInvalid || txDateInput;
  }
  if (!category) {
    txCategorySelect.setAttribute('aria-invalid', 'true');
    document.getElementById('tx-category-err').textContent = 'Selecione uma categoria.';
    firstInvalid = firstInvalid || txCategorySelect;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const editingId = txIdInput.value;
  if (editingId) {
    const idx = state.transactions.findIndex((t) => t.id === editingId);
    if (idx !== -1) {
      state.transactions[idx] = { id: editingId, type, description: desc, amountCents, category, date, notes };
    }
    announce('Lançamento atualizado!');
  } else {
    state.transactions.push({
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      type,
      description: desc,
      amountCents,
      category,
      date,
      notes,
    });
    currentMonth = date.slice(0, 7);
    announce('Lançamento adicionado!');
  }

  saveState();
  txDialog.close();
  render();
});

// Initialize
initTheme();
setupAppMenu();
setupDialogLightDismissFallback();
populateCategoryFilter();
render();
