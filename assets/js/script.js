const API_URL = "https://698a1bc4c04d974bc6a16911.mockapi.io/api/v1/devices";

/**
 * 1. GESTIÓN DE DISPOSITIVOS (CRUD)
 * Carga los datos en la tabla de index.html con botones de Editar y Eliminar
 */
async function loadDevicesCRUD() {
    try {
        const res = await fetch(API_URL);
        const devices = await res.json();
        const table = document.getElementById('deviceTable');
        table.innerHTML = '';
        
    devices.forEach(dev => {
    table.innerHTML += `
        <tr>
            <td class="fw-bold text-secondary">#${dev.id}</td>
            <td class="fw-semibold">${dev.name}</td>
            <td><span class="badge rounded-pill bg-light text-success border border-success-subtle">${dev.type}</span></td>
            <td class="text-end">
                <button onclick="editDevice('${dev.id}', '${dev.name}')" class="btn btn-edit btn-sm me-2">
                    <i class="bi bi-pencil-fill"></i> Editar
                </button>
                <button onclick="deleteDevice('${dev.id}')" class="btn btn-delete btn-sm">
                    <i class="bi bi-trash-fill"></i> Eliminar
                </button>
            </td>
        </tr>`;
});
    } catch (error) {
        console.error("Error al cargar dispositivos:", error);
    }
}

/**
 * 2. FUNCIÓN PARA CREAR
 * Envía un nuevo dispositivo a la API con la fecha actual del 2026
 */
async function createDevice() {
    const name = document.getElementById('devName').value;
    const type = document.getElementById('devType').value;
    
    if(!name || !type) return alert("Por favor llena ambos campos para continuar.");

    await fetch(API_URL, {
        method: 'POST',
        headers: {'content-type':'application/json'},
        body: JSON.stringify({
            name, 
            type, 
            status: false, 
            last_update: new Date().toISOString()
        })
    });

    // Limpiar campos y refrescar tabla
    document.getElementById('devName').value = '';
    document.getElementById('devType').value = '';
    loadDevicesCRUD();
}

/**
 * 3. FUNCIÓN PARA ELIMINAR
 * Remueve el dispositivo de la base de datos MockAPI
 */
async function deleteDevice(id) {
    if(confirm("¿Confirmas que deseas eliminar este equipo del inventario?")) {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        loadDevicesCRUD();
    }
}

/**
 * 4. FUNCIÓN PARA EDITAR (PUT)
 * Permite cambiar el nombre del dispositivo dinámicamente
 */
async function editDevice(id, oldName) {
    const newName = prompt("Nuevo nombre para el dispositivo:", oldName);
    
    if (newName && newName !== oldName) {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {'content-type':'application/json'},
            body: JSON.stringify({ 
                name: newName, 
                last_update: new Date().toISOString() 
            })
        });
        loadDevicesCRUD();
    }
}

/**
 * 5. LÓGICA PARA PANEL DE CONTROL
 * Carga las tarjetas interactivas con switches para ON/OFF
 */
async function loadControlPanel() {
    try {
        const res = await fetch(API_URL);
        const devices = await res.json();
        const container = document.getElementById('controlContainer');
        container.innerHTML = '';
        
        devices.forEach(dev => {
            container.innerHTML += `
                <div class="col-md-4">
                    <div class="card mb-3 shadow-sm control-card">
                        <div class="card-body text-center">
                            <i class="bi bi-cpu text-success fs-1 mb-3"></i>
                            <h5 class="fw-bold">${dev.name}</h5>
                            <p class="text-muted small">${dev.type}</p>
                            <div class="mb-3">
                                <span class="badge ${dev.status ? 'bg-success' : 'bg-secondary'} px-3">
                                    ${dev.status ? 'ACTIVO' : 'INACTIVO'}
                                </span>
                            </div>
                            <div class="form-check form-switch d-inline-block">
                                <input class="form-check-input shadow-none" type="checkbox" 
                                    ${dev.status ? 'checked' : ''} 
                                    onchange="toggleDevice('${dev.id}', ${dev.status})">
                            </div>
                        </div>
                    </div>
                </div>`;
        });
    } catch (error) {
        console.error("Error al cargar el panel de control:", error);
    }
}

/**
 * 6. FUNCIÓN TOGGLE (INTERRUPTOR)
 * Cambia el estado del switch en la base de datos
 */
async function toggleDevice(id, currentStatus) {
    await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {'content-type':'application/json'},
        body: JSON.stringify({
            status: !currentStatus, 
            last_update: new Date().toISOString()
        })
    });
    loadControlPanel();
}