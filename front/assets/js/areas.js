let areasData = [];

async function inicializarVistaAreas() {
    await obtenerAreasDesdeAPI();
    renderizarTablaAreas();
}


// OBTENER AREAS
async function obtenerAreasDesdeAPI() {
    try {
        const response = await fetch('http://localhost:3000/areas');
        areasData = await response.json();
    } catch (error) {
        console.error("No se pudo cargar las áreas:", error);
    }
}


// TABLA
function renderizarTablaAreas() {
    const tbody = document.getElementById('tabla-areas-body');

    tbody.innerHTML = '';
    areasData.map(area => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td class="cell-nombre">${area.nombre_area}</td>
            <td class="cell-objetivo">${area.descripcion_area}</td>
            <td><span class="pill-blue">${area.linea_estrategica}</span></td>
            <td class="cell-acciones"></td>
        `;

        tbody.appendChild(tr);
    });
}