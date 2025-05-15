// Format time remaining
function formatTimeRemaining(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Format BTC amount with 8 decimals
function formatBTC(amount) {
    return amount.toFixed(8);
}

// Animate number change
function animateNumber(element, newValue) {
    element.classList.add('number-increment');
    element.textContent = formatBTC(newValue);
    setTimeout(() => {
        element.classList.remove('number-increment');
    }, 300);
}

// Update rewards timer and pending amount
function initRewardsSystem() {
    // Set initial time (4 hours in seconds)
    let timeRemaining = 4 * 60 * 60;
    const timerElement = document.getElementById('rewards-timer');
    const rewardsElement = document.getElementById('rewards-amount');
    const progressBar = document.getElementById('timer-progress');
    const totalTime = 4 * 60 * 60; // 4 hours in seconds
    
    // Initial rewards (0.00234 BTC)
    let currentRewards = 0.00234;
    // Randomize reward increment between 0.00000010 and 0.00000015 BTC per second
    const getRewardIncrement = () => (Math.random() * 0.00000005 + 0.00000010);

    function updateTimer() {
        if (timeRemaining > 0) {
            // Update timer
            timerElement.textContent = formatTimeRemaining(timeRemaining);
            
            // Update progress bar
            const progress = ((totalTime - timeRemaining) / totalTime) * 100;
            progressBar.style.width = `${progress}%`;
            
            // Add warning class when less than 10 minutes remaining
            if (timeRemaining < 600) {
                timerElement.classList.add('ending');
                progressBar.classList.add('ending');
            } else {
                timerElement.classList.remove('ending');
                progressBar.classList.remove('ending');
            }
            
            // Update rewards with animation
            const increment = getRewardIncrement();
            currentRewards += increment;
            animateNumber(rewardsElement, currentRewards);
            
            // Add updating class briefly
            rewardsElement.classList.add('updating');
            setTimeout(() => {
                rewardsElement.classList.remove('updating');
            }, 200);
            
            timeRemaining--;
        } else {
            // Reset timer when it reaches 0 (4 hours)
            timeRemaining = totalTime;
            timerElement.classList.remove('ending');
            progressBar.classList.remove('ending');
        }
    }

    // Update timer every second
    updateTimer();
    setInterval(updateTimer, 1000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initRewardsSystem);
