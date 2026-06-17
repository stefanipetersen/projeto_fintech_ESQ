document.addEventListener('DOMContentLoaded', () => {
    // Sidebar Drawer Logic
    const drawerToggleBtn = document.getElementById('drawer-toggle');
    const drawerCloseBtn = document.getElementById('drawer-close');
    const sidebar = document.getElementById('sidebar');

    if(drawerToggleBtn) {
        drawerToggleBtn.addEventListener('click', () => toggleDrawer(true));
    }
    
    if(drawerCloseBtn) {
        drawerCloseBtn.addEventListener('click', () => toggleDrawer(false));
    }

    function toggleDrawer(show) {
        if(!sidebar) return;
        if(show) {
            sidebar.classList.remove('-translate-x-full');
        } else {
            sidebar.classList.add('-translate-x-full');
        }
    }

    // Initialize Charts
    setTimeout(initCharts, 100);
});

let chartsInitialized = false;

function initCharts() {
    if (chartsInitialized) return;
    
    // Chart.js global defaults for Tech Dark Theme
    Chart.defaults.color = '#8B949E';
    Chart.defaults.font.family = "'Outfit', sans-serif";
    Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.05)';

    // Tech Colors
    const primary = '#00F0FF';
    const primaryGlow = 'rgba(0, 240, 255, 0.1)';
    const error = '#FF003C';
    const errorGlow = 'rgba(255, 0, 60, 0.1)';

    // 1. Fluxo de Caixa (Line Chart)
    const ctxCashflow = document.getElementById('cashflowChart');
    if (ctxCashflow) {
        new Chart(ctxCashflow, {
            type: 'line',
            data: {
                labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
                datasets: [
                    {
                        label: 'Inflow',
                        data: [12000, 15000, 14000, 14500, 15500, 15200, 0, 0, 0, 0, 0, 0],
                        borderColor: primary,
                        backgroundColor: primaryGlow,
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: primary,
                        pointBorderColor: '#050505',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Outflow',
                        data: [8000, 9500, 7500, 8200, 9000, 4850, 0, 0, 0, 0, 0, 0],
                        borderColor: error,
                        backgroundColor: errorGlow,
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: error,
                        pointBorderColor: '#050505',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8 } },
                    tooltip: { 
                        mode: 'index', 
                        intersect: false,
                        backgroundColor: 'rgba(15, 15, 20, 0.9)',
                        titleColor: '#FFF',
                        bodyColor: '#8B949E',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: { beginAtZero: true, border: { dash: [4, 4] } },
                    x: { border: { display: false }, grid: { display: false } }
                }
            }
        });
    }

    // 2. Gastos por Categoria (Doughnut Chart)
    const ctxExpenses = document.getElementById('expensesChart');
    if (ctxExpenses) {
        new Chart(ctxExpenses, {
            type: 'doughnut',
            data: {
                labels: ['Moradia', 'Alimentação', 'Transporte', 'Lazer'],
                datasets: [{
                    data: [1500, 1200, 800, 1350],
                    backgroundColor: ['#00F0FF', '#B026FF', '#00FF41', '#FFDD00'],
                    borderWidth: 2,
                    borderColor: '#050505',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '80%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 15, 20, 0.9)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                }
            }
        });
    }

    chartsInitialized = true;
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}
