// Current miner state
let minerState = {
    hashrate: 32.5,
    mining: true,
    overclocking: false,
    powerLimit: false,
    infiniteMining: false
};

// State management for real-time values
let currentState = {
    hashrate: {
        current: 32.5,
        average24h: 31.8,
        peak: 33.2,
        min: 30,
        max: 35
    },
    power: {
        current: 2850,
        efficiency: 85,
        min: 2700,
        max: 3000
    },
    temperature: {
        current: 65,
        min24h: 58,
        max24h: 72,
        warningThreshold: 75,
        criticalThreshold: 85
    }
};

// Helper function to generate random data for charts
function generateRandomData(count, min, max) {
    const data = [];
    let lastValue = (max + min) / 2;
    
    for (let i = 0; i < count; i++) {
        // Generate a random variation between -5% and +5% of the range
        const variation = ((Math.random() - 0.5) * 0.1) * (max - min);
        // Ensure the new value stays within bounds
        lastValue = Math.max(min, Math.min(max, lastValue + variation));
        data.push(lastValue);
    }
    return data;
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    initializeControls();
    initializeOptimizationModal();
    initializeModal();
    populateRewardsTable();
    startRealtimeUpdates();
    updateBitcoinPrice();
    simulateUpdates();
    initializeCharts();
});

// Initialize controls and event listeners
function initializeControls() {
    // Mining toggle
    const toggleMining = document.getElementById('toggleMining');
    toggleMining.addEventListener('click', () => {
        minerState.mining = !minerState.mining;
        toggleMining.textContent = minerState.mining ? 'Pause Mining' : 'Start Mining';
        toggleMining.classList.toggle('bg-blue-600');
        toggleMining.classList.toggle('bg-gray-600');
    });

    // Overclocking control
    const overclock = document.getElementById('overclock');
    const overclockIntensity = document.getElementById('overclockIntensity');
    overclock.addEventListener('change', () => {
        minerState.overclocking = overclock.checked;
        overclockIntensity.disabled = !overclock.checked;
        if (overclock.checked) {
            updateHashrate(minerState.hashrate * (1 + parseInt(overclockIntensity.value) / 100));
        } else {
            updateHashrate(minerState.hashrate / (1 + parseInt(overclockIntensity.value) / 100));
        }
    });

    overclockIntensity.addEventListener('input', () => {
        if (minerState.overclocking) {
            updateHashrate(32.5 * (1 + parseInt(overclockIntensity.value) / 100));
        }
    });

    // Power limit control
    const powerLimit = document.getElementById('powerLimit');
    const powerLimitValue = document.getElementById('powerLimitValue');
    powerLimit.addEventListener('change', () => {
        minerState.powerLimit = powerLimit.checked;
        powerLimitValue.disabled = !powerLimit.checked;
    });

    // Infinite mining control
    const infiniteMining = document.getElementById('infiniteMining');
    infiniteMining.addEventListener('change', () => {
        minerState.infiniteMining = infiniteMining.checked;
    });
}

