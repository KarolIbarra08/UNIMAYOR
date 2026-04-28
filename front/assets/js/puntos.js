let historialPuntosData = [];

async function inicializarVistaPuntos() {
    await cargarSelectsDePuntos();
    await obtenerHistorialDesdeAPI();
    renderizarTablaPuntos();

    // Lógica del formulario
    const form = document.getElementById('form-puntos');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); 
            
            // Sacamos el texto del criterio seleccionado (Ej: "Liderazgo")
            const selectCriterio = document.getElementById('select-puntos-criterio');
            const textoCriterio = selectCriterio.options[selectCriterio.selectedIndex].text.split(' (')[0];
            
            const datos = {
                id_estudiante: document.getElementById('select-puntos-estudiante').value,
                id_actividad: document.getElementById('select-puntos-actividad').value,
                criterio: textoCriterio,
                puntos_obtenidos: parseInt(selectCriterio.value),
                fecha: new Date().toISOString().split('T')[0] // Fecha de hoy automática
            };

            await asignarPuntosEnAPI(datos);
            form.reset(); 
        });
    }
}


//CARGAR SELECTS PUNTOS Y ESTUDIANTES
async function cargarSelectsDePuntos() {
    try {
        // Aprovechamos las rutas que ya existen
        const resEst = await fetch('http://localhost:3000/api/estudiantes');
        const estudiantes = await resEst.json();
        let estHTML = '<option value="" disabled selected>Seleccione estudiante</option>';
        
        estudiantes.forEach(e => estHTML += `<option value="${e.id_estudiante}">${e.nombre}</option>`);
        document.getElementById('select-puntos-estudiante').innerHTML = estHTML;

        const resAct = await fetch('http://localhost:3000/api/actividades');
        const actividades = await resAct.json();
        let actHTML = '<option value="" disabled selected>Seleccione actividad</option>';
       
        actividades.forEach(a => actHTML += `<option value="${a.id_actividad}">${a.nombre}</option>`);
        document.getElementById('select-puntos-actividad').innerHTML = actHTML;
    } catch (error) { console.error("Error cargando selects:", error); }
}

async function obtenerHistorialDesdeAPI() {
    try {
        const respuesta = await fetch('http://localhost:3000/criterios');
        historialPuntosData = await respuesta.json(); 
    } catch (error) { console.error("Error:", error); }
}

async function asignarPuntosEnAPI(datos) {
    try {
        const respuesta = await fetch('http://localhost:3000/criterios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (respuesta.ok) {
            alert('¡Puntos asignados exitosamente!');
            await obtenerHistorialDesdeAPI(); 
            renderizarTablaPuntos();       
        }
    } catch (error) { console.error("Error asignando puntos:", error); }
}

// RENDERIZADO VISUAL
function renderizarTablaPuntos() {
    const tbody = document.getElementById('tabla-puntos-body');
    if (!tbody) return;
    tbody.innerHTML = ''; 

    historialPuntosData.forEach(item => {
        // Determinar tamaño de la píldora azul según los puntos
        let criterio = 'corto';
        if(item.puntos_obtenidos >= 150) criterio = 'medio';
        if(item.puntos_obtenidos >= 200) criterio = 'largo';

        const fechaCorta = item.fecha ? item.fecha.split('T')[0] : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="estudiante-info">
                    <span class="estudiante-nombre">${item.nombre_estudiante}</span>
                    <span class="estudiante-id">${item.documento}</span>
                </div>
            </td>
            <td class="text-muted-cell">
                <div style="max-width: 180px; font-size: 0.85rem; line-height: 1.3;">
                    ${item.nombre_actividad}
                </div>
            </td>
            <td><span class="pill-criterio ${tamañoPildora}"></span></td>
            <td class="valor-puntos">+${item.puntos_obtenidos}</td>
            <td class="text-muted-cell">${fechaCorta}</td>
        `;
        tbody.appendChild(tr);
    });
}