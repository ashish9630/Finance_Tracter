const API = 'http://127.0.0.1:8000/api';
let token = localStorage.getItem('token');
let isAdmin = false;

// ── BOOT ──────────────────────────────────────────────
window.onload = () => {
  if (token) showApp();
};

// ── AUTH ──────────────────────────────────────────────
async function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';

  const res = await fetch(`${API}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) { errEl.textContent = 'Invalid username or password.'; return; }

  const data = await res.json();
  token = data.token;
  localStorage.setItem('token', token);
  localStorage.setItem('username', username);
  showApp();
}

function logout() {
  localStorage.clear();
  token = null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
}

function showApp() {
  const username = localStorage.getItem('username') || '';
  isAdmin = (username === 'admin');

  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('welcome-msg').textContent = `Hi, ${username}`;

  if (isAdmin) {
    document.getElementById('form-section').classList.remove('hidden');
    document.getElementById('actions-col').classList.remove('hidden');
  }

  loadSummary();
  loadTransactions();
}

// ── SUMMARY ───────────────────────────────────────────
async function loadSummary() {
  const res = await apiFetch(`${API}/summary/`);
  if (!res) return;
  const d = await res.json();
  document.getElementById('total-income').textContent  = fmt(d.total_income);
  document.getElementById('total-expense').textContent = fmt(d.total_expense);
  document.getElementById('balance').textContent       = fmt(d.balance);
}

// ── TRANSACTIONS ──────────────────────────────────────
async function loadTransactions() {
  const type     = document.getElementById('filter-type').value;
  const category = document.getElementById('filter-category').value.trim();
  const from     = document.getElementById('filter-from').value;
  const to       = document.getElementById('filter-to').value;
  const order    = document.getElementById('filter-order').value;

  const params = new URLSearchParams();
  if (type)     params.set('type', type);
  if (category) params.set('category', category);
  if (from)     params.set('date_from', from);
  if (to)       params.set('date_to', to);
  if (order)    params.set('ordering', order);

  const res = await apiFetch(`${API}/transactions/?${params}`);
  if (!res) return;
  const data = await res.json();
  renderTable(data);
}

function renderTable(transactions) {
  const tbody = document.getElementById('transactions-body');
  const colSpan = isAdmin ? 7 : 6;

  if (!transactions.length) {
    tbody.innerHTML = `<tr><td colspan="${colSpan}" class="loading">No transactions found.</td></tr>`;
    return;
  }

  tbody.innerHTML = transactions.map((t, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${t.date}</td>
      <td><span class="badge badge-${t.type}">${t.type}</span></td>
      <td>${t.category}</td>
      <td class="amount-${t.type}">${t.type === 'income' ? '+' : '-'} ${fmt(t.amount)}</td>
      <td>${t.notes || '—'}</td>
      ${isAdmin ? `<td><button class="btn-delete" onclick="deleteTransaction(${t.id})">Delete</button></td>` : ''}
    </tr>
  `).join('');
}

// ── ADD TRANSACTION ───────────────────────────────────
async function addTransaction() {
  const errEl = document.getElementById('form-error');
  errEl.textContent = '';

  const body = {
    amount:   document.getElementById('f-amount').value,
    type:     document.getElementById('f-type').value,
    category: document.getElementById('f-category').value.trim(),
    date:     document.getElementById('f-date').value,
    notes:    document.getElementById('f-notes').value.trim(),
  };

  if (!body.amount || !body.category || !body.date) {
    errEl.textContent = 'Amount, category, and date are required.'; return;
  }

  const res = await apiFetch(`${API}/transactions/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res) return;

  if (!res.ok) {
    const err = await res.json();
    errEl.textContent = Object.values(err).flat().join(' ');
    return;
  }

  // Clear form
  ['f-amount','f-category','f-date','f-notes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('f-type').value = 'income';

  loadSummary();
  loadTransactions();
}

// ── DELETE TRANSACTION ────────────────────────────────
async function deleteTransaction(id) {
  if (!confirm('Delete this transaction?')) return;

  await apiFetch(`${API}/transactions/${id}/`, { method: 'DELETE' });
  loadSummary();
  loadTransactions();
}

// ── FILTERS ───────────────────────────────────────────
function clearFilters() {
  document.getElementById('filter-type').value     = '';
  document.getElementById('filter-category').value = '';
  document.getElementById('filter-from').value     = '';
  document.getElementById('filter-to').value       = '';
  document.getElementById('filter-order').value    = '-date';
  loadTransactions();
}

// ── HELPERS ───────────────────────────────────────────
async function apiFetch(url, options = {}) {
  options.headers = { ...options.headers, 'Authorization': `Token ${token}` };
  try {
    return await fetch(url, options);
  } catch {
    return null;
  }
}

function fmt(value) {
  return '$ ' + parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
