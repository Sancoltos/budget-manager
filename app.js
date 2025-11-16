// Data model and storage
const STORAGE_KEY = 'roommate-bills-v1';


function loadState() {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw) {
		try {
			const parsed = JSON.parse(raw);
			
			if (Array.isArray(parsed.roommates)) {
				const joined = parsed.roommates.join(',');
				if (joined === 'You,Roommate A,Roommate B' || joined === 'Roommate 1,Roommate 2,Roommate 3') {
					parsed.roommates = ['Adam', 'David', 'Wesley'];
				}
			}
			return parsed;
		} catch {}
	}
	const now = new Date();
	const year = String(now.getFullYear());
	return {
		roommates: ['Adam', 'David', 'Wesley'],
		years: { [year]: { months: createEmptyYear() } },
	};
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (serverAvailable) {
        serverSave(state).catch(() => {});
    }
}

function createEmptyYear() {
	const months = {};
	for (let m = 0; m < 12; m++) months[m] = { bills: [], payments: [] };
	return months;
}

let state = loadState();
let serverAvailable = false;


function toCents(amountNumber) {
	return Math.round(Number(amountNumber) * 100);
}

function fromCents(cents) {
	return (cents / 100).toFixed(2);
}

function uid() {
	return Math.random().toString(36).slice(2, 10);
}

function currentYearMonth() {
	const n = new Date();
	return { year: n.getFullYear(), month: n.getMonth() };
}


let selectedYear = currentYearMonth().year;
let selectedMonth = currentYearMonth().month;


const yearSelect = document.getElementById('yearSelect');
const monthNav = document.getElementById('monthNav');
const billsTableBody = document.querySelector('#billsTable tbody');
const payerSelect = document.getElementById('payer');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const participantsDiv = document.getElementById('participants');
const billForm = document.getElementById('billForm');
const balancesDiv = document.getElementById('balances');
const settlementsDiv = document.getElementById('settlements');
const paymentForm = document.getElementById('paymentForm');
const payFrom = document.getElementById('payFrom');
const payTo = document.getElementById('payTo');
const payAmount = document.getElementById('payAmount');
const payDate = document.getElementById('payDate');
const paymentsTableBody = document.querySelector('#paymentsTable tbody');

const settingsForm = document.getElementById('settingsForm');
const rm1 = document.getElementById('rm1');
const rm2 = document.getElementById('rm2');
const rm3 = document.getElementById('rm3');
const resetYearBtn = document.getElementById('resetYear');
const exportBtn = document.getElementById('exportData');
const importFile = document.getElementById('importFile');


init();

function init() {
    initYears();
    initRoommates();
    initMonthNav();
    initForm();
    initPaymentsForm();
    checkServer().then(async (ok) => {
        serverAvailable = ok;
        if (serverAvailable) {
            const remote = await serverLoad();
            if (remote) {
                state = remote;
                saveState();
            }
        }
        render();
    });
}

function ensureYear(year) {
	const y = String(year);
	if (!state.years[y]) state.years[y] = { months: createEmptyYear() };
}

function initYears() {
	const years = new Set([String(currentYearMonth().year), ...Object.keys(state.years)]);
	const sorted = Array.from(years).sort();
	yearSelect.innerHTML = '';
	sorted.forEach(y => {
		const opt = document.createElement('option');
		opt.value = y;
		opt.textContent = y;
		yearSelect.appendChild(opt);
	});
	yearSelect.value = String(selectedYear);
	yearSelect.addEventListener('change', () => {
		selectedYear = Number(yearSelect.value);
		ensureYear(selectedYear);
		saveState();
		render();
	});
}

function initRoommates() {
	[rm1.value, rm2.value, rm3.value] = state.roommates;
	settingsForm.addEventListener('submit', (e) => {
		e.preventDefault();
		state.roommates = [rm1.value || 'Roommate 1', rm2.value || 'Roommate 2', rm3.value || 'Roommate 3'];
		populatePayerAndParticipants();
		saveState();
		render();
	});
	resetYearBtn.addEventListener('click', () => {
		if (!confirm('Clear all bills for the current month?')) return;
		ensureYear(selectedYear);
		state.years[String(selectedYear)].months[selectedMonth].bills = [];
		saveState();
		render();
	});
	exportBtn.addEventListener('click', () => {
		const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = 'roommate-bills-export.json';
		a.click();
	});
	importFile.addEventListener('change', (e) => {
		const file = e.target.files && e.target.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			try {
				const data = JSON.parse(String(reader.result));
				if (data && data.roommates && data.years) {
					state = data;
					saveState();
					initYears();
					initRoommates();
					initMonthNav();
					render();
				} else {
					alert('Invalid import file.');
				}
			} catch (err) {
				alert('Failed to import file.');
			}
		};
		reader.readAsText(file);
	});
}

