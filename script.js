// Dados da sua planilha TETS1.xlsx
const salesData = [
    { produto: 'BRINDES', quantidade: 31 },
    { produto: 'CAPAS', quantidade: 9 },
    { produto: 'CARREGADOR', quantidade: 2 },
    { produto: 'CHIP', quantidade: 23 },
    { produto: 'DESCONTO', quantidade: 42 },
    { produto: 'FONES', quantidade: 1 },
    { produto: 'HONOR', quantidade: 31 },
    { produto: 'PAGAMENTOS', quantidade: 20 },
    { produto: 'PELICULA 3D', quantidade: 1 },
    { produto: 'POCO', quantidade: 20 },
    { produto: 'REALME', quantidade: 9 },
    { produto: 'REDMI', quantidade: 8 },
    { produto: 'ROCK SPACE', quantidade: 30 },
];

// Paleta de cores para os gráficos
const customColors = [
    '#4299e1', '#667eea', '#48bb78', '#f6ad55', '#ecc94b',
    '#ed64a6', '#9f7aea', '#fc8181', '#718096', '#38b2ac',
    '#ed8936', '#c05621', '#9b2c2c'
];

document.addEventListener('DOMContentLoaded', () => {
    // Ordena os dados do maior para o menor antes de qualquer processamento
    const sortedData = [...salesData].sort((a, b) => b.quantidade - a.quantidade);
    
    const totalVendas = calcularTotalVendas(sortedData);
    
    // 1. Melhoria no Resumo de Vendas
    atualizarResumo(totalVendas);
    
    // 2. Melhoria no Gráfico de Barras
    const { labels: barLabels, data: barData } = extrairDadosParaGraficos(sortedData);
    criarGraficoDeBarras(barLabels, barData);
    
    // 3. Melhoria no Gráfico de Donut (antes Pizza)
    const { labels: donutLabels, data: donutData } = agruparDadosParaDonut(sortedData);
    criarGraficoDeDonut(donutLabels, donutData, totalVendas);
    
    // 4. Melhoria na Tabela de Detalhes
    preencherTabelaDeVendas(sortedData, totalVendas);
});

// FUNÇÕES AUXILIARES

function calcularTotalVendas(data) {
    return data.reduce((sum, item) => sum + item.quantidade, 0);
}

function atualizarResumo(total) {
    document.getElementById('totalVendas').textContent = total;
}

function extrairDadosParaGraficos(data) {
    const labels = data.map(item => item.produto);
    const chartData = data.map(item => item.quantidade);
    return { labels, data: chartData };
}

// Nova função para agrupar dados para o gráfico de donut
function agruparDadosParaDonut(data, threshold = 0.05) {
    const total = calcularTotalVendas(data);
    let labels = [];
    let donutData = [];
    let outros = { produto: 'Outros', quantidade: 0 };

    data.forEach(item => {
        if ((item.quantidade / total) >= threshold) {
            labels.push(item.produto);
            donutData.push(item.quantidade);
        } else {
            outros.quantidade += item.quantidade;
        }
    });

    if (outros.quantidade > 0) {
        labels.push(outros.produto);
        donutData.push(outros.quantidade);
    }
    return { labels, data: donutData };
}

function criarGraficoDeBarras(labels, data) {
    const ctx = document.getElementById('barChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Quantidade Vendida',
                data: data,
                backgroundColor: customColors,
                borderColor: '#fff',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }, // Remove a legenda para um visual mais limpo
                tooltip: {
                    callbacks: {
                        label: function(tooltipItem) {
                            return `${tooltipItem.label}: ${tooltipItem.raw} unidades`;
                        }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
}

// Nova função para criar o gráfico de donut
function criarGraficoDeDonut(labels, data, total) {
    const ctx = document.getElementById('pieChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut', // Alterado para 'doughnut'
        data: {
            labels: labels,
            datasets: [{
                label: 'Participação nas Vendas (%)',
                data: data,
                backgroundColor: customColors,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            cutout: '70%', // Cria o buraco no meio
            plugins: {
                legend: {
                    position: 'right',
                },
                tooltip: {
                    callbacks: {
                        label: function(tooltipItem) {
                            const percentage = ((tooltipItem.raw / total) * 100).toFixed(1);
                            return `${tooltipItem.label}: ${percentage}%`;
                        }
                    }
                }
            }
        }
    });
}

function preencherTabelaDeVendas(data, total) {
    const tableBody = document.getElementById('salesTableBody');
    tableBody.innerHTML = '';

    data.forEach(item => {
        const row = document.createElement('tr');
        const percentage = ((item.quantidade / total) * 100).toFixed(1);
        
        row.innerHTML = `
            <td>${item.produto}</td>
            <td>${item.quantidade}</td>
            <td>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${percentage}%"></div>
                    <span class="progress-text">${percentage}%</span>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}