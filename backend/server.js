const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// --- OOP CONCEPT: Inventory Item Blueprint ---
class Product {
    constructor(id, name, price, stock) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    reduceStock(quantity) {
        if (this.stock >= quantity) {
            this.stock -= quantity;
            return true;
        }
        return false;
    }
}

// --- OOP CONCEPT: Central Management System ---
class BillingSystem {
    constructor() {
        this.products = [
            new Product(1, "Laptop", 60000, 10),
            new Product(2, "Wireless Mouse", 1500, 50),
            new Product(3, "Mechanical Keyboard", 4500, 25)
        ];
        this.invoices = [];
    }

    getInventory() {
        return this.products;
    }

    generateInvoice(customerName, productId, quantity) {
        const product = this.products.find(p => p.id === parseInt(productId));
        
        if (!product) return { error: "Product not found" };
        if (product.stock < quantity) return { error: "Insufficient stock available" };

        product.reduceStock(quantity);

        let subtotal = product.price * quantity;
        let discount = subtotal > 5000 ? subtotal * 0.10 : 0;
        let finalTotal = subtotal - discount;

        const invoice = {
            invoiceId: `INV-${Date.now()}`,
            customerName,
            productName: product.name,
            quantity,
            subtotal,
            discount,
            finalTotal,
            date: new Date().toLocaleString()
        };

        this.invoices.push(invoice);
        return invoice;
    }

    getInvoices() {
        return this.invoices;
    }
}

const tracker = new BillingSystem();

// --- REST API ENDPOINTS ---
app.get('/api/inventory', (req, res) => {
    res.json(tracker.getInventory());
});

app.get('/api/invoices', (req, res) => {
    res.json(tracker.getInvoices());
});

app.post('/api/invoices', (req, res) => {
    const { customerName, productId, quantity } = req.body;
    
    if (!customerName || !productId || !quantity || quantity <= 0) {
        return res.status(400).json({ error: "Invalid data fields provided" });
    }

    const result = tracker.generateInvoice(customerName, productId, parseInt(quantity));
    
    if (result.error) {
        return res.status(400).json({ error: result.error });
    }

    res.status(201).json(result);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running safely on port ${PORT}`));