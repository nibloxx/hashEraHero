// Constants
const REWARD_INTERVAL = 600; // 10 minutes in seconds
const REWARD_INCREMENT = 0.00001; // BTC increment per reward
const MICRO_INCREMENT = REWARD_INCREMENT / (REWARD_INTERVAL * 2); // Tiny increment every 500ms
const BTC_PRICE = 48000; // USD
const REWARDS_NOW_THRESHOLD = 0.95; // 95% progress to enable Rewards Now button
const INITIAL_PROGRESS = 30; // Initial progress percentage

// Elements
const totalRewardsEl = document.getElementById('totalRewards');
const rewardsUsdEl = document.getElementById('rewardsUsd');
const progressBarEl = document.getElementById('progressBar');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const rewardsNowBtn = document.getElementById('rewardsNowBtn');

let currentRewards = parseFloat(totalRewardsEl.textContent);
let lastRewardTime = Date.now() - (REWARD_INTERVAL * (INITIAL_PROGRESS / 100) * 1000); // Set initial progress

// Add energy bar animation
const style = document.createElement('style');
style.textContent = `
@keyframes moveStripes {
    0% {
        background-position: 0 0;
    }
    100% {
        background-position: 50px 0;
    }
}

#progressBar {
    background-color: #86efac;
    background-image: linear-gradient(
        45deg,
        #86efac 25%,
        #4ade80 25%,
        #4ade80 50%,
        #86efac 50%,
        #86efac 75%,
        #4ade80 75%,
        #4ade80
    );
    background-size: 25px 25px;
    animation: moveStripes 1s linear infinite;
    box-shadow: 0 0 15px var(--progress-glow);
}

.dark #progressBar {
    background-color: #4ade80;
    background-image: linear-gradient(
        45deg,
        #4ade80 25%,
        #22c55e 25%,
        #22c55e 50%,
        #4ade80 50%,
        #4ade80 75%,
        #22c55e 75%,
        #22c55e
    );
}

#progressBar::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0) 100%);
    animation: shine 2s linear infinite;
}

@keyframes shine {
    from { transform: translateX(-100%); }
    to { transform: translateX(100%); }
}
`;
document.head.appendChild(style);

// Update progress bar glow based on progress
function updateProgressGlow(progress) {
    const hue = 140; // Green hue
    const saturation = 80;
    const lightness = 45;
    const alpha = Math.min(0.6, progress / 100);
    
    const glowColor = `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`;
    progressBarEl.style.setProperty('--progress-glow', glowColor);
}

// Smooth number animation
function animateNumber(element, start, end, duration = 1000, decimals = 5) {
    const startTime = performance.now();
    const change = end - start;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (change * easeOutQuart);
        
        element.textContent = current.toFixed(decimals);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Update rewards amount with animation
function updateRewards(microIncrement = false) {
    const oldValue = currentRewards;
    currentRewards += microIncrement ? MICRO_INCREMENT : REWARD_INCREMENT;
    
    if (microIncrement) {
        // Simple update for micro increments
        totalRewardsEl.textContent = currentRewards.toFixed(5);
        rewardsUsdEl.textContent = (currentRewards * BTC_PRICE).toFixed(2);
    } else {
        // Animate for major increments
        animateNumber(totalRewardsEl, oldValue, currentRewards);
        animateNumber(rewardsUsdEl, oldValue * BTC_PRICE, currentRewards * BTC_PRICE, 1000, 2);
        
        // Add subtle flash animation to the progress bar
        progressBarEl.style.filter = 'brightness(1.5)';
        setTimeout(() => progressBarEl.style.filter = '', 200);
    }
    
    if (!microIncrement) {
        lastRewardTime = Date.now();
        updateRewardsNowButton(0); // Reset button state
    }
}

// Format time remaining
function formatTimeRemaining(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return {
        minutes: String(mins).padStart(2, '0'),
        seconds: String(secs).padStart(2, '0')
    };
}

// Update progress and countdown with smooth animations
function updateProgress() {
    const now = Date.now();
    const elapsed = (now - lastRewardTime) / 1000;
    const remaining = REWARD_INTERVAL - elapsed;
    
    // Update progress bar with smooth animation
    const progress = Math.min(100, (elapsed / REWARD_INTERVAL) * 100);
    const displayProgress = Math.max(INITIAL_PROGRESS, progress);
    progressBarEl.style.width = `${displayProgress}%`;
    
    // Update progress glow
    updateProgressGlow(displayProgress);
    
    // Update Rewards Now button state
    updateRewardsNowButton(progress);
    
    // Update countdown
    if (remaining > 0) {
        const time = formatTimeRemaining(remaining);
        minutesEl.textContent = time.minutes;
        secondsEl.textContent = time.seconds;
    } else {
        updateRewards();
    }
}

// Update Rewards Now button state
function updateRewardsNowButton(progress) {
    if (progress >= REWARDS_NOW_THRESHOLD * 100) {
        rewardsNowBtn.disabled = false;
        rewardsNowBtn.classList.remove('bg-gray-100', 'dark:bg-gray-700', 'text-gray-400', 'dark:text-gray-500', 'cursor-not-allowed');
        rewardsNowBtn.classList.add('bg-green-100', 'dark:bg-green-900/30', 'text-green-600', 'dark:text-green-400', 'hover:bg-green-200', 'dark:hover:bg-green-900/50', 'cursor-pointer');
    } else {
        rewardsNowBtn.disabled = true;
        rewardsNowBtn.classList.remove('bg-green-100', 'dark:bg-green-900/30', 'text-green-600', 'dark:text-green-400', 'hover:bg-green-200', 'dark:hover:bg-green-900/50', 'cursor-pointer');
        rewardsNowBtn.classList.add('bg-gray-100', 'dark:bg-gray-700', 'text-gray-400', 'dark:text-gray-500', 'cursor-not-allowed');
    }
}

// Initialize
function initMiningRewards() {
    // Add smooth transitions
    progressBarEl.style.transition = 'width 0.5s ease-out, filter 0.2s ease-out';
    
    // Handle Rewards Now button click
    rewardsNowBtn.addEventListener('click', () => {
        if (!rewardsNowBtn.disabled) {
            updateRewards();
        }
    });
    
    // Update progress every second
    setInterval(updateProgress, 1000);
    
    // Micro updates every 500ms
    setInterval(() => updateRewards(true), 500);
    
    // Initial update
    updateProgress();
}

// Start when DOM is loaded
document.addEventListener('DOMContentLoaded', initMiningRewards);
