let chartEvolucion = null;
let chartPuntosArea = null;

async function inicializarVistaDashboard() {
    try {
        // CARGAR LAS 3 TARJETAS NUMÉRICAS
        const resStats = await fetch('http://localhost:3000/api/dashboard/stats');
        const stats = await resStats.json();
        
        document.getElementById('dash-act').innerText = stats.actividades;
        document.getElementById('dash-part').innerText = stats.participaciones;
        document.getElementById('dash-pts').innerText = stats.puntos;

        // CARGAR GRÁFICO DE LÍNEAS (Evolución)
        const resEvo = await fetch('http://localhost:3000/api/dashboard/evolucion');
        const dataEvo = await resEvo.json();
        
        const ctxEvo = document.getElementById('chart-evolucion').getContext('2d');
        if (chartEvolucion) chartEvolucion.destroy(); // Destruye el anterior si existe
        
        chartEvolucion = new Chart(ctxEvo, {
            type: 'line',
            data: {
                labels: dataEvo.map(d => d.fecha.split('T')[0]),
                datasets: [{
                    label: 'Participaciones',
                    data: dataEvo.map(d => d.cantidad),
                    borderColor: '#004fb6',
                    backgroundColor: 'rgba(0, 79, 182, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // CARGAR GRÁFICO DE BARRAS (Puntos por Área)
        const resPuntos = await fetch('http://localhost:3000/api/dashboard/puntos-area');
        const dataPuntos = await resPuntos.json();
        
        const ctxPuntos = document.getElementById('chart-puntos-area').getContext('2d');
        if (chartPuntosArea) chartPuntosArea.destroy(); // Destruye el anterior si existe
        
        chartPuntosArea = new Chart(ctxPuntos, {
            type: 'bar',
            data: {
                labels: dataPuntos.map(d => d.area),
                datasets: [{
                    label: 'Puntos Entregados',
                    data: dataPuntos.map(d => d.total_puntos),
                    backgroundColor: '#fbbc04',
                    borderRadius: 6
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

    } catch (error) {
        console.error("Error cargando el dashboard:", error);
    }
}