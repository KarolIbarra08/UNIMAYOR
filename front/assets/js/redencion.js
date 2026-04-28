let historialRedencionData = [];
let listaProductosDisponibles = [];

async function inicializarVistaRedencion() {
    await cargarSelectsDeRedencion();
    await obtenerHistorialRedencionAPI();
    renderizarTablaRedencion();

    // Evento para que al seleccionar un producto, se muestre su costo automáticamente
    const selectProducto = document.getElementById('select-red-producto');
    if (selectProducto) {
        selectProducto.addEventListener('change', function() {
            // Buscamos el producto seleccionado en nuestra lista guardada
            const idSeleccionado = this.value;
            const producto = listaProductosDisponibles.find(p => p.id_producto == idSeleccionado);
            
            if (producto) {
                // Escribimos el costo en el input bloqueado
                document.getElementById('input-red-costo').value = producto.puntos_requeridos;
            }
        });
    }

    // Evento al enviar el formulario (Confirmar Canje)
    const form = document.getElementById('form-redencion');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); 
            
            const costo = document.getElementById('input-red-costo').value;
            
            if(!costo) {
                alert("Por favor seleccione un producto válido.");
                return;
            }

            const datos = {
                id_estudiante: document.getElementById('select-red-estudiante').value,
                id_producto: document.getElementById('select-red-producto').value,
                puntos_usados: parseInt(costo),
                fecha: new Date().toISOString().split('T')[0] // Fecha de hoy
            };

            await procesarRedencionEnAPI(datos);
            form.reset(); 
            document.getElementById('input-red-costo').value = ''; // Limpiar el costo
        });
    }
}



async function cargarSelectsDeRedencion() {
    try {
        // Cargar Estudiantes
        const resEst = await fetch('http://localhost:3000/api/estudiantes');
        const estudiantes = await resEst.json();
        let estHTML = '<option value="" disabled selected>Seleccione estudiante</option>';
        estudiantes.forEach(e => estHTML += `<option value="${e.id_estudiante}">${e.nombre}</option>`);
        document.getElementById('select-red-estudiante').innerHTML = estHTML;

        // Cargar Productos (Solo los que tienen stock > 0)
        const resProd = await fetch('http://localhost:3000/api/productos');
        listaProductosDisponibles = await resProd.json();
        let prodHTML = '<option value="" disabled selected>Seleccione producto</option>';
        
        listaProductosDisponibles.forEach(p => {
            if(p.stock > 0) {
                prodHTML += `<option value="${p.id_producto}">${p.nombre} (Stock: ${p.stock})</option>`;
            }
        });
        document.getElementById('select-red-producto').innerHTML = prodHTML;

    } catch (error) { console.error("Error cargando selects:", error); }
}

async function obtenerHistorialRedencionAPI() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/redencion');
        historialRedencionData = await respuesta.json(); 
    } catch (error) { console.error("Error:", error); }
}

async function procesarRedencionEnAPI(datos) {
    try {
        const respuesta = await fetch('http://localhost:3000/api/redencion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        if (respuesta.ok) {
            alert('¡Canje realizado exitosamente! Puntos descontados.');
            await cargarSelectsDeRedencion(); 
            await obtenerHistorialRedencionAPI(); 
            renderizarTablaRedencion();       
        } else {
            // Si el backend nos mandó un error (ej. Saldo insuficiente), lo extraemos y lo mostramos
            const errorData = await respuesta.json();
            alert("⚠️ " + errorData.error);
        }
    } catch (error) { 
        console.error("Error canjeando puntos:", error); 
        alert("Ocurrió un error de conexión.");
    }
}

// RENDERIZADO VISUAL
function renderizarTablaRedencion() {
    const tbody = document.getElementById('tabla-redencion-body');
    if (!tbody) return;
    tbody.innerHTML = ''; 

    historialRedencionData.forEach(item => {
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
                <strong>${item.nombre_producto}</strong>
            </td>
            <td class="valor-puntos" style="color: #dc3545;">-${item.puntos_usados}</td>
            <td class="text-muted-cell">${fechaCorta}</td>
        `;
        tbody.appendChild(tr);
    });
}