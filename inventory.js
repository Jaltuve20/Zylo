document.addEventListener('DOMContentLoaded', () => {
    // 1. Selector de Elementos Clave
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    const addProductBtn = document.getElementById('addProductBtn');
    const tableBody = document.querySelector('.inventory-table tbody');
    const paginationButtons = document.querySelectorAll('.pagination-buttons .control-btn');
    const paginationInfo = document.querySelector('.pagination-controls p');
    
    const allRows = Array.from(tableBody.querySelectorAll('tr'));
    
    // Variables de Paginación (Simulación)
    const itemsPerPage = 10;
    const totalItems = 55;
    
    let currentPage = 1; 
    let currentFilteredRows = [...allRows]; 

    // ---------------------------------------------
    // 2. FUNCIÓN: BUSCADOR (Filtrar Tabla)
    // ---------------------------------------------

    const filterTable = () => {
        const searchText = searchInput.value.toLowerCase().trim();
        
        currentFilteredRows = allRows.filter(row => {
            const rowText = row.textContent.toLowerCase();
            return rowText.includes(searchText);
        });

        // Reiniciar la paginación a la primera página después de buscar
        currentPage = 1;
        updateTableDisplay();
    };

    // Event listeners para el buscador
    searchBtn.addEventListener('click', filterTable);
    searchInput.addEventListener('input', filterTable); 

    // ---------------------------------------------
    // 3. FUNCIÓN: PAGINACIÓN (Mostrar Filas y Actualizar Controles)
    // ---------------------------------------------

    const updateTableDisplay = () => {
        // 1. Ocultar todas las filas
        allRows.forEach(row => row.style.display = 'none');

        const startIndex = (currentPage - 1) * itemsPerPage;
        
        // 2. Mostrar solo las filas de la página actual
        const rowsToShow = currentFilteredRows.slice(startIndex, startIndex + itemsPerPage);
        rowsToShow.forEach(row => row.style.display = 'table-row');

        // 3. Actualizar el texto de la información de paginación
        const currentTotal = currentFilteredRows.length;
        const currentEndIndex = Math.min(startIndex + rowsToShow.length, currentTotal);
        const currentStart = currentTotal > 0 ? startIndex + 1 : 0;
        
        paginationInfo.textContent = `Mostrando ${currentStart} a ${currentEndIndex} de ${currentTotal} productos`;

        // 4. Actualizar el estado de los botones de paginación
        const actualTotalPages = Math.ceil(currentTotal / itemsPerPage);
        
        paginationButtons.forEach(button => {
            const page = parseInt(button.textContent);
            button.classList.remove('active', 'disabled');

            if (button.textContent.includes('chevron-left')) {
                button.disabled = (currentPage === 1);
                if (button.disabled) button.classList.add('disabled');
            } else if (button.textContent.includes('chevron-right')) {
                button.disabled = (currentPage === actualTotalPages || currentTotal === 0);
                if (button.disabled) button.classList.add('disabled');
            } else if (!isNaN(page)) {
                if (page === currentPage) {
                    button.classList.add('active');
                }
                if (page > actualTotalPages) {
                    button.style.display = 'none';
                } else {
                    button.style.display = 'inline-block';
                }
            }
        });
    };
    
    // Event listeners para los botones de paginación
    paginationButtons.forEach(button => {
        button.addEventListener('click', () => {
            const buttonText = button.textContent.trim();

            if (button.classList.contains('disabled')) return;

            if (buttonText.includes('chevron-left')) {
                currentPage = Math.max(1, currentPage - 1);
            } else if (buttonText.includes('chevron-right')) {
                const actualTotalPages = Math.ceil(currentFilteredRows.length / itemsPerPage);
                currentPage = Math.min(actualTotalPages, currentPage + 1);
            } else {
                const newPage = parseInt(buttonText);
                if (!isNaN(newPage)) {
                    currentPage = newPage;
                }
            }
            updateTableDisplay();
        });
    });

    // ---------------------------------------------
    // 4. FUNCIONALIDAD DEL MODAL (Añadir Producto)
    // ---------------------------------------------
    const modal = document.getElementById('addProductModal');
    const closeBtn = document.querySelector('.close-btn');
    const form = document.getElementById('productForm');

    // Muestra el modal
    addProductBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    // Oculta el modal al hacer clic en (x)
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        form.reset(); 
    });

    // Oculta el modal al hacer clic fuera
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
            form.reset();
        }
    });

    // Manejar el envío del formulario (simulación)
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const productName = document.getElementById('productName').value;
        const productStock = document.getElementById('productStock').value;
        
        alert(`¡Producto Agregado (Simulado)!\n\nProducto: ${productName}\nStock: ${productStock}\n\nLa tabla se actualizaría en una aplicación real.`);
        
        // Cerrar modal y limpiar
        modal.style.display = 'none';
        form.reset();
    });
    
    // ---------------------------------------------
    // 5. INICIALIZACIÓN
    // ---------------------------------------------
    
    // Inicializar la visualización de la tabla al cargar la página
    updateTableDisplay();

    // Event listeners para los botones de acción (Editar/Eliminar)
    tableBody.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        const row = target.closest('tr');
        const productId = row.querySelector('td[data-label="ID"]').textContent;
        const productName = row.querySelector('td[data-label="Producto"]').textContent;

        if (target.classList.contains('edit-btn')) {
            alert(`¡FUNCIONALIDAD SIMULADA!\n\nEditando el producto: ${productId} - ${productName}`);
        } else if (target.classList.contains('delete-btn')) {
            if (confirm(`¿Estás seguro de que quieres ELIMINAR el producto: ${productId} - ${productName}?`)) {
                alert(`¡FUNCIONALIDAD SIMULADA!\n\nProducto ${productId} eliminado. (La eliminación real requeriría backend).`);
                // Aquí se llamaría a la API y se re-renderizaría la tabla.
            }
        }
    });
});