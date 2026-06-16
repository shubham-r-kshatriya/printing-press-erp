import { useState, useEffect } from 'react';
import { FileText, Truck, CreditCard, Book, Printer, Plus, Trash2 } from 'lucide-react';

const BillingModules = () => {
  const [activeTab, setActiveTab] = useState('challan');
  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [challans, setChallans] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  // Load datasets on mount
  useEffect(() => {
    const savedJobs = localStorage.getItem('shree_jobs') ? JSON.parse(localStorage.getItem('shree_jobs')) : [];
    setJobs(savedJobs);
    
    const savedCustomers = localStorage.getItem('shree_customers') ? JSON.parse(localStorage.getItem('shree_customers')) : [];
    setCustomers(savedCustomers);

    const savedChallans = localStorage.getItem('shree_challans') ? JSON.parse(localStorage.getItem('shree_challans')) : [];
    setChallans(savedChallans);

    const savedInvoices = localStorage.getItem('shree_invoices') ? JSON.parse(localStorage.getItem('shree_invoices')) : [];
    setInvoices(savedInvoices);

    const savedPayments = localStorage.getItem('shree_payments') ? JSON.parse(localStorage.getItem('shree_payments')) : [];
    setPayments(savedPayments);
  }, []);

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';
  
  // Save utilities
  const saveChallans = (list) => { setChallans(list); localStorage.setItem('shree_challans', JSON.stringify(list)); };
  const saveInvoices = (list) => { setInvoices(list); localStorage.setItem('shree_invoices', JSON.stringify(list)); };
  const savePayments = (list) => { setPayments(list); localStorage.setItem('shree_payments', JSON.stringify(list)); };
  const updateJobs = (list) => { setJobs(list); localStorage.setItem('shree_jobs', JSON.stringify(list)); };

  // ==================== 1. DELIVERY CHALLAN SUB-MODULE ====================
  const [challanForm, setChallanForm] = useState({ jobId: '', vehicleNo: '', remarks: '' });
  const [selectedChallanPrint, setSelectedChallanPrint] = useState(null);

  const handleCreateChallan = (e) => {
    e.preventDefault();
    const job = jobs.find(j => j.id === challanForm.jobId);
    if (!job) return;

    const newChallan = {
      id: Date.now().toString(),
      challanNo: `DC-${challans.length + 1001}`,
      challanDate: new Date().toISOString().split('T')[0],
      jobId: job.id,
      jobNo: job.jobNo,
      jobName: job.jobName,
      customerId: job.customerId,
      quantity: job.quantity,
      vehicleNo: challanForm.vehicleNo,
      remarks: challanForm.remarks
    };

    const updated = [...challans, newChallan];
    saveChallans(updated);

    // Optionally update job status to "Dispatch"
    const updatedJobs = jobs.map(j => j.id === job.id ? { ...j, status: 'Dispatch' } : j);
    updateJobs(updatedJobs);

    setChallanForm({ jobId: '', vehicleNo: '', remarks: '' });
    setSelectedChallanPrint(newChallan);
    alert(`Challan ${newChallan.challanNo} generated successfully!`);
  };

  // ==================== 2. INVOICING SUB-MODULE ====================
  const [invoiceForm, setInvoiceForm] = useState({ jobId: '', gstRate: '18', customDiscount: '0' });
  const [selectedInvoicePrint, setSelectedInvoicePrint] = useState(null);

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const job = jobs.find(j => j.id === invoiceForm.jobId);
    if (!job) return;

    // Cost details
    const baseRate = parseFloat(job.jobRate || 0);
    const gstPercent = parseFloat(invoiceForm.gstRate || 0);
    const discount = parseFloat(invoiceForm.customDiscount || 0);
    
    const taxableValue = baseRate - discount;
    const gstAmount = taxableValue * (gstPercent / 100);
    const grandTotal = taxableValue + gstAmount;
    const advancePaid = parseFloat(job.advance || 0);
    const balanceDue = grandTotal - advancePaid;

    const newInvoice = {
      id: Date.now().toString(),
      invoiceNo: `INV-${invoices.length + 1001}`,
      invoiceDate: new Date().toISOString().split('T')[0],
      jobId: job.id,
      jobNo: job.jobNo,
      jobName: job.jobName,
      customerId: job.customerId,
      taxableValue: taxableValue.toFixed(2),
      gstRate: gstPercent,
      gstAmount: gstAmount.toFixed(2),
      discount: discount.toFixed(2),
      grandTotal: grandTotal.toFixed(2),
      advancePaid: advancePaid.toFixed(2),
      balanceDue: balanceDue.toFixed(2)
    };

    const updated = [...invoices, newInvoice];
    saveInvoices(updated);

    // Update Job status to Completed
    const updatedJobs = jobs.map(j => j.id === job.id ? { ...j, status: 'Completed', jobRate: grandTotal.toFixed(2), balance: balanceDue.toFixed(2) } : j);
    updateJobs(updatedJobs);

    // Seed/update customer ledger implicitly (tracked dynamically in ledger view)
    setInvoiceForm({ jobId: '', gstRate: '18', customDiscount: '0' });
    setSelectedInvoicePrint(newInvoice);
    alert(`Invoice ${newInvoice.invoiceNo} generated!`);
  };

  // ==================== 3. PAYMENTS SUB-MODULE ====================
  const [paymentForm, setPaymentForm] = useState({ customerId: '', jobId: '', amount: '', paymentMode: 'UPI', referenceNo: '' });

  const handleCreatePayment = (e) => {
    e.preventDefault();
    const amountVal = parseFloat(paymentForm.amount);
    if (isNaN(amountVal) || amountVal <= 0) return;

    const newPayment = {
      id: Date.now().toString(),
      paymentDate: new Date().toISOString().split('T')[0],
      customerId: paymentForm.customerId,
      jobId: paymentForm.jobId,
      amount: amountVal.toFixed(2),
      paymentMode: paymentForm.paymentMode,
      referenceNo: paymentForm.referenceNo
    };

    const updatedPayments = [...payments, newPayment];
    savePayments(updatedPayments);

    // Deduct from Job balance
    if (paymentForm.jobId) {
      const updatedJobs = jobs.map(j => {
        if (j.id === paymentForm.jobId) {
          const currentAdv = parseFloat(j.advance || 0);
          const currentBal = parseFloat(j.balance || 0);
          return {
            ...j,
            advance: (currentAdv + amountVal).toFixed(2),
            balance: Math.max(0, currentBal - amountVal).toFixed(2)
          };
        }
        return j;
      });
      updateJobs(updatedJobs);
    }

    setPaymentForm({ customerId: '', jobId: '', amount: '', paymentMode: 'UPI', referenceNo: '' });
    alert("Payment entry recorded successfully!");
  };

  // ==================== 4. LEDGER SUB-MODULE ====================
  const [selectedLedgerCustomer, setSelectedLedgerCustomer] = useState('');

  const getLedgerDetails = (custId) => {
    if (!custId) return { history: [], summary: { totalBilled: 0, totalPaid: 0, outstanding: 0 } };

    const custJobs = jobs.filter(j => j.customerId === custId);
    const custInvoices = invoices.filter(i => i.customerId === custId);
    const custPayments = payments.filter(p => p.customerId === custId);

    const history = [];

    // Add Jobs/Base charges
    custJobs.forEach(job => {
      history.push({
        date: job.jobDate,
        type: 'Job Created',
        ref: job.jobNo,
        desc: `Job: ${job.jobName} (Qty: ${job.quantity})`,
        debit: parseFloat(job.jobRate || 0),
        credit: 0
      });
    });

    // Add Invoice GST / Discount adjustments
    custInvoices.forEach(inv => {
      // Invoices final value override
      history.push({
        date: inv.invoiceDate,
        type: 'Invoice Issued',
        ref: inv.invoiceNo,
        desc: `Invoice for ${inv.jobNo} (Taxable: ₹${inv.taxableValue}, GST: ₹${inv.gstAmount})`,
        debit: parseFloat(inv.gstAmount), // Add GST to ledger as additional debit
        credit: 0
      });
      if (parseFloat(inv.discount) > 0) {
        history.push({
          date: inv.invoiceDate,
          type: 'Discount Applied',
          ref: inv.invoiceNo,
          desc: `Discount applied to ${inv.jobNo}`,
          debit: 0,
          credit: parseFloat(inv.discount)
        });
      }
    });

    // Add Payments credits
    custPayments.forEach(pay => {
      const jobNoText = jobs.find(j => j.id === pay.jobId)?.jobNo || 'General';
      history.push({
        date: pay.paymentDate,
        type: 'Payment Received',
        ref: `PAY-${pay.id.substring(pay.id.length - 4)}`,
        desc: `Payment via ${pay.paymentMode} (${pay.referenceNo || 'No Ref'}) for Job ${jobNoText}`,
        debit: 0,
        credit: parseFloat(pay.amount)
      });
    });

    // Sort by date
    history.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Calculate totals
    let totalBilled = 0;
    let totalPaid = 0;
    
    // We can also trace running balance
    let runningBalance = 0;
    const historyWithBalance = history.map(item => {
      runningBalance += item.debit - item.credit;
      if (item.type === 'Job Created' || item.type === 'Invoice Issued') totalBilled += item.debit;
      if (item.type === 'Payment Received' || item.type === 'Discount Applied') totalPaid += item.credit;
      return { ...item, balance: runningBalance.toFixed(2) };
    });

    return {
      history: historyWithBalance,
      summary: {
        totalBilled: totalBilled.toFixed(2),
        totalPaid: totalPaid.toFixed(2),
        outstanding: runningBalance.toFixed(2)
      }
    };
  };

  const ledgerData = getLedgerDetails(selectedLedgerCustomer);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Delivery & Billing Panel</h1>
        
        {/* Module Switcher Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', borderBottom: '1px solid var(--border-color)', width: '100%' }}>
          <button 
            className={`btn ${activeTab === 'challan' ? 'btn-primary' : ''}`}
            onClick={() => { setActiveTab('challan'); setSelectedChallanPrint(null); }}
            style={{ borderRadius: '8px 8px 0 0', borderBottom: 'none' }}
          >
            <Truck size={16} /> Delivery Challan
          </button>
          <button 
            className={`btn ${activeTab === 'invoice' ? 'btn-primary' : ''}`}
            onClick={() => { setActiveTab('invoice'); setSelectedInvoicePrint(null); }}
            style={{ borderRadius: '8px 8px 0 0', borderBottom: 'none' }}
          >
            <FileText size={16} /> Invoices
          </button>
          <button 
            className={`btn ${activeTab === 'payment' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('payment')}
            style={{ borderRadius: '8px 8px 0 0', borderBottom: 'none' }}
          >
            <CreditCard size={16} /> Log Payments
          </button>
          <button 
            className={`btn ${activeTab === 'ledger' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('ledger')}
            style={{ borderRadius: '8px 8px 0 0', borderBottom: 'none' }}
          >
            <Book size={16} /> Customer Ledger
          </button>
        </div>
      </div>

      {/* ==================== TAB CONTENT: DELIVERY CHALLAN ==================== */}
      {activeTab === 'challan' && !selectedChallanPrint && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Generate Challan</h3>
              <form onSubmit={handleCreateChallan} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Select Job *</label>
                  <select 
                    required 
                    value={challanForm.jobId} 
                    onChange={(e) => setChallanForm(prev => ({ ...prev, jobId: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">-- Choose Job --</option>
                    {jobs.filter(j => j.status !== 'Completed').map(job => (
                      <option key={job.id} value={job.id}>{job.jobNo} - {job.jobName} ({getCustomerName(job.customerId)})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Vehicle Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. MH-12-AB-1234"
                    value={challanForm.vehicleNo} 
                    onChange={(e) => setChallanForm(prev => ({ ...prev, vehicleNo: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Remarks / Notes</label>
                  <textarea 
                    rows="2"
                    placeholder="E.g., Packed in 10 boxes..."
                    value={challanForm.remarks} 
                    onChange={(e) => setChallanForm(prev => ({ ...prev, remarks: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                  Create & Print Challan
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Challan Log</h3>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Challan No</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Job Info</th>
                      <th>Qty</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {challans.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No challans issued.</td>
                      </tr>
                    ) : (
                      challans.slice().reverse().map(ch => (
                        <tr key={ch.id}>
                          <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{ch.challanNo}</td>
                          <td>{ch.challanDate}</td>
                          <td>{getCustomerName(ch.customerId)}</td>
                          <td>{ch.jobNo} - {ch.jobName}</td>
                          <td>{ch.quantity}</td>
                          <td>
                            <button onClick={() => setSelectedChallanPrint(ch)} className="btn" style={{ padding: '0.35rem', background: 'var(--primary-light)', color: 'var(--primary-color)', border: 'none' }}>
                              <Printer size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINT VIEW: DELIVERY CHALLAN */}
      {activeTab === 'challan' && selectedChallanPrint && (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem', fontFamily: 'monospace', border: '2px solid #000000', borderRadius: '0', color: '#000000' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px double #000', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>SHREE PRINTING PRESS</h1>
            <p>Quality Offset Printing & Packaging Works</p>
            <p>Factory: Sector 5, Industrial Estate | Ph: +91 98765 43210</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h3>DELIVERY CHALLAN</h3>
              <p>Challan No: <strong>{selectedChallanPrint.challanNo}</strong></p>
              <p>Challan Date: {selectedChallanPrint.challanDate}</p>
              <p>Vehicle Number: {selectedChallanPrint.vehicleNo || 'N/A'}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h4>To Customer:</h4>
              <p><strong>{getCustomerName(selectedChallanPrint.customerId)}</strong></p>
              <p>Ref Job No: {selectedChallanPrint.jobNo}</p>
            </div>
          </div>

          <table style={{ width: '100%', border: '1px solid #000', borderCollapse: 'collapse', marginBottom: '2rem', color: '#000000' }}>
            <thead>
              <tr style={{ background: '#f2f2f2' }}>
                <th style={{ border: '1px solid #000', padding: '0.5rem', color: '#000' }}>S.No</th>
                <th style={{ border: '1px solid #000', padding: '0.5rem', color: '#000' }}>Item Description</th>
                <th style={{ border: '1px solid #000', padding: '0.5rem', color: '#000', textAlign: 'right' }}>Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #000', padding: '0.5rem', textAlign: 'center' }}>1</td>
                <td style={{ border: '1px solid #000', padding: '0.5rem' }}>
                  <strong>{selectedChallanPrint.jobName}</strong>
                  <div style={{ fontSize: '0.8rem', color: '#555' }}>Completed and ready for packaging dispatch.</div>
                </td>
                <td style={{ border: '1px solid #000', padding: '0.5rem', textAlign: 'right', fontWeight: 'bold' }}>{selectedChallanPrint.quantity} Pcs</td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginBottom: '3rem' }}>
            <p><strong>Remarks:</strong> {selectedChallanPrint.remarks || 'None'}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4rem' }}>
            <div style={{ borderTop: '1px solid #000', width: '200px', textAlign: 'center', paddingTop: '0.5rem' }}>
              Receiver's Signature
            </div>
            <div style={{ borderTop: '1px solid #000', width: '200px', textAlign: 'center', paddingTop: '0.5rem' }}>
              Authorized Signatory
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '3rem', borderTop: '1px solid #eee', paddingTop: '1rem' }} className="no-print">
            <button className="btn" onClick={() => window.print()} style={{ background: 'var(--primary-color)', color: '#fff' }}>
              Print Page Document
            </button>
            <button className="btn" onClick={() => setSelectedChallanPrint(null)}>
              Back to List
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB CONTENT: INVOICE ==================== */}
      {activeTab === 'invoice' && !selectedInvoicePrint && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Generate Invoice</h3>
              <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Select Job *</label>
                  <select 
                    required 
                    value={invoiceForm.jobId} 
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, jobId: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">-- Choose Job --</option>
                    {jobs.filter(j => j.status !== 'Completed').map(job => (
                      <option key={job.id} value={job.id}>{job.jobNo} - {job.jobName} (Cost: ₹{job.jobRate || 0})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>GST Tax Rate (%)</label>
                  <select 
                    value={invoiceForm.gstRate} 
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, gstRate: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="0">0% (Nil)</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Discount Amount (₹)</label>
                  <input 
                    type="number" 
                    value={invoiceForm.customDiscount} 
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, customDiscount: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                  Create & Print Invoice
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Invoice Log</h3>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Invoice No</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Job Rate</th>
                      <th>Tax</th>
                      <th>Grand Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No invoices generated.</td>
                      </tr>
                    ) : (
                      invoices.slice().reverse().map(inv => (
                        <tr key={inv.id}>
                          <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{inv.invoiceNo}</td>
                          <td>{inv.invoiceDate}</td>
                          <td>{getCustomerName(inv.customerId)}</td>
                          <td>₹{inv.taxableValue}</td>
                          <td>₹{inv.gstAmount} ({inv.gstRate}%)</td>
                          <td style={{ fontWeight: 700 }}>₹{inv.grandTotal}</td>
                          <td>
                            <button onClick={() => setSelectedInvoicePrint(inv)} className="btn" style={{ padding: '0.35rem', background: 'var(--primary-light)', color: 'var(--primary-color)', border: 'none' }}>
                              <Printer size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINT VIEW: INVOICE */}
      {activeTab === 'invoice' && selectedInvoicePrint && (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem', fontFamily: 'sans-serif', border: '2px solid #000000', borderRadius: '0', color: '#000000' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #000', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-color)' }}>SHREE PRESS</h1>
              <p>Invoice & Tax Invoice Bill</p>
              <p>Ph: +91 98765 43210 | GSTIN: 27AAAAA1111A1Z1</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h2 style={{ color: 'var(--text-secondary)' }}>INVOICE</h2>
              <p>Invoice No: <strong>{selectedInvoicePrint.invoiceNo}</strong></p>
              <p>Invoice Date: {selectedInvoicePrint.invoiceDate}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div>
              <strong>Billed To:</strong>
              <h3>{getCustomerName(selectedInvoicePrint.customerId)}</h3>
              <p>Ref Job Order No: {selectedInvoicePrint.jobNo}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong>Payment Summary:</strong>
              <p>Taxable Value: ₹{selectedInvoicePrint.taxableValue}</p>
              <p>GST ({selectedInvoicePrint.gstRate}%): ₹{selectedInvoicePrint.gstAmount}</p>
              {parseFloat(selectedInvoicePrint.discount) > 0 && <p>Discount: -₹{selectedInvoicePrint.discount}</p>}
              <h3 style={{ marginTop: '0.5rem' }}>Grand Total: ₹{selectedInvoicePrint.grandTotal}</h3>
            </div>
          </div>

          <table style={{ width: '100%', border: '1px solid #ccc', borderCollapse: 'collapse', marginBottom: '2rem', color: '#000000' }}>
            <thead>
              <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #000' }}>
                <th style={{ border: '1px solid #ccc', padding: '0.75rem', color: '#000' }}>Item Details</th>
                <th style={{ border: '1px solid #ccc', padding: '0.75rem', color: '#000', textAlign: 'right' }}>Net Rate (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #ccc', padding: '0.75rem' }}>
                  <strong>{selectedInvoicePrint.jobName}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#555' }}>Offset/Digital Job Printing Services</div>
                </td>
                <td style={{ border: '1px solid #ccc', padding: '0.75rem', textAlign: 'right' }}>₹{selectedInvoicePrint.taxableValue}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', borderTop: '2px solid #000', paddingTop: '1.5rem', marginBottom: '3rem' }}>
            <div>
              <strong>Bank Details Placeholder:</strong>
              <p>Bank Name: State Bank of India</p>
              <p>IFSC Code: SBIN0001234</p>
              <p>A/C Number: 12345678901</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p>Advance Received: ₹{selectedInvoicePrint.advancePaid}</p>
              <h2 style={{ color: 'var(--status-pending)' }}>Balance Due: ₹{selectedInvoicePrint.balanceDue}</h2>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4rem' }}>
            <div style={{ borderTop: '1px solid #000', width: '220px', textAlign: 'center', paddingTop: '0.5rem' }}>
              For Shree Press (Sign)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem', borderTop: '1px solid #eee', paddingTop: '1rem' }} className="no-print">
            <button className="btn" onClick={() => window.print()} style={{ background: 'var(--primary-color)', color: '#fff' }}>
              Print Invoice Bill
            </button>
            <button className="btn" onClick={() => setSelectedInvoicePrint(null)}>
              Back to List
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB CONTENT: LOG PAYMENTS ==================== */}
      {activeTab === 'payment' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Record Payment Receipt</h3>
              <form onSubmit={handleCreatePayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Select Customer *</label>
                  <select 
                    required 
                    value={paymentForm.customerId} 
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, customerId: e.target.value, jobId: '' }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">-- Select Customer --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Link to Job (Optional)</label>
                  <select 
                    value={paymentForm.jobId} 
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, jobId: e.target.value }))}
                    disabled={!paymentForm.customerId}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">No specific Job (General Deposit)</option>
                    {jobs.filter(j => j.customerId === paymentForm.customerId).map(job => (
                      <option key={job.id} value={job.id}>{job.jobNo} - {job.jobName} (Bal: ₹{job.balance})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Payment Amount (₹) *</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    placeholder="e.g. 5000"
                    value={paymentForm.amount} 
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Payment Mode</label>
                  <select 
                    value={paymentForm.paymentMode} 
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMode: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option>UPI / GPay / PhonePe</option>
                    <option>Cash</option>
                    <option>Bank NetTransfer</option>
                    <option>Cheque Deposit</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Txn Ref Number / Check Number</label>
                  <input 
                    type="text" 
                    placeholder="Txn ID or Cheque No."
                    value={paymentForm.referenceNo} 
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, referenceNo: e.target.value }))}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                  Record Payment
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 700 }}>Recent Payments Log</h3>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Linked Job</th>
                      <th>Mode</th>
                      <th>Reference</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No payments registered yet.</td>
                      </tr>
                    ) : (
                      payments.slice().reverse().map(p => (
                        <tr key={p.id}>
                          <td>{p.paymentDate}</td>
                          <td>{getCustomerName(p.customerId)}</td>
                          <td>{jobs.find(j => j.id === p.jobId)?.jobNo || 'General Deposit'}</td>
                          <td>{p.paymentMode}</td>
                          <td>{p.referenceNo || '—'}</td>
                          <td style={{ fontWeight: 700, color: 'var(--status-completed)' }}>+₹{p.amount}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB CONTENT: CUSTOMER LEDGER ==================== */}
      {activeTab === 'ledger' && (
        <div>
          <div className="card" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Select Customer for Ledger</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>View complete debit/credit summary and statement of account</p>
              </div>
              <div>
                <select 
                  value={selectedLedgerCustomer} 
                  onChange={(e) => setSelectedLedgerCustomer(e.target.value)}
                  style={{ padding: '0.6rem 1.5rem', borderRadius: '0.5rem', minWidth: '250px' }}
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          {selectedLedgerCustomer ? (
            <div>
              {/* Summary Widgets */}
              <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="stat-card" style={{ padding: '1.5rem', background: '#fff' }}>
                  <div className="stat-info">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Charges / Billed</h3>
                    <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>₹{ledgerData.summary.totalBilled}</p>
                  </div>
                </div>
                <div className="stat-card" style={{ padding: '1.5rem', background: '#fff' }}>
                  <div className="stat-info">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Payments / Credits</h3>
                    <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-completed)' }}>₹{ledgerData.summary.totalPaid}</p>
                  </div>
                </div>
                <div className="stat-card" style={{ padding: '1.5rem', background: '#fff' }}>
                  <div className="stat-info">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Outstanding Balance</h3>
                    <p style={{ fontSize: '1.75rem', fontWeight: 800, color: parseFloat(ledgerData.summary.outstanding) > 0 ? 'var(--status-pending)' : 'var(--text-primary)' }}>
                      ₹{ledgerData.summary.outstanding}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ledger Statement Table */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Statement of Account</h3>
                  <button className="btn" onClick={() => window.print()} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Printer size={16} /> Print Statement
                  </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Transaction Type</th>
                        <th>Ref Code</th>
                        <th>Description</th>
                        <th>Debit (Charge)</th>
                        <th>Credit (Pay)</th>
                        <th style={{ textAlign: 'right' }}>Running Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ledgerData.history.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            No financial transactions found for this customer.
                          </td>
                        </tr>
                      ) : (
                        ledgerData.history.map((h, i) => (
                          <tr key={i}>
                            <td>{h.date}</td>
                            <td>
                              <span style={{ 
                                padding: '0.2rem 0.5rem', 
                                borderRadius: '4px', 
                                fontSize: '0.75rem', 
                                fontWeight: 700,
                                backgroundColor: h.debit > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                                color: h.debit > 0 ? 'var(--status-pending)' : 'var(--status-completed)'
                              }}>
                                {h.type}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{h.ref}</td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{h.desc}</td>
                            <td style={{ color: h.debit > 0 ? 'var(--status-pending)' : '' }}>{h.debit > 0 ? `₹${h.debit.toFixed(2)}` : '—'}</td>
                            <td style={{ color: h.credit > 0 ? 'var(--status-completed)' : '', fontWeight: h.credit > 0 ? 600 : '' }}>
                              {h.credit > 0 ? `₹${h.credit.toFixed(2)}` : '—'}
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{h.balance}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Select a customer from the dropdown above to view ledger balance cards and statement history.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BillingModules;
