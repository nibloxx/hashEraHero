// Elements
const efficiencyTotalEl = document.getElementById('efficiencyTotal');
const miningBarEl = document.getElementById('miningBar');
const maintenanceBarEl = document.getElementById('maintenanceBar');
const miningPercentEl = document.getElementById('miningPercent');
const maintenancePercentEl = document.getElementById('maintenancePercent');

// Constants
const UPDATE_INTERVAL = 5000; // 5 seconds
const MINING_BASE = 85; // Base percentage for mining
const FLUCTUATION = 2; // Maximum percentage fluctuation

// Animate percentage change
function animatePercentage(element, start, end, duration = 1000) {
    const startTime = performance.now();
    const change = end - start;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (change * easeOutQuart);
        
        element.textContent = `${current.toFixed(1)}%`;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Update efficiency values
function updateEfficiency() {
    // Generate slightly random mining percentage around base value
    const fluctuation = (Math.random() - 0.5) * 2 * FLUCTUATION;
    const miningPercent = Math.min(100, Math.max(0, MINING_BASE + fluctuation));
    const maintenancePercent = 100 - miningPercent;
    
    // Get current values
    const currentMining = parseFloat(miningPercentEl.textContent);
    const currentMaintenance = parseFloat(maintenancePercentEl.textContent);
    
    // Animate percentage changes
    animatePercentage(miningPercentEl, currentMining, miningPercent);
    animatePercentage(maintenancePercentEl, currentMaintenance, maintenancePercent);
    
    // Update bars with smooth transition
    miningBarEl.style.width = `${miningPercent}%`;
    maintenanceBarEl.style.width = `${maintenancePercent}%`;
    
    // Update total efficiency (mining percentage is considered efficiency)
    efficiencyTotalEl.textContent = `${miningPercent.toFixed(1)}%`;
    
    // Add subtle animation to the total
    efficiencyTotalEl.classList.add('scale-110');
    setTimeout(() => efficiencyTotalEl.classList.remove('scale-110'), 200);
}

// Initialize
function initEfficiencyMonitoring() {
    // Add transitions
    miningBarEl.style.transition = 'width 0.5s ease-out';
    maintenanceBarEl.style.transition = 'width 0.5s ease-out';
    efficiencyTotalEl.classList.add('transition-transform', 'duration-200');
    
    // Initial update
    updateEfficiency();
    
    // Regular updates
    setInterval(updateEfficiency, UPDATE_INTERVAL);
}

// Start when DOM is loaded
document.addEventListener('DOMContentLoaded', initEfficiencyMonitoring);
