

const ctx1 = document.getElementById('topSoldChart').getContext('2d');
const ctx2 = document.getElementById('TopProfit').getContext('2d');
const ctx3 = document.getElementById('MarketingMedia').getContext('2d');
const ctx4 = document.getElementById('TopBuyer').getContext('2d');

let topSoldChart, TopProfitChart ,MarketingMediaChart ,TopBuyerChart;

// ====== nesasdhas functins =========
function createChart(ctx, labels, totals, images = [], chartTitle = 'Total Sold', maxValue = null) {
    // Function to generate random RGBA colors
    function getRgba(alpha = 1) {
        const r = Math.floor(Math.random() * 256);
        const g = Math.floor(Math.random() * 256);
        const b = Math.floor(Math.random() * 256);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: chartTitle,
                data: totals,
                backgroundColor: getRgba(),
                borderColor: getRgba(),
                borderWidth: 1,
                borderRadius: 8,
                hoverBackgroundColor: getRgba(0.9),
            }]
        },
        options: {
            responsive: true,
            animation: {
                duration: 1000,
                easing: 'easeOutBounce'
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#1f2937', font: { size: 12, weight: '600' } },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    suggestedMin: 0,
                    suggestedMax: maxValue || Math.max(...totals) * 1.3,
                    ticks: { color: '#4b5563', font: { size: 12 } },
                    title: { display: true, text: chartTitle, color: '#374151' },
                    grid: { color: getRgba(0.5) }
                }
            }
        },
        plugins: [{
            id: 'barImage',
            afterDraw: (chart) => {
                if (!images.length) return; // ❌ If no images, skip plugin
                const ctx = chart.ctx;
                chart.data.datasets[0].data.forEach((value, index) => {
                    const meta = chart.getDatasetMeta(0);
                    const bar = meta.data[index];
                    if (!bar || !images[index]) return;
                    const x = bar.x;
                    const y = bar.y;
                    const img = new Image();
                    img.src = images[index];
                    img.onload = () => {
                        ctx.save();
                        const size = 40;
                        ctx.drawImage(img, x - size / 2, y - size, size, size);
                        ctx.restore();
                    };
                });
            }
        }]
    });

    return chart; // Return Chart instance
}


// ======================================= Start  showing chart =================================
// ======================================= Start  showing chart =================================
// ======================================= Start  showing chart =================================

// Function to fetch and draw chart
async function loadTopSold() {
    const loader = document.getElementById('chartLoader');
    loader.classList.remove('hidden');

    try {
        const res = await fetch('/admin_main/json/top-sold/');
        const data = await res.json();

        const labels = data.map(item => {
            let name = item.product_name;
            if (name.length > 10) {
                name = name.slice(0, 10) + "...";
            }
            return name;
        });

        const totals = data.map(item => item.total_sold);
        const images = data.map(item => item.image);

        if (topSoldChart) {
            topSoldChart.destroy();
        }

        topSoldChart = createChart(ctx1, labels, totals, images);
    } catch (error) {
        console.error('Error loading chart:', error);
    } finally {
        loader.classList.add('hidden');
    }
}


// Function to fetch and draw chart for TopProfit
async function loadTopProfit() {
    const loader = document.getElementById('TopProfit_chartLoader');
    loader.classList.remove('hidden');

    try {
        const res = await fetch('/admin_main/json/top-profit/');
        const data = await res.json();

        const labels = data.map(item => {
            let name = item.product_name;
            if (name.length > 10) {
                name = name.slice(0, 10) + "...";
            }
            return name;
        });

        const totals = data.map(item => item.total_sold);
        const images = data.map(item => item.image);

        if (TopProfitChart) {
            TopProfitChart.destroy();
        }

        TopProfitChart = createChart(ctx2, labels, totals, images);
    } catch (error) {
        console.error('Error loading chart:', error);
    } finally {
        loader.classList.add('hidden');
    }
}


// Function to fetch and draw chart for MarketingMedia
async function loadMarketingMedia() {
    const loader = document.getElementById('MarketingMedia_chartLoader');
    loader.classList.remove('hidden');

    try {
        const res = await fetch('/admin_main/json/top-marketing-media/');
        const data = await res.json();

        const labels = data.map(item => {
            let name = item.product_name;
            if (name.length > 10) {
                name = name.slice(0, 10) + "...";
            }
            return name;
        });
        const totals = data.map(item => item.total_sold);

        if (MarketingMediaChart) {
            MarketingMediaChart.destroy();
        }

        MarketingMediaChart = createChart(ctx3, labels, totals);
    } catch (error) {
        console.error('Error loading chart:', error);
    } finally {
        loader.classList.add('hidden');
    }
}


// Function to fetch and draw chart for TopBuyer
async function loadTopBuyer() {
    const loader = document.getElementById('TopBuyer_chartLoader');
    loader.classList.remove('hidden');

    try {
        const res = await fetch('/admin_main/json/top-buyer/');
        const data = await res.json();

        const labels = data.map(item => {
            let name = item.product_name;
            if (name.length > 10) {
                name = name.slice(0, 10) + "...";
            }
            return name;
        });
        const totals = data.map(item => item.total_sold);
        const images = data.map(item => item.image);

        if (TopBuyerChart) {
            TopBuyerChart.destroy();
        }

        TopBuyerChart = createChart(ctx4, labels, totals ,images);
    } catch (error) {
        console.error('Error loading chart:', error);
    } finally {
        loader.classList.add('hidden');
    }
}

// ====================================== end Chart showing ================================
// ====================================== end Chart showing ================================


// ======================================  Start Update Alll ========================
// ======================================  Start Update Alll ========================
// ======================================  Start Update Alll ========================

// Initial Load
function Update() {
    loadTopSold();
    loadTopProfit();
    loadMarketingMedia();
    loadTopBuyer();
}
Update()

// Auto refresh every 60 seconds
setInterval(Update, 60000);