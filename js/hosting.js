document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const addMinerBtn = document.querySelector('button:has(span:contains("Add Miner"))');
    const addMinerModal = document.getElementById('addMinerModal');
    const closeModalBtn = addMinerModal.querySelector('button:has(svg path[d*="M6 18L18 6"])');
    const copyBtn = addMinerModal.querySelector('button:has(span:contains("Copy"))');
    const connectionString = addMinerModal.querySelector('input[readonly]');
    const cancelBtn = addMinerModal.querySelector('button:contains("Cancel")');

    // Modal Management
    function showModal() {
        addMinerModal.classList.remove('hidden');
        addMinerModal.classList.add('flex');
        // Add fade-in animation classes here if needed
    }

    function hideModal() {
        addMinerModal.classList.add('hidden');
        addMinerModal.classList.remove('flex');
        // Add fade-out animation classes here if needed
    }

    // Copy to Clipboard
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = `
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span>Copied!</span>
            `;
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    }

    // Event Listeners
    addMinerBtn.addEventListener('click', showModal);
    closeModalBtn.addEventListener('click', hideModal);
    cancelBtn.addEventListener('click', hideModal);
    copyBtn.addEventListener('click', () => copyToClipboard(connectionString.value));

    // Close modal when clicking outside
    addMinerModal.addEventListener('click', (e) => {
        if (e.target === addMinerModal) {
            hideModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !addMinerModal.classList.contains('hidden')) {
            hideModal();
        }
    });

    // Update Bitcoin Price Banner
    function updateBitcoinPrice() {
        fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true')
            .then(response => response.json())
            .then(data => {
                const price = data.bitcoin.usd;
                const change = data.bitcoin.usd_24h_change;
                
                document.getElementById('btcPrice').textContent = `$${price.toLocaleString()}`;
                const changeElement = document.getElementById('btcPriceChange');
                changeElement.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
                changeElement.className = `text-xs font-medium ${change >= 0 ? 'text-green-400' : 'text-red-400'}`;
            })
            .catch(error => console.error('Error fetching Bitcoin price:', error));
    }

    // Update price every minute
    updateBitcoinPrice();
    setInterval(updateBitcoinPrice, 60000);

    // Real-time Updates Simulation
    setInterval(() => {
        updateMinerStats();
    }, 30000); // Update every 30 seconds
});

function updateMinerStats() {
    // Simulate real-time updates for miners
    document.querySelectorAll('.miner-card').forEach(card => {
        // Update hash rate with small random variations
        const hashRateElement = card.querySelector('[data-stat="hashrate"]');
        if (hashRateElement) {
            const currentRate = parseFloat(hashRateElement.textContent);
            const variation = (Math.random() - 0.5) * 0.5; // +/- 0.5 MH/s
            hashRateElement.textContent = (currentRate + variation).toFixed(1) + ' MH/s';
        }

        // Update last active time
        const lastActiveElement = card.querySelector('[data-stat="lastActive"]');
        if (lastActiveElement) {
            const minutes = Math.floor(Math.random() * 5);
            lastActiveElement.textContent = minutes === 0 ? 'Just now' : `${minutes} minutes ago`;
        }
    });
}

// Helper function for button text matching
Element.prototype.contains = function(text) {
    return this.textContent.includes(text);
};
