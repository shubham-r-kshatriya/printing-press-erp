import { useEffect, useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculatePaperRequirement } from '../../utils/paperCalculation';

const PaperCalculation = () => {
  const [machines, setMachines] = useState([]);
  const [papers, setPapers] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [form, setForm] = useState({
    machineId: '',
    paperId: '',
    sizeId: '',
    quantity: '',
  });

  useEffect(() => {
    setMachines(JSON.parse(localStorage.getItem('shree_machines') || '[]'));
    setPapers(JSON.parse(localStorage.getItem('shree_papers') || '[]'));
    setSizes(JSON.parse(localStorage.getItem('shree_sizes') || '[]'));
  }, []);

  const machine = machines.find((m) => m.id === form.machineId);
  const paper = papers.find((p) => p.id === form.paperId);
  const size = sizes.find((s) => s.id === form.sizeId);

  const result = calculatePaperRequirement({
    quantity: form.quantity,
    ups: machine?.ups,
    wastage: machine?.wastage,
    parentSheetSize: paper?.paperSize || '',
    jobSize: size?.sizeName || '',
    cutInPerPaper: size?.cutInPerPaper,
  });

  const paperRate = parseFloat(paper?.rate || 0);
  const estimatedCost = (result.requiredSheets * paperRate).toFixed(2);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Calculator size={32} style={{ marginRight: '0.75rem', color: 'var(--primary-color)' }} />
          Paper Calculation
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          Formula: Required Sheets = ceil(Quantity ÷ Ups per Sheet) + Wastage (from Machine Master)
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Input Parameters</h3>
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div>
              <label className="field-label">Machine (Wastage & Ups)</label>
              <select
                value={form.machineId}
                onChange={(e) => setForm({ ...form, machineId: e.target.value })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="">Select Machine</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.machineName} — Ups: {m.ups}, Wastage: {m.wastage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Parent Sheet Size (Paper Master)</label>
              <select
                value={form.paperId}
                onChange={(e) => setForm({ ...form, paperId: e.target.value })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="">Select Paper</option>
                {papers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.paperSize} — {p.paperType} ({p.gsm} GSM) @ ₹{p.rate}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Job Size (Size Master)</label>
              <select
                value={form.sizeId}
                onChange={(e) => setForm({ ...form, sizeId: e.target.value })}
                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="">Select Job Size</option>
                {sizes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sizeName} — Cut: {s.cutInPerPaper}/paper
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">Quantity</label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="Enter job quantity"
                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}
              />
            </div>
          </div>
        </div>

        <div className="card" style={{ background: 'var(--primary-light)' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>Calculation Result</h3>

          <div className="calc-grid">
            <div className="calc-row">
              <span>Parent Sheet Size</span>
              <strong>{paper?.paperSize || '—'}</strong>
            </div>
            <div className="calc-row">
              <span>Job Size</span>
              <strong>{size?.sizeName || '—'}</strong>
            </div>
            <div className="calc-row">
              <span>Cut in per Paper</span>
              <strong>{size?.cutInPerPaper ?? '—'}</strong>
            </div>
            <div className="calc-row">
              <span>Ups per Sheet</span>
              <strong>{machine?.ups ?? '—'}</strong>
            </div>
            <div className="calc-row">
              <span>Wastage</span>
              <strong>{machine?.wastage ?? '—'} sheets</strong>
            </div>
            <div className="calc-row">
              <span>Base Sheets (Qty ÷ Ups)</span>
              <strong>{result.baseSheets}</strong>
            </div>
            <div className="calc-row calc-row--highlight">
              <span>Required Sheets</span>
              <strong style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }}>{result.requiredSheets}</strong>
            </div>
            {paper && (
              <div className="calc-row">
                <span>Estimated Paper Cost</span>
                <strong>₹{estimatedCost}</strong>
              </div>
            )}
          </div>

          <div className="formula-box">
            <code>{result.formula}</code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaperCalculation;
