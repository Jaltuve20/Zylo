// transactions.js

const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('transactionsTableBody'); 
    
    function getStatusClass(type) {
        if (type === 'SALIDA') return 'status-out';
        if (type === 'ENTRADA') return 'status-ok';
        return 'status-low'; 
    }

    // --- FUNCIÓN PRINCIPAL DE CARGA DE DATOS ---
    async function loadTransactions() {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #aaa;">Cargando historial de transacciones...</td></tr>';

        try {
            const response = await fetch(`${API_URL}/transactions`);
            const transactions = await response.json();

            tableBody.innerHTML = ''; 

            if (transactions.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #888;">No hay transacciones registradas aún. ¡Crea una venta!</td></tr>';
                return;
            }
            
            for (let i = 0; i < transactions.length; i++) {
                const trx = transactions[i];
                
                const date = new Date(trx.created_at).toLocaleString('es-ES', { 
                    year: 'numeric', month: '2-digit', day: '2-digit', 
                    hour: '2-digit', minute: '2-digit' 
                });
                
                const totalAmount = parseFloat(trx.total).toFixed(2);
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td data-label="ID Transacción">${trx.transaction_id}</td>
                    <td data-label="Fecha y Hora">${date}</td>
                    <td data-label="Cliente/Descripción">${trx.client_name}</td> 
                    <td><span class="${getStatusClass(trx.transaction_type)}" data-label="Tipo">${trx.transaction_type}</span></td>
                    <td data-label="Total Venta">$${totalAmount}</td>
                    <td data-label="Detalles">
                        <button class="action-icon detail-btn" data-trx-id="${trx.transaction_id}">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                `;
                
                // Animación de fila (fade-in)
                row.classList.add('fade-in-row');
                row.style.animationDelay = `${i * 0.05}s`; 
                
                tableBody.appendChild(row);
            }
            
            // Listener para el botón "Ver Boleta"
            tableBody.addEventListener('click', (e) => {
                const detailButton = e.target.closest('.detail-btn');
                if (detailButton) {
                    const transactionId = detailButton.dataset.trxId;
                    handleViewReceipt(transactionId);
                }
            });


        } catch (error) {
            console.error('Error al cargar las transacciones:', error);
            tableBody.innerHTML = '<tr><td colspan="6" style="color: #ff5252; text-align: center; padding: 20px;">Error de conexión con el servidor (http://localhost:3000 inactivo).</td></tr>';
        }
    }
    
    // --- FUNCIÓN QUE MANEJA EL CLIC DEL OJO ---
    async function handleViewReceipt(transactionId) {
        
        try {
            // Petición real al backend para obtener los detalles completos (RUC y productos)
            const response = await fetch(`${API_URL}/sales/${transactionId}/details`);
            
            if (!response.ok) {
                throw new Error('Error al obtener los detalles de la venta.');
            }

            const receiptData = await response.json();

            // Guardar los datos completos y detallados en localStorage
            localStorage.setItem('zyloSaleData', JSON.stringify(receiptData));

            // Abrir la boleta de impresión
            window.open('print_receipt.html', '_blank');

        } catch (error) {
            console.error('Error al cargar la boleta:', error);
            alert('No se pudo cargar la boleta. Verifique el servidor.');
        }
    }

    loadTransactions();
});