function initMonthNav() {
	monthNav.innerHTML = '';
	const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
	monthNames.forEach((name, idx) => {
		const btn = document.createElement('button');
		btn.className = idx === selectedMonth ? 'contrast' : 'secondary';
		btn.textContent = name;
		btn.addEventListener('click', () => {
			selectedMonth = idx;
			render();
		});
		monthNav.appendChild(btn);
	});
}

function populatePayerAndParticipants() {
	payerSelect.innerHTML = '';
	participantsDiv.innerHTML = '';
	state.roommates.forEach((name, idx) => {
		const opt = document.createElement('option');
		opt.value = String(idx);
		opt.textContent = name;
		payerSelect.appendChild(opt);

		const pill = document.createElement('label');
		pill.className = 'pill';
		const cb = document.createElement('input');
		cb.type = 'checkbox';
		cb.checked = true;
		cb.dataset.index = String(idx);
		pill.appendChild(cb);
		pill.append(' ' + name);
		participantsDiv.appendChild(pill);
	});
}

function initForm() {
	populatePayerAndParticipants();
	const now = new Date();
	dateInput.valueAsDate = now;
	billForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const payerIndex = Number(payerSelect.value);
		const description = descInput.value.trim();
		const amountCents = toCents(amountInput.value);
		const dateISO = dateInput.value;
		const participants = Array.from(participantsDiv.querySelectorAll('input[type="checkbox"]'))
			.map(cb => cb.checked);
		if (participants.filter(Boolean).length === 0) {
			alert('Select at least one participant.');
			return;
		}
		ensureYear(selectedYear);
		const month = state.years[String(selectedYear)].months[selectedMonth];
		month.bills.push({ id: uid(), dateISO, description, payerIndex, amountCents, participants });
		descInput.value = '';
		amountInput.value = '';
		saveState();
		render();
	});
}

function initPaymentsForm() {
	const now = new Date();
	payDate.valueAsDate = now;
	refreshPaymentSelects();
	paymentForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const from = Number(payFrom.value);
		const to = Number(payTo.value);
		if (from === to) {
			alert('From and To must be different people.');
			return;
		}
		const amountCents = toCents(payAmount.value);
		const dateISO = payDate.value;
		const month = getMonthData();
		month.payments.push({ id: uid(), from, to, amountCents, dateISO });
		payAmount.value = '';
		saveState();
		render();
	});
}

function refreshPaymentSelects() {
	[payFrom.innerHTML, payTo.innerHTML] = ['', ''];
	state.roommates.forEach((name, idx) => {
		const o1 = document.createElement('option'); o1.value = String(idx); o1.textContent = name; payFrom.appendChild(o1);
		const o2 = document.createElement('option'); o2.value = String(idx); o2.textContent = name; payTo.appendChild(o2);
	});
	payFrom.value = '0';
	payTo.value = '1';
}

function getMonthData() {
	ensureYear(selectedYear);
	const month = state.years[String(selectedYear)].months[selectedMonth];

	if (!Array.isArray(month.bills)) month.bills = [];
	if (!Array.isArray(month.payments)) month.payments = [];
	return month;
}

function render() {
	initYears();
	initMonthNav();
	renderBills();
	renderBalancesAndSettlements();
	renderPayments();
	[rm1.value, rm2.value, rm3.value] = state.roommates;
	refreshPaymentSelects();
}

function renderBills() {
	const month = getMonthData();
	const rows = month.bills
		.slice()
		.sort((a,b) => (a.dateISO || '').localeCompare(b.dateISO || ''))
		.map(bill => {
			const participantsNames = bill.participants
				.map((isOn, idx) => isOn ? state.roommates[idx] : null)
				.filter(Boolean)
				.join(', ');
			return {
				id: bill.id,
				cells: [
					bill.dateISO || '',
					bill.description,
					state.roommates[bill.payerIndex],
					`$${fromCents(bill.amountCents)}`,
					participantsNames
				]
			};
		});

	billsTableBody.innerHTML = '';
	rows.forEach(row => {
		const tr = document.createElement('tr');
		row.cells.forEach(text => {
			const td = document.createElement('td');
			td.textContent = text;
			tr.appendChild(td);
		});
		const del = document.createElement('td');
		const btn = document.createElement('button');
		btn.className = 'secondary';
		btn.textContent = 'Delete';
		btn.addEventListener('click', () => deleteBill(row.id));
		del.appendChild(btn);
		tr.appendChild(del);
		billsTableBody.appendChild(tr);
	});
}

function deleteBill(id) {
	const month = getMonthData();
	const idx = month.bills.findIndex(b => b.id === id);
	if (idx >= 0) {
		month.bills.splice(idx, 1);
		saveState();
		render();
	}
}


