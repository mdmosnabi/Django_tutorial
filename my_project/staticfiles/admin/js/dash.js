// =========================  popup message ==========================
// =========================  popup message ==========================
const pop = new Mr_mos_popup();

function executeIfTimePassed(key, interval, callback) {
    const now = Date.now(); // current timestamp in ms
    const lastTime = parseInt(localStorage.getItem(key)) || 0;

    if (now - lastTime > interval) {
        // Enough time has passed → execute callback
        callback();

        // Update localStorage with current time
        localStorage.setItem(key, now);
    } else {
        console.log(`Not enough time passed. Wait ${interval - (now - lastTime)}ms`);
    }
}

executeIfTimePassed(
    '1stTimepopup',
    (6 * 60 * 60 * 1000),// 6 hour
    () => {

        pop.show({
            title: "Welcome to Banglabazers Dash Board",
            type: "warning",
            animation: "slide-up",
            buttons: [
                { text: "Close", class: "cancel", onClick: () => console.log("Canceled") },
            ]
        });
    }
)


// ==================== End Popup message ========================


// ---------- Utilities ----------
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);


// ---------- Demo dataset (10 items) ----------
function generateInitialData(n = 10) {
    const items = [];
    const today = new Date();
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().slice(0, 10);
        const sales = Math.floor(50 + Math.random() * 500);
        const profit = Math.floor(sales * (0.1 + Math.random() * 0.4));
        items.push({ date: dateStr, sales, profit, status: ['Pending', 'Completed', 'Processing'][Math.floor(Math.random() * 3)] });
    }
    return items;
}

let dataset = generateInitialData(10);

// ---------- Render table of transactions ----------
function renderTransactions(data) {
    const body = $('#transactionsBody');
    body.innerHTML = '';
    data.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-4 py-3">${item.date}</td>
          <td class="px-4 py-3">$${item.sales.toLocaleString()}</td>
          <td class="px-4 py-3">$${item.profit.toLocaleString()}</td>
          <td class="px-4 py-3">${item.status}</td>
        `;
        body.appendChild(tr);
    });
}

// ---------- Small lists: New orders & messages ----------
function renderLists(data) {
    const newOrders = $('#newOrdersList');
    const messages = $('#messagesList');
    const recent = $('#recentOrders');
    newOrders.innerHTML = '';
    messages.innerHTML = '';
    recent.innerHTML = '';

    data.slice().reverse().forEach((item, idx) => {
        const order = document.createElement('div');
        order.className = 'p-2 bg-white rounded border';
        order.innerHTML = `<div class="font-medium">Order #${1000 + idx}</div><div class="text-xs text-gray-500">${item.date} • $${item.sales}</div>`;
        newOrders.appendChild(order);

        const msg = document.createElement('div');
        msg.className = 'p-2 border rounded';
        msg.innerHTML = `<div class="font-medium">Customer message ${idx + 1}</div><div class="text-xs text-gray-500">Inquire about order ${1000 + idx}</div>`;
        messages.appendChild(msg);

        const r = document.createElement('div');
        r.className = 'p-2 border rounded';
        r.innerHTML = `<div class="font-medium">#${2000 + idx} ${item.status}</div><div class="text-xs text-gray-500">Profit $${item.profit}</div>`;
        recent.appendChild(r);
    });
}

// ---------- KPIs ----------
function updateKPIs(data) {
    const revenue = data.reduce((s, i) => s + i.sales, 0);
    const profit = data.reduce((s, i) => s + i.profit, 0);
    const orders = data.length;
    const avgSale = orders ? Math.round(revenue / orders) : 0;
    $('#revenueKPI').textContent = `$${revenue.toLocaleString()}`;
    $('#profitKPI').textContent = `$${profit.toLocaleString()}`;
    $('#ordersKPI').textContent = `${orders}`;
    $('#avgSale').textContent = `$${avgSale.toLocaleString()}`;

    // small counts for cards
    $('#newOrdersCount').textContent = data.filter(d => d.status === 'Processing').length;
    $('#pendingOrdersCount').textContent = data.filter(d => d.status === 'Pending').length;
    $('#completedCount').textContent = data.filter(d => d.status === 'Completed').length;
}

// ---------- Chart (Chart.js) ----------
const ctx = document.getElementById('salesChart').getContext('2d');
let salesChart;

function createChart(data) {
    const labels = data.map(d => d.date);
    const sales = data.map(d => d.sales);
    const profit = data.map(d => d.profit);

    salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Sales',
                    data: sales,
                    fill: false,
                    tension: 0.2,
                    borderWidth: 2,
                    borderColor: 'rgb(99,102,241)'
                },
                {
                    label: 'Profit',
                    data: profit,
                    fill: true,
                    tension: 0.2,
                    borderWidth: 2,
                    borderColor: 'rgb(16,185,129)'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true }
            }
        }
    });
}

// ---------- Live updating: mutate dataset slightly and refresh UI ----------
function tickUpdate() {
    // mutate dataset: shift by random +/- up to 10% of value
    dataset.forEach(item => {
        // small random change
        const deltaSales = Math.round((Math.random() - 0.45) * 30);
        const deltaProfit = Math.round((Math.random() - 0.45) * 10);
        item.sales = Math.max(1, item.sales + deltaSales);
        item.profit = Math.max(0, item.profit + deltaProfit);
    });

    // update chart data
    if (salesChart) {
        salesChart.data.labels = dataset.map(d => d.date);
        salesChart.data.datasets[0].data = dataset.map(d => d.sales);
        salesChart.data.datasets[1].data = dataset.map(d => d.profit);
        salesChart.update();
    }

    // update table and lists
    renderTransactions(dataset);
    renderLists(dataset);
    updateKPIs(dataset);
}

// ---------- Controls ----------
$('#refreshBtn').addEventListener('click', () => {
    dataset = generateInitialData(10);
    if (salesChart) salesChart.destroy();
    createChart(dataset);
    tickUpdate();
});

$('#timeRange').addEventListener('change', (e) => {
    const n = parseInt(e.target.value, 10);
    dataset = generateInitialData(n);
    if (salesChart) salesChart.destroy();
    createChart(dataset);
    tickUpdate();
});

// ---------- Init ----------
document.getElementById('year').textContent = new Date().getFullYear();
renderTransactions(dataset);
renderLists(dataset);
updateKPIs(dataset);
createChart(dataset);

// start automatic live ticks (every 3s) with requestAnimationFrame friendly approach
let liveInterval = setInterval(() => { window.requestAnimationFrame(tickUpdate); }, 3000);

// Ensure we don't leak intervals when page hidden
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearInterval(liveInterval);
    } else {
        liveInterval = setInterval(() => { window.requestAnimationFrame(tickUpdate); }, 3000);
    }
});



// small performance tip: throttle window resize updates (if needed)
let resizeTO;
window.addEventListener('resize', () => {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(() => {
        if (salesChart) salesChart.resize();
    }, 200);
});
