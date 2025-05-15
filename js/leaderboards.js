document.addEventListener('DOMContentLoaded', function() {
    // Dark mode toggle functionality
    const darkModeToggle = document.getElementById('darkModeToggle');
    const html = document.documentElement;
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', function() {
            html.classList.toggle('dark');
            const isDark = html.classList.contains('dark');
            localStorage.setItem('darkMode', isDark ? 'dark' : 'light');
        });
    }

    // Check for saved dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'dark') {
        html.classList.add('dark');
    }

    // Format numbers with commas
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    // Format Bitcoin values
    function formatBitcoin(value) {
        return parseFloat(value).toFixed(8);
    }

    // Update all formatted numbers
    document.querySelectorAll('.format-number').forEach(element => {
        const value = element.textContent;
        element.textContent = formatNumber(value);
    });

    document.querySelectorAll('.format-bitcoin').forEach(element => {
        const value = element.textContent;
        element.textContent = formatBitcoin(value);
    });

    // Add hover effects to miner cards
    document.querySelectorAll('.miner-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.classList.add('transform', 'scale-105');
            this.classList.add('shadow-lg');
        });

        card.addEventListener('mouseleave', function() {
            this.classList.remove('transform', 'scale-105');
            this.classList.remove('shadow-lg');
        });
    });
});
