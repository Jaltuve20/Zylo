// sales_note_backend.js (Versión con Buscador Interactivo y Dropdown)

const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const saveButton = document.querySelector('.topbar .primary-btn');
    const clientNameInput = document.getElementById('clientName');
    const clientRUCInput = document.getElementById('clientRUC');
    const productDetailsBody = document.getElementById('productDetails');
    
    // ELEMENTOS DEL BUSCADOR (DEBEN COINCIDIR CON EL HTML ACTUALIZADO)
    const productSearchInput = document.getElementById('productSearch');
    const searchResultsDropdown = document.getElementById('searchResults');
    
    let currentProducts = []; 

    // ----------------------------------------------------------------
    // FUNCIÓN DE CARGA INICIAL
    // ----------------------------------------------------------------
    async function loadProducts() {
        try {
            const response = await fetch(`${API_URL}/products`);
            currentProducts = await response.json();
            
            productDetailsBody.innerHTML = ''; 
            updateTotals(); 
            
        } catch (error) {
            console.error('Error al cargar productos del backend:', error);
            // Mostrar un mensaje de error si el servidor no está disponible.
            if (document.getElementById('subtotalValue').textContent === '$0.00') {
                console.log('Error de conexión, revisa node server.js');
            }
        }
    }
    
    // ----------------------------------------------------------------
    // LÓGICA DE AÑADIR PRODUCTO Y TOTALES
    // ----------------------------------------------------------------

    // Función para añadir/incrementar un producto a la tabla
    function addProductToTable(product, qty = 1) {
        const existingRow = productDetailsBody.querySelector(`tr[data-product-id="${product.id}"]`);
        
        // Simulación de stock disponible (para no exceder la cantidad en BD)
        const availableStock = currentProducts.find(p => p.id === product.id)?.stock || 0;

        if (existingRow) {
            const qtyInput = existingRow.querySelector('.qty-input');
            let newQty = parseInt(qtyInput.value) + qty;
            
            if (newQty > availableStock) {
                alert(`No puedes añadir más. Stock máximo: ${availableStock}`);
                return;
            }

            qtyInput.value = newQty;
            updateRow(existingRow, product);
        } else {
            if (qty > availableStock) {
                 alert(`No hay suficiente stock disponible (${availableStock}).`);
                 return;
            }

            const total = (qty * product.price).toFixed(2);
            
            const row = document.createElement('tr');
            row.dataset.productId = product.id; 
            row.innerHTML = `
                <td data-label="CANT."><input type="number" value="${qty}" min="1" max="${availableStock}" class="qty-input"></td>
                <td data-label="DESCRIPCIÓN">${product.name}</td>
                <td data-label="PRECIO UNIT.">$${product.price.toFixed(2)}</td>
                <td data-label="SUBTOTAL">$${total}</td>
                <td data-label="ACCIÓN"><button class="action-icon delete-item-btn"><i class="fas fa-times"></i></button></td>
            `;
            productDetailsBody.appendChild(row);

            row.querySelector('.qty-input').addEventListener('input', () => updateRow(row, product));
        }
        
        updateTotals();
    }
    
    function updateRow(row, product) {
        const qty = parseInt(row.querySelector('.qty-input').value) || 0;
        const total = qty * product.price;
        row.cells[3].textContent = `$${total.toFixed(2)}`;
        updateTotals();
    }

    function updateTotals() {
        let subtotalItems = 0;
        
        productDetailsBody.querySelectorAll('tr').forEach(row => {
            const totalText = row.cells[3].textContent.replace('$', '').trim();
            subtotalItems += parseFloat(totalText) || 0;
        });
        
        const igvRate = 0.12;
        const subtotal = subtotalItems;
        const igv = subtotal * igvRate;
        const totalFinal = subtotal + igv;

        document.getElementById('subtotalValue').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('taxValue').textContent = `$${igv.toFixed(2)}`;
        document.getElementById('totalValue').textContent = `$${totalFinal.toFixed(2)}`;
    }

    // ----------------------------------------------------------------
    // LÓGICA DEL BUSCADOR DE PRODUCTOS (EN TIEMPO REAL)
    // ----------------------------------------------------------------

    productSearchInput.addEventListener('input', () => {
        const searchTerm = productSearchInput.value.trim().toLowerCase();
        
        if (searchTerm.length < 2) {
            searchResultsDropdown.style.display = 'none';
            searchResultsDropdown.innerHTML = '';
            return;
        }

        const filteredProducts = currentProducts.filter(product => 
            product.name.toLowerCase().includes(searchTerm) || 
            product.id.toString().includes(searchTerm)
        );

        renderSearchResults(filteredProducts);
    });

    function renderSearchResults(products) {
        searchResultsDropdown.innerHTML = '';
        
        if (products.length === 0) {
            searchResultsDropdown.innerHTML = '<div class="search-result-item" style="justify-content: center; color: #aaa;">No se encontraron productos.</div>';
            searchResultsDropdown.style.display = 'block';
            return;
        }

        products.slice(0, 10).forEach(product => { 
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('search-result-item');
            itemDiv.dataset.productId = product.id;
            
            itemDiv.innerHTML = `
                <span>${product.name}</span>
                <span>$${product.price.toFixed(2)} | Stock: ${product.stock}</span>
            `;

            // CRÍTICO: Manejar el clic del resultado
            itemDiv.addEventListener('click', () => {
                // Añadir el producto encontrado
                addProductToTable(product, 1);
                productSearchInput.value = ''; 
                searchResultsDropdown.style.display = 'none'; 
            });

            searchResultsDropdown.appendChild(itemDiv);
        });

        searchResultsDropdown.style.display = 'block';
    }
    
    // Ocultar el dropdown si se hace clic fuera del área de búsqueda
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.product-search-area')) {
            searchResultsDropdown.style.display = 'none';
        }
    });


    // ----------------------------------------------------------------
    // FUNCIÓN DE GUARDADO (POST al Backend)
    // ----------------------------------------------------------------
    saveButton.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const itemsToSave = [];
        productDetailsBody.querySelectorAll('tr').forEach(row => {
            const productId = parseInt(row.dataset.productId);
            const qty = parseInt(row.querySelector('.qty-input').value) || 0;
            const priceText = row.cells[2].textContent.replace('$', '').trim();
            const price = parseFloat(priceText) || 0;
            const name = row.cells[1].textContent.trim();
            
            if (qty > 0 && productId) {
                itemsToSave.push({
                    productId: productId,
                    qty: qty,
                    price: price.toFixed(2),
                    name: name
                });
            }
        });

        if (itemsToSave.length === 0) {
            alert('Debe añadir al menos un producto a la venta.');
            return;
        }
        
        const saleData = {
            clientName: clientNameInput.value.trim() || "Cliente Final",
            clientRuc: clientRUCInput.value.trim() || "N/A",
            items: itemsToSave
        };
        
        try {
            const response = await fetch(`${API_URL}/sales`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(saleData),
            });
            
            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('zyloSaleData', JSON.stringify(result.transaction));
                
                alert(`¡Venta #${result.transaction.id} registrada con éxito!\nStock descontado.`);
                
                window.open('print_receipt.html', '_blank');

                clientNameInput.value = '';
                clientRUCInput.value = '';
                productSearchInput.value = ''; 
                productDetailsBody.innerHTML = ''; 
                loadProducts(); 
                
            } else {
                alert(`Error al guardar la venta: ${result.message}`);
            }

        } catch (error) {
            console.error('Error de red o servidor:', error);
            alert('No se pudo conectar con el servidor (http://localhost:3000). Asegúrate de que esté ejecutándose.');
        }
    });
    
    // ----------------------------------------------------------------
    // INICIALIZACIÓN
    // ----------------------------------------------------------------
    loadProducts();

    productDetailsBody.addEventListener('click', (e) => {
        if (e.target.closest('.delete-item-btn')) {
            e.target.closest('tr').remove();
            updateTotals();
        }
    });
    
    productDetailsBody.addEventListener('input', (e) => {
        const row = e.target.closest('tr');
        if (e.target.classList.contains('qty-input') && row) {
            const productId = parseInt(row.dataset.productId);
            const product = currentProducts.find(p => p.id === productId);
            if (product) {
                updateRow(row, product);
            }
        }
    });
});