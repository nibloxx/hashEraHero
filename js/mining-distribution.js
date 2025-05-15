// Mining Distribution Chart
document.addEventListener('DOMContentLoaded', function() {
    const ctx = document.getElementById('miningDistributionChart').getContext('2d');
    
    // Data for the pie chart
    const data = {
        labels: ['Miner A', 'Miner B', 'Miner C', 'Hosting Rewards'],
        datasets: [{
            data: [0.00325, 0.00280, 0.00190, 0.00150],
            backgroundColor: [
                '#10b981', // emerald-500
                '#4ade80', // green-400
                '#2dd4bf', // teal-400
                '#06b6d4', // cyan-500
            ],
            borderColor: [
                '#10b981',
                '#4ade80',
                '#2dd4bf',
                '#06b6d4',
            ],
            borderWidth: 1
        }]
    };

    // Chart configuration
    const config = {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            return `${label}: ${value.toFixed(5)} BTC`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true
            }
        }
    };

    // Initialize the chart
    const miningDistributionChart = new Chart(ctx, config);

    // Update chart colors based on theme
    function updateChartColors(isDark) {
        const colors = isDark ? {
            backgroundColor: [
                '#059669', // emerald-600
                '#22c55e', // green-500
                '#14b8a6', // teal-500
                '#0891b2', // cyan-600
            ],
            borderColor: [
                '#059669',
                '#22c55e',
                '#14b8a6',
                '#0891b2',
            ]
        } : {
            backgroundColor: [
                '#10b981', // emerald-500
                '#4ade80', // green-400
                '#2dd4bf', // teal-400
                '#06b6d4', // cyan-500
            ],
            borderColor: [
                '#10b981',
                '#4ade80',
                '#2dd4bf',
                '#06b6d4',
            ]
        };

        miningDistributionChart.data.datasets[0].backgroundColor = colors.backgroundColor;
        miningDistributionChart.data.datasets[0].borderColor = colors.borderColor;
        miningDistributionChart.update();
    }

    // Listen for theme changes
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        updateChartColors(true);
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        updateChartColors(e.matches);
    });
});
