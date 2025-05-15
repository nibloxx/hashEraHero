// Initialize animated charts
function initCharts() {
    // Hash Rate Chart
    const hashRateCtx = document.getElementById('hashRateChart').getContext('2d');
    const hashRateChart = new Chart(hashRateCtx, {
        type: 'line',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${23-i}h`).reverse(),
            datasets: [{
                label: 'Hash Rate (TH/s)',
                data: generateRandomData(24, 100, 150),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 2000,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.8)',
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#3B82F6',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y.toFixed(1)} TH/s`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(160, 174, 192, 0.1)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(1) + ' TH/s';
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    // Rewards Chart
    const rewardsCtx = document.getElementById('rewardsChart').getContext('2d');
    const rewardsChart = new Chart(rewardsCtx, {
        type: 'doughnut',
        data: {
            labels: ['Miner 1', 'Miner 2', 'Hosting 1', 'Hosting 2'],
            datasets: [{
                data: [0.00156, 0.00145, 0.00132, 0.00123],
                backgroundColor: [
                    '#10B981',  // green
                    '#3B82F6',  // blue
                    '#6366F1',  // indigo
                    '#8B5CF6'   // purple
                ],
                borderWidth: 0,
                borderRadius: 4,
                spacing: 2,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        color: document.documentElement.classList.contains('dark') ? '#fff' : '#374151',
                        font: {
                            family: '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                            size: 12
                        },
                        generateLabels: (chart) => {
                            const datasets = chart.data.datasets;
                            return datasets[0].data.map((value, i) => ({
                                text: `${chart.data.labels[i]}: ${value.toFixed(5)} BTC`,
                                fillStyle: datasets[0].backgroundColor[i],
                                hidden: false,
                                index: i
                            }));
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.8)',
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#10B981',
                    borderWidth: 1,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.raw.toFixed(5)} BTC`;
                        }
                    }
                }
            }
        }
    });

    // Handle window resize
    function resizeChart() {
        const chartContainer = document.querySelector('.relative.h-full');
        if (chartContainer) {
            const parentHeight = chartContainer.parentElement.clientHeight;
            const headerHeight = chartContainer.previousElementSibling.clientHeight;
            chartContainer.style.height = `${parentHeight - headerHeight - 48}px`; // 48px for padding (32px + extra 16px bottom)
            hashRateChart.resize();
            rewardsChart.resize();
        }
    }

    // Initial resize
    resizeChart();
    window.addEventListener('resize', resizeChart);

    // Update chart data periodically
    setInterval(() => {
        const newData = hashRateChart.data.datasets[0].data;
        newData.shift();
        newData.push(Math.random() * 50 + 100);
        hashRateChart.update('none');
    }, 5000);

    // Handle time period buttons
    const timeButtons = document.querySelectorAll('[data-time]');
    timeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const period = button.dataset.time;
            // Update chart data based on time period
            // This is where you would fetch data for different time periods
            hashRateChart.update();
        });
    });
}

// Generate random data for charts
function generateRandomData(count, min, max) {
    return Array.from({length: count}, () => Math.random() * (max - min) + min);
}

// Miner cards hover effect
function initMinerCards() {
    const cards = document.querySelectorAll('.miner-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px)';
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

// Bitcoin Price Updates
let lastPrice = 0;

async function updateBitcoinPrice() {
    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true');
        const data = await response.json();
        
        const price = data.bitcoin.usd;
        const priceChange = data.bitcoin.usd_24h_change;
        const volume = data.bitcoin.usd_24h_vol;
        const marketCap = data.bitcoin.usd_market_cap;

        // Format price
        const formattedPrice = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);

        // Update DOM elements
        const priceElement = document.getElementById('btcPrice');
        const changeElement = document.getElementById('btcPriceChange');
        const volumeElement = document.getElementById('btcVolume');
        const marketCapElement = document.getElementById('btcMarketCap');

        // Animate price changes
        if (lastPrice > 0) {
            if (price > lastPrice) {
                priceElement.classList.remove('price-down');
                priceElement.classList.add('price-up');
            } else if (price < lastPrice) {
                priceElement.classList.remove('price-up');
                priceElement.classList.add('price-down');
            }
            priceElement.classList.add('flash');
            setTimeout(() => priceElement.classList.remove('flash'), 500);
        }

        // Update values
        priceElement.textContent = formattedPrice;
        changeElement.textContent = `${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%`;
        changeElement.className = `text-sm font-medium ${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`;
        
        // Format volume and market cap
        volumeElement.textContent = formatLargeNumber(volume);
        marketCapElement.textContent = formatLargeNumber(marketCap);

        lastPrice = price;
    } catch (error) {
        console.error('Error fetching Bitcoin price:', error);
    }
}

function formatLargeNumber(num) {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(1)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
    return `$${num.toFixed(0)}`;
}

// Update price every 30 seconds
updateBitcoinPrice();
setInterval(updateBitcoinPrice, 30000);

// Update hashrate with animation
function updateHashrate(elementId, newValue, oldValue) {
    const element = document.getElementById(elementId);
    if (!element) return;

    // Add flash effect class
    element.classList.add('flash');
    
    // Remove flash class after animation
    setTimeout(() => {
        element.classList.remove('flash');
    }, 400);

    // Animate number
    const duration = 1000;
    const start = oldValue || parseFloat(element.textContent);
    const end = newValue;
    const range = end - start;
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (range * easeOutQuart);

        // Format with 1 decimal place
        element.textContent = current.toFixed(1);
        
        // Add color based on value change
        if (progress === 1) {
            if (end > start) {
                element.classList.add('text-green-500');
                setTimeout(() => element.classList.remove('text-green-500'), 1000);
            } else if (end < start) {
                element.classList.add('text-red-500');
                setTimeout(() => element.classList.remove('text-red-500'), 1000);
            }
        }

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    requestAnimationFrame(animate);
}

// Simulate hashrate updates
function simulateHashrateUpdates() {
    let lastValue = 32.4;
    
    setInterval(() => {
        // Generate a new random value that's within ±2 of the last value
        const variation = (Math.random() - 0.5) * 4; // Random number between -2 and 2
        const newValue = Math.max(28, Math.min(36, lastValue + variation)); // Keep between 28 and 36 TH/s
        
        // Update all hashrate displays
        const displays = ['currentHashrate', 'mainHashrate'];
        displays.forEach(id => {
            if (document.getElementById(id)) {
                updateHashrate(id, newValue, lastValue);
            }
        });
        
        lastValue = newValue;
    }, 5000); // Update every 5 seconds
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    initMinerCards();
    simulateHashrateUpdates();
});