// Initialize optimization modal
function initializeOptimizationModal() {
    const modal = document.getElementById('optimizationModal');
    const modalContent = modal.querySelector('.bg-white');
    const openButton = document.getElementById('optimizationButton');
    const closeButton = document.getElementById('closeOptimizationModal');
    const saveButton = document.getElementById('saveOptimizations');
    const resetButton = document.getElementById('resetOptimizations');
    
    // Toggle switches and their associated range inputs
    const overclock = document.getElementById('overclock');
    const overclockIntensity = document.getElementById('overclockIntensity');
    const overclockValue = document.getElementById('overclockValue');
    
    const powerLimit = document.getElementById('powerLimit');
    const powerLimitValue = document.getElementById('powerLimitValue');
    const powerLimitDisplay = document.getElementById('powerLimitDisplay');
    
    const infiniteMining = document.getElementById('infiniteMining');

    function showModal() {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        // Add animation after a small delay
        setTimeout(() => {
            modalContent.classList.remove('scale-95', 'opacity-0');
            modalContent.classList.add('scale-100', 'opacity-100');
        }, 10);
    }

    function hideModal() {
        modalContent.classList.remove('scale-100', 'opacity-100');
        modalContent.classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            modal.classList.remove('flex');
            modal.classList.add('hidden');
        }, 300);
    }

    // Open modal
    openButton.addEventListener('click', showModal);

    // Close modal
    closeButton.addEventListener('click', hideModal);

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });

    // Handle overclocking
    overclock.addEventListener('change', () => {
        overclockIntensity.disabled = !overclock.checked;
        if (overclock.checked) {
            const intensity = parseInt(overclockIntensity.value);
            updateHashrateAnimated(currentState.hashrate.current * (1 + intensity / 100), currentState.hashrate.current);
        } else {
            updateHashrateAnimated(currentState.hashrate.current / (1 + parseInt(overclockIntensity.value) / 100), currentState.hashrate.current);
        }
    });

    overclockIntensity.addEventListener('input', () => {
        overclockValue.textContent = overclockIntensity.value;
        if (overclock.checked) {
            const intensity = parseInt(overclockIntensity.value);
            updateHashrateAnimated(32.5 * (1 + intensity / 100), currentState.hashrate.current);
        }
    });

    // Handle power limit
    powerLimit.addEventListener('change', () => {
        powerLimitValue.disabled = !powerLimit.checked;
        if (powerLimit.checked) {
            const limit = parseInt(powerLimitValue.value);
            updatePowerUsage(currentState.power.current * (limit / 100), currentState.power.efficiency);
        }
    });

    powerLimitValue.addEventListener('input', () => {
        powerLimitDisplay.textContent = powerLimitValue.value;
        if (powerLimit.checked) {
            const limit = parseInt(powerLimitValue.value);
            updatePowerUsage(currentState.power.current * (limit / 100), currentState.power.efficiency);
        }
    });

    // Handle infinite mining
    infiniteMining.addEventListener('change', () => {
        const miningButton = document.getElementById('toggleMining');
        if (infiniteMining.checked) {
            miningButton.disabled = true;
            miningButton.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
            miningButton.disabled = false;
            miningButton.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    });

    // Reset optimizations
    resetButton.addEventListener('click', () => {
        overclock.checked = false;
        overclockIntensity.value = 10;
        overclockValue.textContent = '10';
        overclockIntensity.disabled = true;

        powerLimit.checked = false;
        powerLimitValue.value = 80;
        powerLimitDisplay.textContent = '80';
        powerLimitValue.disabled = true;

        infiniteMining.checked = false;
        
        // Reset values to default
        updateHashrateAnimated(32.5, currentState.hashrate.current);
        updatePowerUsage(2850, 85);
        
        const miningButton = document.getElementById('toggleMining');
        miningButton.disabled = false;
        miningButton.classList.remove('opacity-50', 'cursor-not-allowed');
    });

    // Save optimizations
    saveButton.addEventListener('click', () => {
        // Save current settings
        minerState.overclocking = overclock.checked;
        minerState.powerLimit = powerLimit.checked;
        minerState.infiniteMining = infiniteMining.checked;

        // Hide modal with animation
        hideModal();

        // Show success notification
        const notification = document.createElement('div');
        notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg transform transition-all duration-300 flex items-center space-x-2';
        notification.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>Settings saved successfully</span>
        `;
        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-y-full', 'opacity-0');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    });
}

// Initialize modal functionality
function initializeModal() {
    const modal = document.getElementById('addHashrateModal');
    const addHashrateBtn = document.getElementById('addHashrate');
    const cancelBtn = document.getElementById('cancelAddHashrate');
    const confirmBtn = document.getElementById('confirmAddHashrate');
    const additionalHashrate = document.getElementById('additionalHashrate');

    addHashrateBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    });

    cancelBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    });

    confirmBtn.addEventListener('click', () => {
        const additional = parseFloat(additionalHashrate.value);
        if (!isNaN(additional) && additional > 0) {
            updateHashrate(minerState.hashrate + additional);
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    });
}

// Update hashrate display
function updateHashrate(newHashrate) {
    minerState.hashrate = newHashrate;
    document.getElementById('currentHashrate').textContent = newHashrate.toFixed(1);
}

// Update hashrate with animation
function updateHashrateAnimated(newValue, oldValue) {
    const element = document.getElementById('currentHashrate');
    if (!element) return;

    // Add flash effect
    element.classList.add('flash');
    setTimeout(() => element.classList.remove('flash'), 400);

    // Animate number
    const duration = 1000;
    const start = oldValue;
    const end = newValue;
    const range = end - start;
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (range * easeOutQuart);

        element.textContent = current.toFixed(1);

        // Add color based on change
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

// Populate rewards table with sample data
function populateRewardsTable() {
    const table = document.getElementById('rewardsTable');
    const rewards = generateSampleRewards();
    
    table.innerHTML = rewards.map(reward => `
        <tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-300">${reward.date}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-300">${reward.type}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
                <div class="flex items-center">
                    <img src="https://cryptologos.cc/logos/bitcoin-btc-logo.png" class="w-4 h-4 mr-2">
                    <span class="text-gray-900 dark:text-gray-300">${reward.amount} BTC</span>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(reward.status)}">
                    ${reward.status}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-blue-600 dark:text-blue-400 hover:underline">
                ${reward.txid}
            </td>
        </tr>
    `).join('');
}

// Generate sample rewards data
function generateSampleRewards() {
    const types = ['Mining Reward', 'Payout'];
    const statuses = ['Confirmed', 'Pending', 'Processing'];
    
    return Array.from({length: 10}, (_, i) => ({
        date: new Date(Date.now() - i * 86400000).toLocaleDateString(),
        type: types[Math.floor(Math.random() * types.length)],
        amount: (Math.random() * 0.001).toFixed(8),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        txid: `${generateRandomHash()}`
    }));
}

// Get status badge class
function getStatusClass(status) {
    switch (status) {
        case 'Confirmed':
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'Pending':
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'Processing':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
}

// Generate random transaction hash
function generateRandomHash() {
    return Array.from({length: 8}, () => 
        Math.random().toString(16).substr(2, 4)
    ).join('').toUpperCase();
}

// Start real-time updates
function startRealtimeUpdates() {
    setInterval(() => {
        if (minerState.mining) {
            // Simulate small hashrate fluctuations
            const fluctuation = (Math.random() - 0.5) * 0.2;
            updateHashrate(minerState.hashrate + fluctuation);
        }
    }, 2000);
}

// Bitcoin price update simulation
function updateBitcoinPrice() {
    const priceElement = document.getElementById('btcPrice');
    const changeElement = document.getElementById('btcPriceChange');
    
    // Simulate price updates
    setInterval(() => {
        const currentPrice = parseFloat(priceElement.textContent.replace('$', '').replace(',', ''));
        const change = (Math.random() - 0.5) * 100; // Random price change
        const newPrice = currentPrice + change;
        const percentChange = (change / currentPrice) * 100;
        
        // Update price
        priceElement.textContent = '$' + newPrice.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        
        // Update change percentage
        changeElement.textContent = `${percentChange >= 0 ? '+' : ''}${percentChange.toFixed(2)}%`;
        changeElement.className = `text-sm font-medium ${percentChange >= 0 ? 'text-green-300' : 'text-red-300'}`;
    }, 5000); // Update every 5 seconds
}

// Update power usage with animation
function updatePowerUsage(newValue, newEfficiency) {
    const powerElement = document.getElementById('currentPower');
    const powerBar = document.getElementById('powerBar');
    const efficiencyElement = document.getElementById('currentEfficiency');
    const efficiencyBar = document.getElementById('efficiencyBar');

    // Animate power value
    const oldPower = parseInt(powerElement.textContent);
    animateValue(powerElement, oldPower, newValue, 1000, 0);

    // Update power bar
    const powerPercentage = ((newValue - currentState.power.min) / (currentState.power.max - currentState.power.min)) * 100;
    powerBar.style.width = `${powerPercentage}%`;

    // Animate efficiency value
    const oldEfficiency = parseInt(efficiencyElement.textContent);
    animateValue(efficiencyElement, oldEfficiency, newEfficiency, 1000, 0);

    // Update efficiency bar
    efficiencyBar.style.width = `${newEfficiency}%`;
}

// Update temperature with animation
function updateTemperature(newValue) {
    const tempElement = document.getElementById('currentTemp');
    const statusElement = document.getElementById('tempStatus');
    
    // Animate temperature value
    const oldTemp = parseInt(tempElement.textContent);
    animateValue(tempElement, oldTemp, newValue, 1000, 0);

    // Update status
    let status, statusClass;
    if (newValue >= currentState.temperature.criticalThreshold) {
        status = 'Critical';
        statusClass = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    } else if (newValue >= currentState.temperature.warningThreshold) {
        status = 'Warning';
        statusClass = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    } else {
        status = 'Normal';
        statusClass = 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    }

    statusElement.textContent = status;
    statusElement.className = `px-2 py-1 text-sm rounded-full ${statusClass}`;

    // Update min/max if needed
    if (newValue < currentState.temperature.min24h) {
        currentState.temperature.min24h = newValue;
        document.getElementById('tempMin').textContent = `${newValue}°C`;
    }
    if (newValue > currentState.temperature.max24h) {
        currentState.temperature.max24h = newValue;
        document.getElementById('tempMax').textContent = `${newValue}°C`;
    }
}

// Helper function for value animation
function animateValue(element, start, end, duration, decimals) {
    const range = end - start;
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (range * easeOutQuart);

        element.textContent = current.toFixed(decimals);

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    requestAnimationFrame(animate);
}

// Simulate real-time updates
function simulateUpdates() {
    setInterval(() => {
        // Update hashrate
        const hashrateVariation = (Math.random() - 0.5) * 2;
        const newHashrate = Math.max(
            currentState.hashrate.min,
            Math.min(currentState.hashrate.max,
                currentState.hashrate.current + hashrateVariation
            )
        );
        updateHashrateAnimated(newHashrate, currentState.hashrate.current);
        currentState.hashrate.current = newHashrate;

        // Update power
        const powerVariation = Math.floor((Math.random() - 0.5) * 100);
        const newPower = Math.max(
            currentState.power.min,
            Math.min(currentState.power.max,
                currentState.power.current + powerVariation
            )
        );
        const newEfficiency = Math.max(75, Math.min(95,
            currentState.power.efficiency + (Math.random() - 0.5) * 2
        ));
        updatePowerUsage(newPower, newEfficiency);
        currentState.power.current = newPower;
        currentState.power.efficiency = newEfficiency;

        // Update temperature
        const tempVariation = (Math.random() - 0.5) * 2;
        const newTemp = Math.max(45, Math.min(90,
            currentState.temperature.current + tempVariation
        ));
        updateTemperature(newTemp);
        currentState.temperature.current = newTemp;
    }, 3000); // Update every 3 seconds
}

// Initialize charts
function initializeCharts() {
    // Hashrate History Chart
    const hashrateCtx = document.getElementById('hashrateHistoryChart').getContext('2d');
    const hashrateChart = new Chart(hashrateCtx, {
        type: 'line',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${23-i}h`).reverse(),
            datasets: [{
                label: 'Hash Rate (TH/s)',
                data: generateRandomData(24, currentState.hashrate.min, currentState.hashrate.max),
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
                duration: 750,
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
                        },
                        color: '#9CA3AF'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#9CA3AF'
                    }
                }
            }
        }
    });

    // Power Efficiency Chart
    const powerCtx = document.getElementById('powerEfficiencyChart').getContext('2d');
    const powerChart = new Chart(powerCtx, {
        type: 'line',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${23-i}h`).reverse(),
            datasets: [
                {
                    label: 'Power Usage (W)',
                    data: generateRandomData(24, currentState.power.min, currentState.power.max),
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    label: 'Efficiency (%)',
                    data: generateRandomData(24, 75, 95),
                    borderColor: '#6366F1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 750,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20,
                        color: '#9CA3AF',
                        font: {
                            size: 12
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
                    callbacks: {
                        label: function(context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            if (label.includes('Power')) {
                                return `${label}: ${value.toFixed(0)}W`;
                            }
                            return `${label}: ${value.toFixed(1)}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Power Usage (W)',
                        color: '#9CA3AF'
                    },
                    grid: {
                        color: 'rgba(160, 174, 192, 0.1)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value + 'W';
                        },
                        color: '#9CA3AF'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Efficiency (%)',
                        color: '#9CA3AF'
                    },
                    grid: {
                        drawOnChartArea: false
                    },
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        },
                        color: '#9CA3AF'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#9CA3AF'
                    }
                }
            }
        }
    });

    // Update charts periodically
    setInterval(() => {
        // Update hashrate chart
        const hashrateData = hashrateChart.data.datasets[0].data;
        hashrateData.shift();
        hashrateData.push(currentState.hashrate.current);
        hashrateChart.update('none');

        // Update power efficiency chart
        const powerData = powerChart.data.datasets[0].data;
        powerData.shift();
        powerData.push(currentState.power.current);

        const efficiencyData = powerChart.data.datasets[1].data;
        efficiencyData.shift();
        efficiencyData.push(currentState.power.efficiency);
        
        powerChart.update('none');
    }, 3000);

    // Handle time period buttons
    const timeButtons = document.querySelectorAll('[data-time]');
    timeButtons.forEach(button => {
        button.addEventListener('click', () => {
            timeButtons.forEach(btn => {
                btn.classList.remove('bg-blue-500', 'text-white');
                btn.classList.add('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-300');
            });
            button.classList.remove('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-300');
            button.classList.add('bg-blue-500', 'text-white');

            const period = button.dataset.time;
            // Here you would typically fetch data for different time periods
            // For now, we'll just regenerate random data
            if (period === '24h') {
                hashrateChart.data.labels = Array.from({length: 24}, (_, i) => `${23-i}h`).reverse();
                powerChart.data.labels = Array.from({length: 24}, (_, i) => `${23-i}h`).reverse();
            } else if (period === '7d') {
                hashrateChart.data.labels = Array.from({length: 7}, (_, i) => `Day ${7-i}`).reverse();
                powerChart.data.labels = Array.from({length: 7}, (_, i) => `Day ${7-i}`).reverse();
            } else if (period === '30d') {
                hashrateChart.data.labels = Array.from({length: 30}, (_, i) => `Day ${30-i}`).reverse();
                powerChart.data.labels = Array.from({length: 30}, (_, i) => `Day ${30-i}`).reverse();
            }

            hashrateChart.data.datasets[0].data = generateRandomData(hashrateChart.data.labels.length, currentState.hashrate.min, currentState.hashrate.max);
            powerChart.data.datasets[0].data = generateRandomData(powerChart.data.labels.length, currentState.power.min, currentState.power.max);
            powerChart.data.datasets[1].data = generateRandomData(powerChart.data.labels.length, 75, 95);

            hashrateChart.update();
            powerChart.update();
        });
    });
}