function computeBalances() {
	const month = getMonthData();
	const numPeople = state.roommates.length;
	const balances = Array(numPeople).fill(0);

	for (const bill of month.bills) {
		const participantsIdx = bill.participants
			.map((on, idx) => on ? idx : -1)
			.filter(i => i >= 0);
		if (participantsIdx.length === 0) continue; 
		const share = Math.round(bill.amountCents / participantsIdx.length);
		// each participant owes their share to the payer
		for (const idx of participantsIdx) {
			if (idx === bill.payerIndex) continue;
			balances[bill.payerIndex] += share;
			balances[idx] -= share;
		}
	}


	for (const p of (month.payments || [])) {
		balances[p.to] -= p.amountCents;
		balances[p.from] += p.amountCents;
	}

	return balances; 
}

function renderBalancesAndSettlements() {
	const balances = computeBalances();
	balancesDiv.innerHTML = '';
	balances.forEach((cents, idx) => {
		const div = document.createElement('div');
		div.className = 'balance';
		const name = document.createElement('span');
		name.className = 'name';
		name.textContent = state.roommates[idx];
		const amount = document.createElement('div');
		amount.className = 'amount';
		amount.textContent = `${cents >= 0 ? 'Owed' : 'Owes'} $${fromCents(Math.abs(cents))}`;
		div.appendChild(name);
		div.appendChild(amount);
		balancesDiv.appendChild(div);
	});

	
	const creditors = [];
	const debtors = [];
	balances.forEach((cents, idx) => {
		if (cents > 0) creditors.push({ idx, cents });
		else if (cents < 0) debtors.push({ idx, cents: -cents });
	});
	creditors.sort((a,b) => b.cents - a.cents);
	debtors.sort((a,b) => b.cents - a.cents);

	const transfers = [];
	let i = 0, j = 0;
	while (i < debtors.length && j < creditors.length) {
		const pay = Math.min(debtors[i].cents, creditors[j].cents);
		transfers.push({ from: debtors[i].idx, to: creditors[j].idx, cents: pay });
		debtors[i].cents -= pay;
		creditors[j].cents -= pay;
		if (debtors[i].cents === 0) i++;
		if (creditors[j].cents === 0) j++;
	}

	settlementsDiv.innerHTML = '';
	if (transfers.length === 0) {
		settlementsDiv.textContent = 'Everyone is settled.';
		return;
	}
	const list = document.createElement('div');
	transfers.forEach(t => {
		const row = document.createElement('div');
		row.style.display = 'flex';
		row.style.justifyContent = 'space-between';
		row.style.alignItems = 'center';
		row.style.marginBottom = '8px';
		const text = document.createElement('span');
		text.textContent = `${state.roommates[t.from]} pays ${state.roommates[t.to]} $${fromCents(t.cents)}`;
		const btn = document.createElement('button');
		btn.className = 'secondary';
		btn.textContent = 'Mark as paid';
		btn.addEventListener('click', () => {
			const month = getMonthData();
			const today = new Date();
			const dateISO = today.toISOString().slice(0,10);
			month.payments.push({ id: uid(), from: t.from, to: t.to, amountCents: t.cents, dateISO });
			saveState();
			render();
		});
		row.appendChild(text);
		row.appendChild(btn);
		list.appendChild(row);
	});
	settlementsDiv.appendChild(list);
}

function renderPayments() {
	const month = getMonthData();
	paymentsTableBody.innerHTML = '';
	const rows = month.payments
		.slice()
		.sort((a,b) => (a.dateISO || '').localeCompare(b.dateISO || ''))
		.map(p => ({
			id: p.id,
			cells: [p.dateISO || '', state.roommates[p.from], state.roommates[p.to], `$${fromCents(p.amountCents)}`]
		}));
	rows.forEach(row => {
		const tr = document.createElement('tr');
		row.cells.forEach(text => {
			const td = document.createElement('td');
			td.textContent = text;
			tr.appendChild(td);
		});
		const del = document.createElement('td');
		const btn = document.createElement('button');
		btn.className = 'secondary';
		btn.textContent = 'Delete';
		btn.addEventListener('click', () => deletePayment(row.id));
		del.appendChild(btn);
		tr.appendChild(del);
		paymentsTableBody.appendChild(tr);
	});
}

function deletePayment(id) {
	const month = getMonthData();
	const idx = month.payments.findIndex(p => p.id === id);
	if (idx >= 0) {
		month.payments.splice(idx, 1);
		saveState();
		render();
	}
}

async function checkServer() {
    try {
        const res = await fetch('/api/ping', { cache: 'no-store' });
        return res.ok;
    } catch {
        return false;
    }
}

async function serverLoad() {
    try {
        const res = await fetch('/api/state', { cache: 'no-store' });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function serverSave(payload) {
    await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
}

