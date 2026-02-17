const API_URL = '/api/v1';
const STORAGE_KEY = 'fintech_sim_api_key';
const STORE_HISTORY_KEY = 'txn_history';

// DOM Elements
const configBtn = document.getElementById('config-btn');
const configSection = document.getElementById('config-section');
const apiKeyInput = document.getElementById('api-key-input');
const saveKeyBtn = document.getElementById('save-key-btn');
const createPaymentForm = document.getElementById('create-payment-form');
const paymentResult = document.getElementById('payment-result');
const transactionsTableBody = document.querySelector('#transactions-table tbody');
const refreshBtn = document.getElementById('refresh-btn');

// Modal Elements
const refundModal = document.getElementById('refund-modal');
const refundPaymentIdSpan = document.getElementById('refund-payment-id');
const refundAmountInput = document.getElementById('refund-amount');
const cancelRefundBtn = document.getElementById('cancel-refund');
const confirmRefundBtn = document.getElementById('confirm-refund');

let currentRefundId = null;

function init() {
    const storedKey = localStorage.getItem(STORAGE_KEY);
    if (storedKey) {
        apiKeyInput.value = storedKey;
        loadTransactions();
    } else {
        configSection.style.display = 'block';
    }
}

function addToHistory(txn) {
    const history = JSON.parse(localStorage.getItem(STORE_HISTORY_KEY) || '[]');
    history.unshift(txn);
    if (history.length > 20) history.pop();
    localStorage.setItem(STORE_HISTORY_KEY, JSON.stringify(history));
}

configBtn.addEventListener('click', () => {
    configSection.style.display = configSection.style.display === 'none' ? 'block' : 'none';
});

saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
        localStorage.setItem(STORAGE_KEY, key);
        alert('API Key Saved');
        configSection.style.display = 'none';
        loadTransactions();
    }
});

createPaymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = document.getElementById('amount').value;
    const currency = document.getElementById('currency').value;
    const apiKey = localStorage.getItem(STORAGE_KEY);

    if (!apiKey) return alert('Please configure API Key first');

    try {
        const res = await fetch(`${API_URL}/payments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify({ amount: parseFloat(amount), currency })
        });

        const data = await res.json();

        if (data.success) {
            paymentResult.classList.remove('hidden');
            paymentResult.innerHTML = `<strong>Success!</strong> ID: ${data.data.id} <br> Status: ${data.data.status}`;
            paymentResult.style.color = 'var(--success)';

            // Save to local history
            addToHistory(data.data);

            createPaymentForm.reset();
            loadTransactions();
        } else {
            throw new Error(data.error?.message || 'Failed');
        }
    } catch (err) {
        paymentResult.classList.remove('hidden');
        paymentResult.innerHTML = `<strong>Error:</strong> ${err.message}`;
        paymentResult.style.color = 'var(--danger)';
    }
});

refreshBtn.addEventListener('click', loadTransactions);

async function loadTransactions() {
    const history = JSON.parse(localStorage.getItem(STORE_HISTORY_KEY) || '[]');
    const apiKey = localStorage.getItem(STORAGE_KEY);

    if (!history.length) {
        transactionsTableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No local history available.</td></tr>';
        return;
    }

    transactionsTableBody.innerHTML = '<tr><td colspan="6">Loading...</td></tr>';

    try {
        // Fetch latest status for each
        const rows = await Promise.all(history.map(async (storedTxn) => {
            try {
                const res = await fetch(`${API_URL}/payments/${storedTxn.id}`, {
                    headers: { 'x-api-key': apiKey }
                });
                const data = await res.json();

                // Update local storage if status changed (optional optimization)
                const freshTxn = data.success ? data.data : storedTxn;
                return freshTxn;

            } catch (e) {
                return storedTxn;
            }
        }));

        renderTable(rows);
    } catch (e) {
        console.error(e);
        renderTable(history); // Fallback to stored
    }
}

function renderTable(txns) {
    transactionsTableBody.innerHTML = txns.map(txn => `
        <tr>
            <td style="font-family:monospace">${txn.id.substring(0, 8)}...</td>
            <td>${txn.transaction_reference}</td>
            <td>${txn.amount} ${txn.currency}</td>
            <td><span class="status-badge status-${txn.status.toLowerCase()}">${txn.status}</span></td>
            <td>${new Date(txn.created_at).toLocaleTimeString()}</td>
            <td>
                ${txn.status === 'SUCCESS' ?
            `<button class="btn btn-sm btn-secondary" onclick="openRefundModal('${txn.id}', ${txn.amount})">Refund</button>` :
            '-'}
            </td>
        </tr>
    `).join('');
}

window.openRefundModal = (id, maxAmount) => {
    currentRefundId = id;
    refundPaymentIdSpan.textContent = id;
    refundAmountInput.max = maxAmount;
    refundAmountInput.value = maxAmount;
    refundModal.classList.remove('hidden');
}

cancelRefundBtn.addEventListener('click', () => {
    refundModal.classList.add('hidden');
    currentRefundId = null;
});

confirmRefundBtn.addEventListener('click', async () => {
    if (!currentRefundId) return;
    const amount = refundAmountInput.value;
    const apiKey = localStorage.getItem(STORAGE_KEY);

    try {
        const res = await fetch(`${API_URL}/payments/${currentRefundId}/refund`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify({ amount: parseFloat(amount) })
        });

        const data = await res.json();
        if (data.success) {
            alert('Refund Successful');
            refundModal.classList.add('hidden');

            // Update local history for this item immediately (refresh will do it, but let's be safe)
            loadTransactions();
        } else {
            alert('Error: ' + data.error.message);
        }
    } catch (e) {
        alert('Error: ' + e.message);
    }
});

init();
