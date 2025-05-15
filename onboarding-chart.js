// Configuration et création du graphique
document.addEventListener('DOMContentLoaded', async function() {
    const ctx = document.getElementById('roiChart').getContext('2d');
    
    try {
        // Récupération des données Bitcoin des 12 derniers mois
        const today = new Date();
        const oneYearAgo = new Date(today.setFullYear(today.getFullYear() - 1));
        const response = await axios.get(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart/range?vs_currency=usd&from=${Math.floor(oneYearAgo.getTime() / 1000)}&to=${Math.floor(Date.now() / 1000)}`);
        
        // Traitement des données
        const prices = response.data.prices;
        const monthlyPrices = [];
        const labels = [];
        
        // Extraction d'un prix par mois
        for (let i = 0; i < 12; i++) {
            const index = Math.floor((prices.length / 12) * i);
            monthlyPrices.push(prices[index][1]);
            const date = new Date(prices[index][0]);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        }

        // Calcul du ROI pour l'achat direct
        const initialPrice = monthlyPrices[0];
        const buyingData = monthlyPrices.map(price => ((price - initialPrice) / initialPrice) * 100);

        // Calcul du ROI pour le mining avec intérêt composé
        const miningData = [];
        const monthlyHashPower = 100; // TH/s
        const monthlyMiningCost = 5000; // $ (équipement + électricité)
        const monthlyBTCReward = 0.1; // BTC estimé par mois pour 100 TH/s
        let accumulatedBTC = 0;
        let totalInvestment = monthlyMiningCost;

        for (let i = 0; i < 12; i++) {
            accumulatedBTC += monthlyBTCReward;
            const btcValue = accumulatedBTC * monthlyPrices[i];
            const roi = ((btcValue - totalInvestment) / totalInvestment) * 100;
            miningData.push(roi);
            totalInvestment += monthlyMiningCost;
        }

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Mining ROI (%)',
                        data: miningData,
                        borderColor: '#F7931A',
                        backgroundColor: 'rgba(247, 147, 26, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Buying ROI (%)',
                        data: buyingData,
                        borderColor: '#4A90E2',
                        backgroundColor: 'rgba(74, 144, 226, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        align: 'start',
                        labels: {
                            color: '#fff',
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 14,
                                family: "'Inter', sans-serif",
                                weight: '600'
                            },
                            boxWidth: 10,
                            boxHeight: 10
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#fff',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(2)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#fff',
                            callback: function(value) {
                                return value.toFixed(0) + '%';
                            }
                        },
                        title: {
                            display: true,
                            text: 'Return on Investment (%)',
                            color: '#fff'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#fff'
                        }
                    }
                }
            }
        });

        // Animations GSAP
        gsap.from('.chart-container', {
            duration: 1,
            y: 50,
            opacity: 0,
            ease: 'power3.out'
        });

        gsap.from('.chart-title', {
            duration: 1,
            y: -30,
            opacity: 0,
            ease: 'power3.out',
            delay: 0.3
        });

        gsap.from('.chart-legend', {
            duration: 1,
            y: 30,
            opacity: 0,
            ease: 'power3.out',
            delay: 0.6
        });
    } catch (error) {
        console.error('Error fetching Bitcoin data:', error);
        // Afficher un message d'erreur à l'utilisateur
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message';
        errorMessage.style.color = 'white';
        errorMessage.style.textAlign = 'center';
        errorMessage.innerHTML = 'Unable to load Bitcoin data. Please try again later.';
        document.querySelector('.chart-container').appendChild(errorMessage);
    }
});
