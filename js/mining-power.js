// Power monitoring
const POWER_UPDATE_INTERVAL = 2000; // 2 seconds
const POWER_HISTORY_LENGTH = 30;
const POWER_FLUCTUATION_RANGE = 5; // TH/s

// Elements
const currentPowerEl = document.getElementById('currentPower');
const powerTrendEl = document.getElementById('powerTrend');
const powerGraphEl = document.getElementById('powerGraph');

// State
let basePower = 127.5;
let powerHistory = Array(POWER_HISTORY_LENGTH).fill(basePower);

// Generate a new power value with realistic fluctuation
function generateNewPower() {
    const fluctuation = (Math.random() - 0.5) * 2 * POWER_FLUCTUATION_RANGE;
    return Math.max(0, basePower + fluctuation);
}

// Create a single bar for the power graph
function createPowerBar(value, max) {
    const height = (value / max) * 100;
    const bar = document.createElement('div');
    bar.className = 'w-full bg-blue-500/20 dark:bg-blue-500/30 rounded-sm transition-all duration-300';
    bar.style.height = `${height}%`;
    return bar;
}

// Update the power trend indicator
function updatePowerTrend() {
    const oldAvg = powerHistory.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
    const newAvg = powerHistory.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const change = ((newAvg - oldAvg) / oldAvg) * 100;
    
    powerTrendEl.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
    powerTrendEl.className = `text-xs ${change >= 0 ? 'text-green-500' : 'text-red-500'} ml-2`;
}

// Animate number change
function animateNumber(element, start, end, duration = 1000) {
    const startTime = performance.now();
    const change = end - start;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (change * easeOutQuart);
        
        element.textContent = current.toFixed(1);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Update power display and graph
function updatePower() {
    const newPower = generateNewPower();
    const oldPower = parseFloat(currentPowerEl.textContent);
    
    // Animate the power number
    animateNumber(currentPowerEl, oldPower, newPower);
    
    // Update history
    powerHistory.push(newPower);
    powerHistory = powerHistory.slice(-POWER_HISTORY_LENGTH);
    
    // Update trend
    updatePowerTrend();
    
    // Update graph
    powerGraphEl.innerHTML = '';
    const maxPower = Math.max(...powerHistory) * 1.1;
    powerHistory.forEach(value => {
        powerGraphEl.appendChild(createPowerBar(value, maxPower));
    });
}

// Initialize power monitoring
function initPowerMonitoring() {
    // Initial update
    updatePower();
    
    // Regular updates
    setInterval(updatePower, POWER_UPDATE_INTERVAL);
}

// Start when DOM is loaded
document.addEventListener('DOMContentLoaded', initPowerMonitoring);
