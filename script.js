document.addEventListener('DOMContentLoaded', () => {

    
    const carruseles = document.querySelectorAll('.carrusel');

    carruseles.forEach(carrusel => {
        const inner = carrusel.querySelector('.carrusel-inner');
        const imagenes = carrusel.querySelectorAll('.carrusel-inner img');
        const botonPrev = carrusel.querySelector('.prev');
        const botonNext = carrusel.querySelector('.next');
        const indicatorsContainer = carrusel.querySelector('.carrusel-indicators');
        let currentIndex = 0;
        let intervalId;

        const updateCarousel = () => {
            inner.style.transform = `translateX(-${currentIndex * 100}%)`;
            updateIndicators();
        };

        const createIndicators = () => {
            if (!indicatorsContainer) return;
            imagenes.forEach((_, index) => {
                const indicator = document.createElement('span');
                indicator.classList.add('indicator');
                if (index === 0) {
                    indicator.classList.add('active');
                }
                indicator.addEventListener('click', () => {
                    currentIndex = index;
                    updateCarousel();
                    resetInterval();
                });
                indicatorsContainer.appendChild(indicator);
            });
        };

        const updateIndicators = () => {
            if (!indicatorsContainer) return;
            const indicators = indicatorsContainer.querySelectorAll('.indicator');
            indicators.forEach((indicator, index) => {
                if (index === currentIndex) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            });
        };
        
        const nextSlide = () => {
            currentIndex = (currentIndex + 1) % imagenes.length;
            updateCarousel();
        };

        const resetInterval = () => {
            clearInterval(intervalId);
            intervalId = setInterval(nextSlide, 3000);
        };

        if (botonNext && botonPrev) {
            botonNext.addEventListener('click', () => {
                nextSlide();
                resetInterval();
            });

            botonPrev.addEventListener('click', () => {
                currentIndex = (currentIndex - 1 + imagenes.length) % imagenes.length;
                updateCarousel();
                resetInterval();
            });
        }
        
        createIndicators();
        resetInterval();
    });


    if (document.querySelector('.catalogo') || document.querySelector('.catalogo-servicios')) {
        const botonesSolicitar = document.querySelectorAll('.agregar-carrito, .solicitar-servicio');
        botonesSolicitar.forEach(boton => {
            boton.addEventListener('click', (evento) => {
                const elementoPadre = evento.target.closest('.producto') || evento.target.closest('.servicio');
                const nombre = elementoPadre.querySelector('h3').textContent;
                const precioTexto = elementoPadre.querySelector('.precio').textContent;
                const precio = parseFloat(precioTexto.replace('$', ''));
                
                // --- CAMBIO CLAVE AQUÍ: Captura la URL de la imagen principal.
                // Busca la imagen que tiene el atributo 'data-imagen-principal'.
                let imagen = '';
                const imagenPrincipal = elementoPadre.querySelector('img[data-imagen-principal]');
                if (imagenPrincipal) {
                    imagen = imagenPrincipal.src;
                } else if (elementoPadre.querySelector('img')) {
                    // Si no tiene el atributo, usa la primera imagen que encuentre.
                    imagen = elementoPadre.querySelector('img').src;
                }
                
                const item = { nombre, precio, imagen, cantidad: 1 };
                
                agregarAlCarrito(item);
                alert(`${nombre} ha sido agregado al carrito.`);
            });
        });
    }

    // --- LÓGICA DE LA PÁGINA DEL CARRITO ---
    if (document.querySelector('.carrito-container')) {
        mostrarCarrito();
    }
});

// --- FUNCIONES DEL CARRITO DE COMPRAS ---
function agregarAlCarrito(producto) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const productoExistente = carrito.find(item => item.nombre === producto.nombre);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push(producto);
    }
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function mostrarCarrito() {
    const contenedor = document.querySelector('.carrito-container');
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let total = 0;

    contenedor.innerHTML = '';
    
    if (carrito.length === 0) {
        contenedor.innerHTML = '<p>Tu carrito de compras está vacío.</p>';
        return;
    }

    carrito.forEach((producto, index) => {
        const item = document.createElement('div');
        item.classList.add('carrito-item');
        
        const imagenHTML = producto.imagen ? `<img src="${producto.imagen}" alt="${producto.nombre}">` : '';

        item.innerHTML = `
            ${imagenHTML}
            <div class="item-info">
                <h4>${producto.nombre} (x${producto.cantidad})</h4>
                <p>Precio: $${(producto.precio * producto.cantidad).toFixed(2)}</p>
            </div>
            <button class="eliminar-item" data-index="${index}">Eliminar</button>
        `;
        contenedor.appendChild(item);
        total += producto.precio * producto.cantidad;
    });

    const totalDiv = document.createElement('div');
    totalDiv.classList.add('total-compra');
    totalDiv.innerHTML = `
        <h3>Total: $${total.toFixed(2)}</h3>
        <a href="agradecimiento.html" class="boton-comprar">Comprar</a>
    `;
    contenedor.appendChild(totalDiv);

    document.querySelectorAll('.eliminar-item').forEach(boton => {
        boton.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            eliminarDelCarrito(index);
        });
    });

    const botonComprar = document.querySelector('.boton-comprar');
    if (botonComprar) {
        botonComprar.addEventListener('click', limpiarCarrito);
    }
}

function eliminarDelCarrito(index) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carrito.splice(index, 1);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarCarrito();
}

function limpiarCarrito() {
    localStorage.removeItem('carrito');
}