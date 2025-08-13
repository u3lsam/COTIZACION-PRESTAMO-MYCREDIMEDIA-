document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los elementos del DOM
    const quoteForm = document.getElementById('quote-form');
    const resultadoArea = document.getElementById('resultado-area');
    const resultadoTexto = document.getElementById('resultado-texto');
    const copiarBtn = document.getElementById('copiar-btn');
    const historialLista = document.getElementById('historial-lista');

    // Cargar cotizaciones guardadas al iniciar
    cargarHistorial();

    // Evento principal del formulario
    quoteForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const cotizacion = leerDatosDelFormulario();
        cotizacion.id = Date.now(); // ID único basado en la fecha
        cotizacion.fecha = new Date().toISOString();

        const texto_final = generarTextoCotizacion(cotizacion);

        resultadoTexto.textContent = texto_final;
        resultadoArea.style.display = 'block';

        guardarCotizacion(cotizacion);
        cargarHistorial(); // Refrescar la lista
    });

    // Evento del botón de copiar
    copiarBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(resultadoTexto.textContent)
            .then(() => {
                const originalText = copiarBtn.textContent;
                copiarBtn.textContent = '¡Copiado! 👍';
                copiarBtn.disabled = true;
                setTimeout(() => {
                    copiarBtn.textContent = originalText;
                    copiarBtn.disabled = false;
                }, 2000);
            });
    });

    // --- FUNCIONES DEL HISTORIAL ---

    function leerDatosDelFormulario() {
        return {
            nombre_cliente: document.getElementById('nombre_cliente').value,
            monto_total: document.getElementById('monto_total').value,
            numero_cuotas: document.getElementById('numero_cuotas').value,
            marca_vehiculo: document.getElementById('marca_vehiculo').value,
            modelo_vehiculo: document.getElementById('modelo_vehiculo').value,
            ano_vehiculo: document.getElementById('ano_vehiculo').value,
            cuotas_iniciales_monto: document.getElementById('cuotas_iniciales_monto').value,
            cuotas_siguientes_monto: document.getElementById('cuotas_siguientes_monto').value,
            inicial_gps_kogarantia: document.getElementById('inicial_gps_kogarantia').value,
        };
    }

    function popularFormulario(cotizacion) {
        document.getElementById('nombre_cliente').value = cotizacion.nombre_cliente;
        document.getElementById('monto_total').value = cotizacion.monto_total;
        document.getElementById('numero_cuotas').value = cotizacion.numero_cuotas;
        document.getElementById('marca_vehiculo').value = cotizacion.marca_vehiculo;
        document.getElementById('modelo_vehiculo').value = cotizacion.modelo_vehiculo;
        document.getElementById('ano_vehiculo').value = cotizacion.ano_vehiculo;
        document.getElementById('cuotas_iniciales_monto').value = cotizacion.cuotas_iniciales_monto;
        document.getElementById('cuotas_siguientes_monto').value = cotizacion.cuotas_siguientes_monto;
        document.getElementById('inicial_gps_kogarantia').value = cotizacion.inicial_gps_kogarantia;
        window.scrollTo(0, 0); // Subir al inicio de la página
    }

    function generarTextoCotizacion(data) {
        const formatCurrency = (value) => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(value);
        const numero_cuotas_iniciales = 15;

        return `COTIZACIÓN PARA: ${data.nombre_cliente.toUpperCase()}
-----------------------------------
POR EL MONTO DE ${formatCurrency(data.monto_total)} A ${data.numero_cuotas} CUOTAS POR ${data.marca_vehiculo.toUpperCase()} ${data.modelo_vehiculo.toUpperCase()} ${data.ano_vehiculo}
LAS PRIMERAS ${numero_cuotas_iniciales} CUOTAS:         ${formatCurrency(data.cuotas_iniciales_monto)}
A PARTIR DE LA CUOTA ${numero_cuotas_iniciales + 1}:      ${formatCurrency(data.cuotas_siguientes_monto)}
INICIALES DE GPS Y KOGARANTIA: ${formatCurrency(data.inicial_gps_kogarantia)}

CLIENTE DEBE TRAER MOVIMIENTOS BANCARIOS O EVIDENCIA DE INGRESOS DE LOS ÚLTIMOS 3 MESES Y VENIR EN EL VEHÍCULO.`;
    }

    function guardarCotizacion(cotizacion) {
        let cotizaciones = JSON.parse(localStorage.getItem('cotizacionesHistorial')) || [];
        cotizaciones.push(cotizacion);
        localStorage.setItem('cotizacionesHistorial', JSON.stringify(cotizaciones));
    }


    function cargarHistorial() {
        let cotizaciones = JSON.parse(localStorage.getItem('cotizacionesHistorial')) || [];
        historialLista.innerHTML = ''; // Limpiar la lista actual

        // Ordenar de la más reciente a la más antigua
        cotizaciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        if (cotizaciones.length === 0) {
            historialLista.innerHTML = '<p>No hay cotizaciones guardadas.</p>';
            return;
        }

        cotizaciones.forEach(coti => {
            const li = document.createElement('li');
            const fechaFormateada = new Date(coti.fecha).toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });
            
            li.innerHTML = `
                <div>
                    <strong>${coti.nombre_cliente}</strong><br>
                    <small>${fechaFormateada} - ${coti.marca_vehiculo} ${coti.modelo_vehiculo}</small>
                </div>
                <div class="historial-botones">
                    <button class="secondary" data-id="${coti.id}" name="cargar">Cargar</button>
                    <button class="outline" data-id="${coti.id}" name="borrar">Borrar</button>
                </div>
            `;
            historialLista.appendChild(li);
        });
    }
    
    // Delegación de eventos para los botones de la lista
    historialLista.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        if (!id) return;

        let cotizaciones = JSON.parse(localStorage.getItem('cotizacionesHistorial')) || [];
        
        if (e.target.name === 'borrar') {
            const nuevasCotizaciones = cotizaciones.filter(c => c.id != id);
            localStorage.setItem('cotizacionesHistorial', JSON.stringify(nuevasCotizaciones));
            cargarHistorial(); // Recargar la lista
        }

        if (e.target.name === 'cargar') {
            const cotizacionACargar = cotizaciones.find(c => c.id == id);
            if (cotizacionACargar) {
                popularFormulario(cotizacionACargar);
            }
        }
    });
});