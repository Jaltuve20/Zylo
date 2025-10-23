// receipt_loader.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Obtener los datos guardados en localStorage
    const storedData = localStorage.getItem('zyloSaleData');
    
    if (!storedData) {
        // En caso de error, muestra los datos estáticos que quedaron en el HTML
        return; 
    }

    const data = JSON.parse(storedData);

    // 2. Insertar detalles de Cliente/Venta
    document.getElementById('receipt-id').textContent = data.id;
    // CRÍTICO: Reemplaza el nombre estático con el nombre guardado en el backend
    document.getElementById('receipt-client').textContent = data.clientName; 
    document.getElementById('receipt-ruc').textContent = data.clientRuc;
    document.getElementById('receipt-date').textContent = data.date;
    document.getElementById('receipt-time').textContent = data.time;

    // 3. Insertar Detalle de Productos
    const itemsBody = document.getElementById('receipt-items-body');
    itemsBody.innerHTML = ''; 
    
    data.items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="qty">${item.qty}</td>
            <td class="desc">${item.name}</td>
            <td class="price">${item.price}</td>
            <td class="total">${item.total}</td>
        `;
        itemsBody.appendChild(row);
    });

    // 4. Insertar Totales
    document.getElementById('receipt-subtotal').textContent = data.totals.subtotal;
    document.getElementById('receipt-igv').textContent = data.totals.igv;
    document.getElementById('receipt-total-final').textContent = data.totals.totalFinal;
    document.getElementById('receipt-legend').textContent = `SON: ${data.totals.totalFinal} SOLES`; 

    // 5. Disparar la impresión automática
    window.onload = function() {
        setTimeout(() => {
            window.print();
        }, 500); 
    }
});