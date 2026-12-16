document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const periodBtns = document.querySelectorAll('.period-btn');
    const hashrateSlider = document.getElementById('hashrateSlider');
    const hashrateInput = document.getElementById('hashrateInput');
    const btcPriceSlider = document.getElementById('btcPriceSlider');
    const btcPriceInput = document.getElementById('btcPriceInput');
    const btcAmount = document.querySelector('.btc-amount');
    const useAmount = document.querySelector('.usd-amount');
    const roiPercentage = document.querySelector('.roi-percentage');

    // Current state
    let currentPeriod = 6;
    let currentHashrate = 1000;
    let currentBtcPrice = 42000;

    // Constants for calculation
    const BLOCK_REWARD = 3.125; // Current Bitcoin block reward (since block 840,000, 2024-04-20)
    const BLOCKS_PER_DAY = 144; // Average number of blocks mined per day
    const NETWORK_HASHRATE = 500000000; // Network hashrate in TH/s (example value)
    const COST_PER_TH = 50; // Estimated cost per TH/s in USD

    // Format number with commas
    function formatNumber(number) {
        return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    // Update rewards calculation
    function updateRewards() {
        // Calculate daily BTC reward
        const dailyBtcReward = (BLOCK_REWARD * BLOCKS_PER_DAY * currentHashrate) / NETWORK_HASHRATE;
        
        // Calculate period rewards
        const periodDays = currentPeriod * 30; // Approximate days per month
        const periodBtcReward = dailyBtcReward * periodDays;
        const periodUsdReward = periodBtcReward * currentBtcPrice;

        // Calculate ROI
        const investment = currentHashrate * COST_PER_TH;
        const roi = ((periodUsdReward / investment) * 100).toFixed(0);
        
        // Update display with formatted numbers
        btcAmount.textContent = `${periodBtcReward.toFixed(4)} BTC`;
        usdAmount.textContent = `$${formatNumber(Math.round(periodUsdReward))} USD`;
        roiPercentage.textContent = `+${roi}%`;
    }

    // Period button clicks
    periodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            periodBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPeriod = parseInt(btn.dataset.period);
             updateRewards();
        });
    });

    // Hashrate sliders
    hashrateSlider.addEventListener('input', (e) => {
        currentHashrate = parseInt(e.target.value);
        hashrateInput.value = currentHashrate;
        updateRewards();
    });

    // Hashrate input
    hashrateInput.addEventListener('input', (e) => {
        let value = parseInt(e.target.value) || 100;
        value = Math.max(100, Math.min(10000, value));
        currentHashrate = value;
        hashrateInput.value = value;
        hashrateSlider.value = value;
        updateRewards();
    });

    // Bitcoin price slider
    btcPriceSlider.addEventListener('input', (e) => {
        currentBtcPrice = parseInt(e.target.value);
        btcPriceInput.value = currentBtcPrice;
        updateRewards();
    });

    // Bitcoin price input
    btcPriceInput.addEventListener('input', (e) => {
        let value = parseInt(e.target.value) || 20000;
        value = Math.max(20000, Math.min(100000, value));
        currentBtcPrice = value;
        btcPriceInput.value = value;
        btcPriceSlider.value = value;
        updateRewards();
    });

    // Initial setup
    updateRewards();
});
