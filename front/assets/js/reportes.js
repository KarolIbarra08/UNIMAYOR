let miGraficoAreas = null; // Variable global para guardar el gráfico y evitar que se duplique

async function inicializarVistaReportes() {
    await cargarRankingEstudiantes();
    await cargarGraficoAreas();
}

// CARGAR TABLA DE RANKING
async function cargarRankingEstudiantes() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/reportes/ranking-estudiantes');
        const ranking = await respuesta.json();
        
        const tbody = document.getElementById('tabla-ranking-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        ranking.forEach((estudiante, index) => {
            const posicion = index + 1;
            // Si es el #1, le ponemos una corona dorada
            let iconoMedalla = `<span style="font-weight: bold; color: #555;">${posicion}</span>`;
            if (posicion === 1) iconoMedalla = `<i class="fa-solid fa-crown" style="color: #fbbc04; font-size: 1.2rem;"></i>`;
            if (posicion === 2) iconoMedalla = `<i class="fa-solid fa-medal" style="color: #C0C0C0; font-size: 1.2rem;"></i>`;
            if (posicion === 3) iconoMedalla = `<i class="fa-solid fa-medal" style="color: #cd7f32; font-size: 1.2rem;"></i>`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="text-align: center;">${iconoMedalla}</td>
                <td style="font-weight: 600;">${estudiante.nombre}</td>
                <td class="text-muted-cell">${estudiante.programa}</td>
                <td style="color: #28a745; font-weight: 800; font-size: 1.1rem;">${estudiante.puntos_acumulados} pts</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error cargando el ranking:", error);
    }
}

// DIBUJAR GRÁFICO CON CHART.JS
async function cargarGraficoAreas() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/reportes/actividades-area');
        const datos = await respuesta.json();

        // Extraemos los nombres de las áreas y sus totales en dos arreglos separados
        const nombresAreas = datos.map(item => item.area);
        const totalesActividades = datos.map(item => item.total_actividades);

        const ctx = document.getElementById('grafico-areas').getContext('2d');

        // Si ya existe un gráfico anterior, lo destruimos para redibujar uno limpio
        if (miGraficoAreas) {
            miGraficoAreas.destroy();
        }

        // Creamos el nuevo gráfico de barras
        miGraficoAreas = new Chart(ctx, {
            type: 'bar', // Tipo de gráfico: barras
            data: {
                labels: nombresAreas, // Los nombres abajo
                datasets: [{
                    label: 'Cantidad de Actividades',
                    data: totalesActividades, // Los números que dan la altura
                    backgroundColor: 'rgba(0, 79, 182, 0.7)', // Azul Unimayor transparente
                    borderColor: 'rgba(0, 79, 182, 1)', // Azul Unimayor sólido
                    borderWidth: 2,
                    borderRadius: 6 // Bordes redondeados en las barras
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false, // Permite que ocupe todo el alto del contenedor
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 } // Solo números enteros
                    }
                },
                plugins: {
                    legend: { display: false } // Oculta la leyenda superior porque es obvia
                }
            }
        });

    } catch (error) {
        console.error("Error cargando gráfico:", error);
    }
}