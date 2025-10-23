// server.js
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

// Configuración de Middlewares
app.use(cors()); 
app.use(express.json()); 

// ----------------------------------------------------------------
// 1. INICIALIZACIÓN DE LA BASE DE DATOS (SQLite)
// ----------------------------------------------------------------

const db = new Database('zylo_inventory.db', { verbose: console.log }); 

function initializeDatabase() {
    // Tabla de Productos (Stock)
    db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            stock INTEGER NOT NULL
        );
    `);

    // Tabla de Transacciones (Resumen: incluye RUC)
    db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY,
            transaction_id TEXT UNIQUE NOT NULL,
            client_name TEXT NOT NULL,
            client_ruc TEXT, 
            total REAL NOT NULL,
            igv REAL NOT NULL,
            transaction_type TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    
    // Tabla de Detalles de Transacción (Productos vendidos en la boleta)
    db.exec(`
        CREATE TABLE IF NOT EXISTS transaction_details (
            id INTEGER PRIMARY KEY,
            transaction_id TEXT NOT NULL,
            product_name TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price REAL NOT NULL,
            total_line REAL NOT NULL,
            FOREIGN KEY(transaction_id) REFERENCES transactions(transaction_id)
        );
    `);

    // Insertar productos de ejemplo si la tabla está vacía
    const stmt = db.prepare('SELECT COUNT(*) AS count FROM products');
    if (stmt.get().count === 0) {
        db.exec(`
            INSERT INTO products (id, name, price, stock) VALUES
            (101, 'Laptop Modelo Z', 1250.00, 50),
            (102, 'Cable Tipo C (3m)', 5.00, 200),
            (103, 'Mouse Ergonómico RGB', 45.00, 75);
        `);
    }
    console.log("Base de datos inicializada con éxito.");
}

initializeDatabase();


// ----------------------------------------------------------------
// 2. ENDPOINTS (API REST)
// ----------------------------------------------------------------

/** [GET] /api/products */
app.get('/api/products', (req, res) => {
    try {
        const products = db.prepare('SELECT id, name, price, stock FROM products').all();
        res.json(products);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ message: 'Error al cargar productos.' });
    }
});


/** [GET] /api/transactions */
app.get('/api/transactions', (req, res) => {
    try {
        const transactions = db.prepare('SELECT * FROM transactions ORDER BY created_at DESC').all();
        res.json(transactions);
    } catch (error) {
        console.error('Error al obtener transacciones:', error);
        res.status(500).json({ message: 'Error al cargar el historial de transacciones.' });
    }
});


/** [GET] /api/sales/:transactionId/details */
app.get('/api/sales/:transactionId/details', (req, res) => {
    const { transactionId } = req.params;
    
    try {
        const transactionStmt = db.prepare('SELECT * FROM transactions WHERE transaction_id = ?');
        const transaction = transactionStmt.get(transactionId);

        if (!transaction) {
            return res.status(404).json({ message: 'Transacción no encontrada.' });
        }

        const detailsStmt = db.prepare('SELECT product_name AS name, quantity AS qty, unit_price AS price, total_line AS total FROM transaction_details WHERE transaction_id = ?');
        const items = detailsStmt.all(transactionId);
        
        const responseData = {
            id: transaction.transaction_id,
            clientName: transaction.client_name,
            clientRuc: transaction.client_ruc, 
            date: new Date(transaction.created_at).toLocaleDateString('es-ES'),
            time: new Date(transaction.created_at).toLocaleTimeString('es-ES', { hour12: false }),
            items: items.map(item => ({
                ...item,
                price: parseFloat(item.price).toFixed(2),
                total: parseFloat(item.total).toFixed(2),
            })), 
            totals: {
                subtotal: (transaction.total - transaction.igv).toFixed(2),
                igv: transaction.igv.toFixed(2),
                totalFinal: transaction.total.toFixed(2),
            }
        };

        res.json(responseData);
    } catch (error) {
        console.error('Error al obtener detalles de la venta:', error);
        res.status(500).json({ message: 'Error al cargar detalles de la transacción.' });
    }
});


/** [POST] /api/sales */
app.post('/api/sales', (req, res) => {
    const { clientName, clientRuc, items } = req.body;
    let totalItems = 0;

    // Lógica de Numeración y Cálculo
    const lastIdStmt = db.prepare('SELECT COUNT(id) AS count FROM transactions');
    const transactionCount = lastIdStmt.get().count;
    const newTransactionId = 'TRX-' + (transactionCount + 1).toString().padStart(5, '0');

    const igvRate = 0.12;
    for (const item of items) {
        const price = parseFloat(item.price); 
        const qty = parseInt(item.qty);
        totalItems += (price * qty);
    }

    const subtotal = totalItems;
    const igv = subtotal * igvRate;
    const totalFinal = subtotal + igv;


    try {
        db.transaction(() => { 
            // 1. Guardar la Transacción principal (con RUC)
            const insertTransaction = db.prepare(`
                INSERT INTO transactions (transaction_id, client_name, client_ruc, total, igv, transaction_type)
                VALUES (?, ?, ?, ?, ?, ?)
            `);
            insertTransaction.run(newTransactionId, clientName, clientRuc, totalFinal.toFixed(2), igv.toFixed(2), 'SALIDA');
            
            // 2. Descuento de STOCK y guardado de DETALLES
            const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
            const insertDetail = db.prepare(`
                INSERT INTO transaction_details (transaction_id, product_name, quantity, unit_price, total_line)
                VALUES (?, ?, ?, ?, ?)
            `);

            for (const item of items) {
                const totalLine = parseFloat(item.qty) * parseFloat(item.price);
                
                // Descuento de stock
                updateStock.run(item.qty, item.productId); 
                
                // Guardado del detalle del producto
                insertDetail.run(
                    newTransactionId, 
                    item.name, 
                    item.qty, 
                    item.price, 
                    totalLine.toFixed(2)
                );
            }
        })(); 

        // 3. Respuesta con los datos completos
        res.status(201).json({
            message: 'Venta registrada con éxito.',
            transaction: {
                id: newTransactionId,
                clientName: clientName,
                clientRuc: clientRuc || 'N/A', 
                date: new Date().toLocaleDateString('es-ES'),
                time: new Date().toLocaleTimeString('es-ES', { hour12: false }),
                items: items, 
                totals: {
                    subtotal: subtotal.toFixed(2),
                    igv: igv.toFixed(2),
                    totalFinal: totalFinal.toFixed(2),
                }
            }
        });

    } catch (error) {
        console.error('Error al registrar la venta:', error);
        res.status(500).json({ message: 'Error interno del servidor al procesar la venta.' });
    }
});


// ----------------------------------------------------------------
// 3. INICIO DEL SERVIDOR
// ----------------------------------------------------------------

app.listen(PORT, () => {
    console.log(`Zylo Backend escuchando en http://localhost:${PORT}`);
    console.log("--------------------------------------------------");
    console.log("¡IMPORTANTE! Si acabas de modificar las tablas, borra 'zylo_inventory.db' y reinicia.");
    console.log("Para detener el servidor, presiona Ctrl + C");
});