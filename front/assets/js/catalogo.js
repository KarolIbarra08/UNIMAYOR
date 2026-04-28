let catalogoData = [];

async function inicializarVistaCatalogo() {
    await obtenerProductosDesdeAPI();
    renderizarProductos();


    // MODAL CREAR PRODUCTO
    const modalCrear = document.getElementById('modal-nuevo-producto');
    const formCrear = document.getElementById('form-producto');

    document.getElementById('btn-nuevo-producto').addEventListener('click', () => modalCrear.classList.add('show-modal'));
    
    const cerrarModalCrear = () => {
        modalCrear.classList.remove('show-modal');
        formCrear.reset();
    };
    
    document.getElementById('btn-cerrar-x-prod').addEventListener('click', cerrarModalCrear);
    document.getElementById('btn-cancelar-prod').addEventListener('click', cerrarModalCrear);

    formCrear.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        const datos = {
            nombre: document.getElementById('prod-nombre').value,
            puntos_requeridos: document.getElementById('prod-puntos').value,
            stock: document.getElementById('prod-stock').value,
            descripcion: document.getElementById('prod-desc').value
        };
        await crearProductoEnAPI(datos);
        cerrarModalCrear();
    });


    //MODAL EDITAR PRODUCTO
    const modalEditar = document.getElementById('modal-editar-producto');
    const formEditar = document.getElementById('form-editar-producto');

    const cerrarModalEditar = () => modalEditar.classList.remove('show-modal');

    document.getElementById('btn-cerrar-x-edit-prod').addEventListener('click', cerrarModalEditar);
    document.getElementById('btn-cancelar-edit-prod').addEventListener('click', cerrarModalEditar);

    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-prod-id').value;
        const datos = {
            nombre: document.getElementById('edit-prod-nombre').value,
            puntos_requeridos: document.getElementById('edit-prod-puntos').value,
            stock: document.getElementById('edit-prod-stock').value,
            descripcion: document.getElementById('edit-prod-desc').value
        };
        await actualizarProductoEnAPI(id, datos);
        cerrarModalEditar();
    });
}


// OBTENER PRODUCTO
async function obtenerProductosDesdeAPI() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/productos');
        catalogoData = await respuesta.json(); 
    } catch (error) { console.error("Error cargando productos:", error); }
}


//CREAR PRODUCTO
async function crearProductoEnAPI(datos) {
    try {
        const respuesta = await fetch('http://localhost:3000/api/productos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (respuesta.ok) {
            await obtenerProductosDesdeAPI(); 
            renderizarProductos();       
        }
    } catch (error) { console.error("Error creando:", error); }
}


//ACTUALIZAR PRODUCTO
async function actualizarProductoEnAPI(id, datos) {
    try {
        const respuesta = await fetch(`http://localhost:3000/api/productos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (respuesta.ok) {
            await obtenerProductosDesdeAPI(); 
            renderizarProductos();       
        }
    } catch (error) { console.error("Error actualizando:", error); }
}


//ELIMINAR PRODUCTO
window.eliminarProducto = async function(id) {
    if (confirm('¿Desea eliminar este producto del catálogo?')) {
        try {
            const respuesta = await fetch(`http://localhost:3000/api/productos/${id}`, { method: 'DELETE' });
            if (respuesta.ok) {
                catalogoData = catalogoData.filter(p => p.id_producto != id);
                renderizarProductos();
            }
        } catch (error) { console.error("Error eliminando:", error); }
    }
}

window.editarProducto = function(id) {
    const prod = catalogoData.find(p => p.id_producto == id);
    if (prod) {
        document.getElementById('edit-prod-id').value = prod.id_producto;
        document.getElementById('edit-prod-nombre').value = prod.nombre;
        document.getElementById('edit-prod-puntos').value = prod.puntos_requeridos;
        document.getElementById('edit-prod-stock').value = prod.stock;
        document.getElementById('edit-prod-desc').value = prod.descripcion;
        
        document.getElementById('modal-editar-producto').classList.add('show-modal');
    }
}


// VISUALIZACION
function renderizarProductos() {
    const container = document.getElementById('catalogo-container');
    if (!container) return;
    container.innerHTML = '';

    if (catalogoData.length === 0) {
        container.innerHTML = '<p style="color:#666; grid-column: 1 / -1; padding: 15px;" >  No hay productos en el catálogo. ¡Agrega uno nuevo!</p>';
        return;
    }

    catalogoData.forEach(prod => {
        // Renderizamos las tarjetas HTML con los datos
        container.innerHTML += `
            <div class="producto-card">
                <div class="producto-img"><i class="fa-solid fa-box-open"></i></div>
                <h3 class="producto-titulo">${prod.nombre}</h3>
                <div class="pill-criterio medio" style="margin-bottom: 10px;"></div>
                <p class="producto-desc">${prod.descripcion || 'Sin descripción'}</p>
                <div class="producto-stats">
                    <div>Valor en Puntos<br><span class="stat-valor">${prod.puntos_requeridos}</span></div>
                    <div style="text-align: right;">Stock<br><span class="stat-stock">${prod.stock}</span></div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button class="btn-outline" onclick="editarProducto(${prod.id_producto})">
                        <i class="fa-regular fa-pen-to-square"></i> Editar
                    </button>
                    <button class="btn-outline" style="color: #dc3545; flex-grow: 0; width: 40px;" onclick="eliminarProducto(${prod.id_producto})">
                        <i class="fa-regular fa-trash-can"></i> Eliminar
                    </button>
                </div>
            </div>
        `;
    });
}