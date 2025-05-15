// Dark mode management
function initializeDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const html = document.documentElement;
    
    // Check for saved dark mode preference
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
        html.classList.add('dark');
    }
    
    // Toggle dark mode
    darkModeToggle.addEventListener('click', () => {
        html.classList.toggle('dark');
        localStorage.setItem('darkMode', html.classList.contains('dark'));
    });
}

// Bitcoin price updates
function initializeBitcoinPrice() {
    const priceElement = document.getElementById('btcPrice');
    const changeElement = document.getElementById('btcPriceChange');
    
    function updatePrice() {
        fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true')
            .then(response => response.json())
            .then(data => {
                const price = data.bitcoin.usd;
                const change = data.bitcoin.usd_24h_change;
                
                // Update price with animation
                priceElement.classList.add('updating');
                priceElement.textContent = `$${price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}`;
                
                // Update change percentage
                const changeText = change >= 0 ? `+${change.toFixed(2)}%` : `${change.toFixed(2)}%`;
                changeElement.textContent = changeText;
                changeElement.className = `text-sm font-medium ${change >= 0 ? 'text-green-400' : 'text-red-400'}`;
                
                // Remove animation class
                setTimeout(() => {
                    priceElement.classList.remove('updating');
                }, 1000);
            })
            .catch(error => console.error('Error fetching Bitcoin price:', error));
    }
    
    // Update immediately and then every 30 seconds
    updatePrice();
    setInterval(updatePrice, 30000);
}

// Active page highlighting
function setActivePage() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath.endsWith(href)) {
            link.classList.add('active');
        }
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeDarkMode();
    initializeBitcoinPrice();
    setActivePage();
});
