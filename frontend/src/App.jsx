import React, { useState, useEffect } from 'react';

function App() {
  const [inventory, setInventory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  
  // Form States
  const [customerName, setCustomerName] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');

  // Core API Fetch Functions
  const fetchSystemData = async () => {
    try {
      const invRes = await fetch('http://localhost:5000/api/inventory');
      const invData = await invRes.json();
      setInventory(invData);

      const invcRes = await fetch('http://localhost:5000/api/invoices');
      const invcData = await invcRes.json();
      setInvoices(invcData);
    } catch (err) {
      console.error("Communication failure with backend server:", err);
    }
  };

  useEffect(() => {
    fetchSystemData();
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const payload = {
      customerName,
      productId: selectedProductId,
      quantity: parseInt(quantity)
    };

    try {
      const response = await fetch('http://localhost:5000/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || "Transaction failed");
      } else {
        setCustomerName('');
        setSelectedProductId('');
        setQuantity(1);
        fetchSystemData();
      }
    } catch (err) {
      setErrorMessage("Could not connect to the backend server.");
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '30px', fontFamily: 'system-ui, sans-serif', color: '#333' }}>
      <header style={{ borderBottom: '2px solid #eaeaea', paddingBottom: '10px', marginBottom: '30px' }}>
        <h1 style={{ color: '#2c3e50', margin: 0 }}>Smart Billing &amp; Inventory Dashboard</h1>
        <p style={{ color: '#7f8c8d', margin: '5px 0 0 0' }}>Campus Drive Practice Project</p>
      </header>

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginBottom: '30px' }}>
        {/* Checkout Form */}
        <div style={{ flex: 1, minWidth: '300px', padding: '20px', border: '1px solid #e0e0e0', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
          <h2 style={{ marginTop: 0, color: '#34495e' }}>New Transaction</h2>
          {errorMessage && <p style={{ color: '#e74c3c', fontWeight: 'bold' }}>⚠️ {errorMessage}</p>}
          
          <form onSubmit={handleCheckout}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Customer Name</label>
              <input 
                type="text" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} 
                value={customerName} onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Select Stock Item</label>
              <select 
                required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">-- Choose Product --</option>
                {inventory.map(item => (
                  <option key={item.id} value={item.id} disabled={item.stock === 0}>
                    {item.name} (₹{item.price}) — Stock: {item.stock}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Quantity</label>
              <input 
                type="number" min="1" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                value={quantity} onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <button type="submit" style={{ backgroundColor: '#2ecc71', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '4px', cursor: 'pointer', width: '100%', fontSize: '16px', fontWeight: 'bold' }}>
              Generate Invoice
            </button>
          </form>
        </div>

        {/* Live Stocks */}
        <div style={{ flex: 1, minWidth: '300px', padding: '20px', border: '1px solid #e0e0e0', borderRadius: '8px' }}>
          <h2 style={{ marginTop: 0, color: '#34495e' }}>Live Inventory Levels</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f2f2f2', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>Product</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>Price</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>Stock</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(item => (
                <tr key={item.id}>
                  <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{item.name}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>₹{item.price}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #ddd', color: item.stock === 0 ? '#e74c3c' : '#2c3e50' }}>
                    {item.stock === 0 ? "OUT OF STOCK" : `${item.stock} units`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Logs */}
      <div style={{ marginTop: '40px' }}>
        <h2 style={{ color: '#34495e' }}>Invoice Registry Log (10% Discount applied above ₹5,000)</h2>
        {invoices.length === 0 ? (
          <p style={{ color: '#95a5a6', fontStyle: 'italic' }}>No transactions recorded yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
              <tr style={{ backgroundColor: '#34495e', color: 'white', textAlign: 'left' }}>
                <th style={{ padding: '10px' }}>ID</th>
                <th style={{ padding: '10px' }}>Customer</th>
                <th style={{ padding: '10px' }}>Item</th>
                <th style={{ padding: '10px' }}>Qty</th>
                <th style={{ padding: '10px' }}>Subtotal</th>
                <th style={{ padding: '10px' }}>Discount</th>
                <th style={{ padding: '10px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.invoiceId} style={{ borderBottom: '1px solid #eaeaea' }}>
                  <td style={{ padding: '10px', fontFamily: 'monospace' }}>{inv.invoiceId}</td>
                  <td style={{ padding: '10px' }}>{inv.customerName}</td>
                  <td style={{ padding: '10px' }}>{inv.productName}</td>
                  <td style={{ padding: '10px' }}>{inv.quantity}</td>
                  <td style={{ padding: '10px' }}>₹{inv.subtotal}</td>
                  <td style={{ padding: '10px', color: '#e67e22' }}>-₹{inv.discount}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#27ae60' }}>₹{inv.finalTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;