let productosGlobal = [];
let carrito = [];

let cantidadItems = 0;
let totalAcumulado = 0;

const productosContainer = document.getElementById('productos-container');
const listaCarrito = document.getElementById('lista-carrito');
const totalSpan = document.getElementById('total');
const btnVaciar = document.getElementById('btn-vaciar');
const badge = document.getElementById('badge');

const msgVacioId = 'msg-vacio';

function updateBadge() {
    if (badge) {
        badge.textContent = cantidadItems;
    }
}

function updateTotal() {
    const totalFormateado = '$' + totalAcumulado.toLocaleString('es-CR', { 
        minimumFractionDigits: 2,
        maximumFractionDigits: 2 
    });
    
    if (totalSpan) {
        totalSpan.textContent = totalFormateado;
    }
}

function mostrarMensajeVacio() {
    const existeMsg = document.getElementById(msgVacioId);
    
    if (carrito.length === 0) {
        if (!existeMsg) {
            const li = document.createElement('li');
            li.id = msgVacioId;
            li.className = 'carrito-vacio';
            li.style.display = 'block';
            li.innerHTML = '🛒 El carrito está vacío';
            listaCarrito.appendChild(li);
        }
    } else {
        if (existeMsg) {
            existeMsg.remove();
        }
    }
}

function eliminarItem(li, precio, cantidadItem = 1) {
    totalAcumulado -= (precio * cantidadItem);
    cantidadItems -= cantidadItem;
    li.remove();
    updateTotal();
    updateBadge();
    mostrarMensajeVacio();
}

function actualizarCarrito() {
    const itemsCarrito = listaCarrito.querySelectorAll(`li:not(#${msgVacioId})`);
    itemsCarrito.forEach(li => li.remove());
    
    if (carrito.length === 0) {
        mostrarMensajeVacio();
        return;
    }
    
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        
        const li = document.createElement('li');
        li.setAttribute('data-id', item.id);
        li.innerHTML = `
            <div class="info-producto">
                <strong>${item.nombre}</strong>
                <br>
                <small>Cantidad: ${item.cantidad} x $${item.precio.toLocaleString()}</small>
            </div>
            <div class="acciones-producto">
                <strong>$${subtotal.toLocaleString()}</strong>
                <button class="btn-eliminar ms-2" data-id="${item.id}">✕</button>
            </div>
        `;
        
        const btnEliminar = li.querySelector('.btn-eliminar');
        
        btnEliminar.addEventListener('click', () => {
            eliminarItem(li, item.precio, item.cantidad);
            carrito = carrito.filter(p => p.id !== item.id);
        });
        
        listaCarrito.appendChild(li);
    });
    
    mostrarMensajeVacio();
}

function agregarAlCarrito(event) {
    const boton = event.currentTarget;
    const id = parseInt(boton.getAttribute('data-id'));
    const nombre = boton.getAttribute('data-nombre');
    const precio = parseInt(boton.getAttribute('data-precio'));
    
    const productoExistente = carrito.find(item => item.id === id);
    
    if (productoExistente) {
        productoExistente.cantidad++;
        cantidadItems++;
        totalAcumulado += precio;
    } else {
        carrito.push({
            id: id,
            nombre: nombre,
            precio: precio,
            cantidad: 1
        });
        cantidadItems++;
        totalAcumulado += precio;
    }
    
    updateBadge();
    updateTotal();
    actualizarCarrito();
    
    const textoOriginal = boton.innerHTML;
    boton.innerHTML = '✓ Agregado! 🎉';
    boton.style.transform = 'scale(0.95)';
    setTimeout(() => {
        boton.innerHTML = textoOriginal;
        boton.style.transform = 'scale(1)';
    }, 500);
}

function vaciarCarrito() {
    if (carrito.length === 0) {
        return;
    }
    
    if (confirm('¿Estás seguro de que quieres vaciar todo el carrito?')) {
        const items = listaCarrito.querySelectorAll(`li:not(#${msgVacioId})`);
        items.forEach(li => li.remove());
        
        carrito = [];
        cantidadItems = 0;
        totalAcumulado = 0;
        
        updateBadge();
        updateTotal();
        mostrarMensajeVacio();
    }
}

async function cargarProductos() {
    try {
        const response = await fetch('productos.json');
        
        if (!response.ok) throw new Error('Error al cargar productos');
        
        const data = await response.json();
        productosGlobal = data.productos;
        renderizarProductos();
        
    } catch (error) {
        if (productosContainer) {
            productosContainer.innerHTML = '<div class="alert alert-danger">Error al cargar productos</div>';
        }
    }
}

function renderizarProductos() {
    if (!productosContainer) return;
    
    productosContainer.innerHTML = '';
    
    productosGlobal.forEach(producto => {
        const col = document.createElement('div');
        col.className = 'col-12 col-sm-6 col-md-4 col-lg-3';
        col.innerHTML = `
            <div class="card h-100">
                <div class="card-body text-center">
                    <div class="genero">${producto.genero || 'Hip Hop'}</div>
                    <h5 class="card-title">${producto.icono || '🎵'} ${producto.nombre}</h5>
                    <p class="artista text-muted">${producto.artista}</p>
                    <p class="anio">📅 ${producto.anio} | ${producto.pais === 'USA' ? '🇺🇸 USA' : '🇫🇷 Francia'}</p>
                    <p class="precio">${producto.precio_formateado}</p>
                    <button class="btn btn-agregar w-100" 
                            data-id="${producto.id}"
                            data-nombre="${producto.nombre} - ${producto.artista}" 
                            data-precio="${producto.precio}">
                        🛒 Agregar al carrito
                    </button>
                </div>
            </div>
        `;
        productosContainer.appendChild(col);
    });
    
    document.querySelectorAll('.btn-agregar').forEach(boton => {
        boton.addEventListener('click', agregarAlCarrito);
    });
}

if (btnVaciar) {
    btnVaciar.addEventListener('click', vaciarCarrito);
}

cargarProductos();
mostrarMensajeVacio();