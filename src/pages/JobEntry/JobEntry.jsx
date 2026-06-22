import { useState, useEffect } from 'react';
import { Save, Plus, X, Calculator, Info } from 'lucide-react';

const JobEntry = () => {
  const [customers, setCustomers] = useState([]);
  const [papers, setPapers] = useState([]);
  const [machines, setMachines] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [plates, setPlates] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [duplicateConfigs, setDuplicateConfigs] = useState([]);
  const [finishingItems, setFinishingItems] = useState([]);
  const [inks, setInks] = useState([]);
  const [jobs, setJobs] = useState([]);

  // Form states
  const [formData, setFormData] = useState({
    jobNo: '',
    jobDate: new Date().toISOString().split('T')[0],
    customerId: '',
    jobTypeId: '',
    jobName: '',
    quantity: '1000',
    deliveryDate: '',
    machineId: '',
    sizeId: '',
    paperId: '', // Original paper

    // Auto-filled details from paper selection
    paperType: '',
    paperGsm: '',
    originalSheetSize: '',

    numColors: '1',
    oneSideOrBoth: 'One Side',
    plateQty: '1',
    plateId: '',
    printingType: 'Original Printing', // Original Printing, Duplicate Printing, Triplicate Printing

    // Duplicate sub-form manual overrides/selections
    duplicateConfigId: '', // Optionally load from Duplicate Master
    duplicatePaperId: '',
    duplicatePrintedOrBlank: 'Printed',
    duplicateSides: 'One Side',

    triplicatePaperId: '',
    triplicatePrintedOrBlank: 'Printed',
    triplicateSides: 'One Side',

    // Duplicate fields for Bill Book logic
    hasDuplicate: 'No',
    numDuplicatePages: '1',
    duplicateType: 'Printed',
    quadruplicatePaperId: '',
    quadruplicatePrintedOrBlank: 'Printed',
    quadruplicateSides: 'One Side',
    duplicateInkId: '',
    triplicateInkId: '',
    quadruplicateInkId: '',

    // Costing & Payments
    profitMargin: '20',
    advance: '0',
    notes: ''
  });

  // Selected finishing option IDs
  const [selectedFinishings, setSelectedFinishings] = useState([]);

  // Load datasets on mount
  useEffect(() => {
    const savedCustomers = localStorage.getItem('shree_customers') ? JSON.parse(localStorage.getItem('shree_customers')) : [];
    setCustomers(savedCustomers);

    const savedPapers = localStorage.getItem('shree_papers') ? JSON.parse(localStorage.getItem('shree_papers')) : [];
    setPapers(savedPapers);

    const savedMachines = localStorage.getItem('shree_machines') ? JSON.parse(localStorage.getItem('shree_machines')) : [];
    setMachines(savedMachines);

    const savedSizes = localStorage.getItem('shree_sizes') ? JSON.parse(localStorage.getItem('shree_sizes')) : [];
    setSizes(savedSizes);

    const savedPlates = localStorage.getItem('shree_plates') ? JSON.parse(localStorage.getItem('shree_plates')) : [];
    setPlates(savedPlates);

    const savedJobTypes = localStorage.getItem('shree_job_types') ? JSON.parse(localStorage.getItem('shree_job_types')) : [];
    setJobTypes(savedJobTypes);

    const savedDuplicates = localStorage.getItem('shree_duplicates') ? JSON.parse(localStorage.getItem('shree_duplicates')) : [];
    setDuplicateConfigs(savedDuplicates);

    const savedFinishings = localStorage.getItem('shree_finishings') ? JSON.parse(localStorage.getItem('shree_finishings')) : [];
    setFinishingItems(savedFinishings);

    const savedInks = localStorage.getItem('shree_inks') ? JSON.parse(localStorage.getItem('shree_inks')) : [];
    setInks(savedInks);

    const savedJobs = localStorage.getItem('shree_jobs') ? JSON.parse(localStorage.getItem('shree_jobs')) : [];
    setJobs(savedJobs);

    // Auto generate next Job No based on list length
    setFormData(prev => ({ ...prev, jobNo: `JOB-${savedJobs.length + 1001}` }));
  }, []);

  // Handle inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };

      // Auto-fill paper details if original paper is changed
      if (name === 'paperId') {
        const paper = papers.find(p => p.id === value);
        if (paper) {
          updated.paperType = paper.paperType;
          updated.paperGsm = paper.gsm;
          updated.originalSheetSize = paper.paperSize;
        } else {
          updated.paperType = '';
          updated.paperGsm = '';
          updated.originalSheetSize = '';
        }
      }

      // Auto-fill duplicate template configuration if duplicateConfigId is changed
      if (name === 'duplicateConfigId') {
        const config = duplicateConfigs.find(c => c.id === value);
        if (config) {
          updated.duplicatePaperId = config.duplicatePaperId;
          updated.duplicatePrintedOrBlank = config.duplicatePrintedOrBlank;
          updated.duplicateSides = config.duplicateSides;
          updated.triplicatePaperId = config.triplicatePaperId || '';
          updated.triplicatePrintedOrBlank = config.triplicatePrintedOrBlank || 'Printed';
          updated.triplicateSides = config.triplicateSides || 'One Side';
        }
      }

      if (name === 'jobTypeId') {
        const selectedJobType = jobTypes.find(jt => jt.id === value);
        const isBillBook = selectedJobType?.typeName?.trim()?.toLowerCase() === 'bill book';
        if (isBillBook) {
          updated.hasDuplicate = 'Yes';
        } else {
          updated.hasDuplicate = 'No';
        }
      }

      return updated;
    });
  };

  const handleFinishingCheck = (id) => {
    setSelectedFinishings(prev =>
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  // Perform Costing Math
  const getCalculatedCost = () => {
    const qty = parseInt(formData.quantity || 0);
    const profitMarginPercent = parseFloat(formData.profitMargin || 0);
    const advancePaid = parseFloat(formData.advance || 0);

    // 1. Get Machine specs
    const machine = machines.find(m => m.id === formData.machineId);
    const ups = machine ? parseInt(machine.ups || 1) : 1;
    const wastage = machine ? parseInt(machine.wastage || 0) : 0;

    // 2. Original Paper details
    const origPaper = papers.find(p => p.id === formData.paperId);
    const origPaperRate = origPaper ? parseFloat(origPaper.rate || 0) : 0;

    // 3. Required parent sheets
    const originalSheetsRequired = Math.ceil(qty / ups) + wastage;
    const originalPaperCost = originalSheetsRequired * origPaperRate;

    // Check if job type is Bill Book
    const selectedJobType = jobTypes.find(jt => jt.id === formData.jobTypeId);
    const isBillBook = selectedJobType?.typeName?.trim()?.toLowerCase() === 'bill book';

    // Duplicate copy details
    let duplicateSheetsRequired = 0;
    let duplicatePaperCost = 0;
    let triplicateSheetsRequired = 0;
    let triplicatePaperCost = 0;
    let quadruplicateSheetsRequired = 0;
    let quadruplicatePaperCost = 0;

    let duplicatePlates = 0;
    let triplicatePlates = 0;
    let quadruplicatePlates = 0;

    let duplicateImpressions = 0;
    let triplicateImpressions = 0;
    let quadruplicateImpressions = 0;

    const colorsCount = parseInt(formData.numColors || 1);
    const origSidesFactor = formData.oneSideOrBoth === 'Both Side' ? 2 : 1;
    const originalPlates = colorsCount * origSidesFactor;
    const originalImpressions = originalSheetsRequired * origSidesFactor;

    if (isBillBook) {
      const numPages = parseInt(formData.numDuplicatePages || 1);
      const isPrinted = formData.duplicateType === 'Printed';

      // 1st duplicate copy
      if (numPages >= 1 && formData.duplicatePaperId) {
        const dupPaper = papers.find(p => p.id === formData.duplicatePaperId);
        const dupPaperRate = dupPaper ? parseFloat(dupPaper.rate || 0) : 0;
        duplicateSheetsRequired = Math.ceil(qty / ups) + wastage;
        duplicatePaperCost = duplicateSheetsRequired * dupPaperRate;

        if (isPrinted) {
          const dupSidesFactor = (formData.duplicateSides || 'One Side') === 'Both Side' ? 2 : 1;
          duplicatePlates = colorsCount * dupSidesFactor;
          duplicateImpressions = duplicateSheetsRequired * dupSidesFactor;
        }
      }

      // 2nd duplicate copy
      if (numPages >= 2 && formData.triplicatePaperId) {
        const tripPaper = papers.find(p => p.id === formData.triplicatePaperId);
        const tripPaperRate = tripPaper ? parseFloat(tripPaper.rate || 0) : 0;
        triplicateSheetsRequired = Math.ceil(qty / ups) + wastage;
        triplicatePaperCost = triplicateSheetsRequired * tripPaperRate;

        if (isPrinted) {
          const tripSidesFactor = (formData.triplicateSides || 'One Side') === 'Both Side' ? 2 : 1;
          triplicatePlates = colorsCount * tripSidesFactor;
          triplicateImpressions = triplicateSheetsRequired * tripSidesFactor;
        }
      }

      // 3rd duplicate copy
      if (numPages >= 3 && formData.quadruplicatePaperId) {
        const quadPaper = papers.find(p => p.id === formData.quadruplicatePaperId);
        const quadPaperRate = quadPaper ? parseFloat(quadPaper.rate || 0) : 0;
        quadruplicateSheetsRequired = Math.ceil(qty / ups) + wastage;
        quadruplicatePaperCost = quadruplicateSheetsRequired * quadPaperRate;

        if (isPrinted) {
          const quadSidesFactor = (formData.quadruplicateSides || 'One Side') === 'Both Side' ? 2 : 1;
          quadruplicatePlates = colorsCount * quadSidesFactor;
          quadruplicateImpressions = quadruplicateSheetsRequired * quadSidesFactor;
        }
      }
    } else {
      // Normal/Old logic using printingType select
      const isDuplicate = formData.printingType === 'Duplicate Printing' || formData.printingType === 'Triplicate Printing';
      if (isDuplicate && formData.duplicatePaperId) {
        const dupPaper = papers.find(p => p.id === formData.duplicatePaperId);
        const dupPaperRate = dupPaper ? parseFloat(dupPaper.rate || 0) : 0;
        duplicateSheetsRequired = Math.ceil(qty / ups) + wastage;
        duplicatePaperCost = duplicateSheetsRequired * dupPaperRate;

        if (formData.duplicatePrintedOrBlank === 'Printed') {
          const dupSidesFactor = formData.duplicateSides === 'Both Side' ? 2 : 1;
          duplicatePlates = colorsCount * dupSidesFactor;
          duplicateImpressions = duplicateSheetsRequired * dupSidesFactor;
        }
      }

      const isTriplicate = formData.printingType === 'Triplicate Printing';
      if (isTriplicate && formData.triplicatePaperId) {
        const tripPaper = papers.find(p => p.id === formData.triplicatePaperId);
        const tripPaperRate = tripPaper ? parseFloat(tripPaper.rate || 0) : 0;
        triplicateSheetsRequired = Math.ceil(qty / ups) + wastage;
        triplicatePaperCost = triplicateSheetsRequired * tripPaperRate;

        if (formData.triplicatePrintedOrBlank === 'Printed') {
          const tripSidesFactor = formData.triplicateSides === 'Both Side' ? 2 : 1;
          triplicatePlates = colorsCount * tripSidesFactor;
          triplicateImpressions = triplicateSheetsRequired * tripSidesFactor;
        }
      }
    }

    const totalSheets = originalSheetsRequired + duplicateSheetsRequired + triplicateSheetsRequired + quadruplicateSheetsRequired;
    const totalPaperCost = originalPaperCost + duplicatePaperCost + triplicatePaperCost + quadruplicatePaperCost;

    const totalPlatesQty = originalPlates + duplicatePlates + triplicatePlates + quadruplicatePlates;
    const selectedPlate = plates.find(p => p.id === formData.plateId);
    const plateRate = selectedPlate ? parseFloat(selectedPlate.plateRate || 0) : 0;
    const totalPlateCost = totalPlatesQty * plateRate;

    const totalImpressions = originalImpressions + duplicateImpressions + triplicateImpressions + quadruplicateImpressions;

    let printingCost = 0;
    if (machine && totalImpressions > 0) {
      const baseRate = parseFloat(machine.perThousandRate || 0);
      const nextRate = parseFloat(machine.nextThousandRate || 0);

      // Calculate based on thousands
      if (totalImpressions <= 1000) {
        printingCost = baseRate;
      } else {
        const extraThousands = Math.ceil((totalImpressions - 1000) / 1000);
        printingCost = baseRate + (extraThousands * nextRate);
      }
      // Multiply printing runs by color count
      printingCost = printingCost * colorsCount;
    }

    // 6. Finishing Cost
    let totalFinishingCost = 0;
    selectedFinishings.forEach(fId => {
      const fItem = finishingItems.find(f => f.id === fId);
      if (fItem) {
        const rate = parseFloat(fItem.rate || 0);
        // E.g. folding/numbering/perforation is usually charged per 1000 copies, cutting/lamination flat
        if (fItem.finishingType === 'Numbering' || fItem.finishingType === 'Folding' || fItem.finishingType === 'Perforation') {
          totalFinishingCost += rate * (qty / 1000);
        } else {
          totalFinishingCost += rate; // Flat rate
        }
      }
    });

    // 7. Overall summaries
    const totalCost = totalPaperCost + totalPlateCost + printingCost + totalFinishingCost;
    const jobRate = totalCost * (1 + profitMarginPercent / 100);
    const balance = jobRate - advancePaid;

    return {
      totalSheets,
      paperCost: totalPaperCost.toFixed(2),
      plateQty: totalPlatesQty,
      plateCost: totalPlateCost.toFixed(2),
      printingCost: printingCost.toFixed(2),
      finishingCost: totalFinishingCost.toFixed(2),
      totalCost: totalCost.toFixed(2),
      jobRate: jobRate.toFixed(2),
      balance: Math.max(0, balance).toFixed(2)
    };
  };

  const costResult = getCalculatedCost();

  // Handle Form Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    const math = getCalculatedCost();

    // Seed department stage tracking tracking object
    const initialTracking = {
      Designing: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' },
      Printing: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' },
      Cutting: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' },
      Lamination: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' },
      Binding: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' },
      Packing: { status: 'Pending', startedBy: '', completedBy: '', startTime: '', endTime: '' }
    };

    const newJob = {
      ...formData,
      id: Date.now().toString(),
      totalSheets: costResult.totalSheets,
      paperCost: costResult.paperCost,
      plateQty: costResult.plateQty,
      plateCost: costResult.plateCost,
      printingCost: costResult.printingCost,
      finishingCost: costResult.finishingCost,
      totalCost: costResult.totalCost,
      jobRate: costResult.jobRate,
      balance: costResult.balance,
      selectedFinishingIds: selectedFinishings,
      status: 'Designing', // First stage overall
      tracking: initialTracking
    };

    const updatedJobs = [...jobs, newJob];
    setJobs(updatedJobs);
    localStorage.setItem('shree_jobs', JSON.stringify(updatedJobs));

    // Reset Form
    setFormData({
      jobNo: `JOB-${updatedJobs.length + 1001}`,
      jobDate: new Date().toISOString().split('T')[0],
      customerId: '',
      jobTypeId: '',
      jobName: '',
      quantity: '1000',
      deliveryDate: '',
      machineId: '',
      sizeId: '',
      paperId: '',
      paperType: '',
      paperGsm: '',
      originalSheetSize: '',
      numColors: '1',
      oneSideOrBoth: 'One Side',
      plateQty: '1',
      plateId: '',
      printingType: 'Original Printing',
      duplicateConfigId: '',
      duplicatePaperId: '',
      duplicatePrintedOrBlank: 'Printed',
      duplicateSides: 'One Side',
      triplicatePaperId: '',
      triplicatePrintedOrBlank: 'Printed',
      triplicateSides: 'One Side',
      quadruplicatePaperId: '',
      quadruplicatePrintedOrBlank: 'Printed',
      quadruplicateSides: 'One Side',
      hasDuplicate: 'No',
      numDuplicatePages: '1',
      duplicateType: 'Printed',
      duplicateInkId: '',
      triplicateInkId: '',
      quadruplicateInkId: '',
      profitMargin: '20',
      advance: '0',
      notes: ''
    });
    setSelectedFinishings([]);
    alert("Job Ticket order created successfully!");
  };

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';

  const selectedJobType = jobTypes.find(jt => jt.id === formData.jobTypeId);
  const isBillBook = selectedJobType?.typeName?.trim()?.toLowerCase() === 'bill book';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Job Ticket Entry Form</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Log new production jobs with automated calculators & cost estimates</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* Core details */}
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>General Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Job No. (Auto)</label>
              <input type="text" disabled value={formData.jobNo} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Job Date</label>
              <input type="date" required name="jobDate" value={formData.jobDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Customer Name *</label>
              <select required name="customerId" value={formData.customerId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Job Type *</label>
              <select required name="jobTypeId" value={formData.jobTypeId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Job Type</option>
                {jobTypes.map(jt => <option key={jt.id} value={jt.id}>{jt.typeName}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Job Name / Description *</label>
              <input required type="text" name="jobName" placeholder="e.g. A4 Bill Book printing" value={formData.jobName} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Quantity Required *</label>
              <input required type="number" name="quantity" value={formData.quantity} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Target Delivery Date</label>
              <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
          </div>
        </div>

        {/* Technical Configurations */}
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>Press & Printing Setup</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Printing Machine *</label>
              <select required name="machineId" value={formData.machineId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Machine</option>
                {machines.map(m => <option key={m.id} value={m.id}>{m.machineName} ({m.machineSize} • Ups: {m.ups})</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Job Finished Size *</label>
              <select required name="sizeId" value={formData.sizeId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Cut Size</option>
                {sizes.map(s => <option key={s.id} value={s.id}>{s.sizeName} (Cut: {s.cutInPerPaper})</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Paper Stock (Original) *</label>
              <select required name="paperId" value={formData.paperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Paper</option>
                {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
              </select>
            </div>

            {/* Read-only / auto-fed fields */}
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Original GSM (Auto)</label>
              <input type="text" disabled value={formData.paperGsm || 'Choose Paper'} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Original Parent Size (Auto)</label>
              <input type="text" disabled value={formData.originalSheetSize || 'Choose Paper'} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Number of Colours</label>
              <select name="numColors" value={formData.numColors} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="1">1 Colour</option>
                <option value="2">2 Colour</option>
                <option value="3">3 Colour</option>
                <option value="4">4 Colour (Full/CMYK)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Printing Sides</label>
              <select name="oneSideOrBoth" value={formData.oneSideOrBoth} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option>One Side</option>
                <option>Both Side</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Plate Model Selection *</label>
              <select required name="plateId" value={formData.plateId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Plate Type</option>
                {plates.map(p => <option key={p.id} value={p.id}>{p.plateName} ({p.plateSize} • ₹{p.plateRate})</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Calculated Plate Qty</label>
              <input type="text" disabled value={costResult.plateQty} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem', fontWeight: 700 }} />
            </div>
            {!isBillBook && (
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Printing Classification</label>
                <select name="printingType" value={formData.printingType} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                  <option value="Original Printing">Original Printing</option>
                  <option value="Duplicate Printing">Original + Duplicate Printing</option>
                  <option value="Triplicate Printing">Original + Duplicate + Triplicate</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Multi-part (Duplicate / Triplicate Sub masters) */}
        {isBillBook ? (
          <div className="card" style={{ animation: 'fadeInDown 0.4s ease both' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>Duplicate Details Section</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Duplicate</label>
                <select disabled value="Yes" style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem', background: '#f1f5f9', cursor: 'not-allowed' }}>
                  <option value="Yes">YES</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Number of Duplicate Pages *</label>
                <select name="numDuplicatePages" value={formData.numDuplicatePages || '1'} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Duplicate Type *</label>
                <select name="duplicateType" value={formData.duplicateType || 'Printed'} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                  <option value="Plain">Plain</option>
                  <option value="Printed">Printed</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
              {/* Duplicate Page 1 Config */}
              <div style={{ padding: '1rem', background: 'var(--bg-input-disabled)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-sidebar)' }}>Duplicate Copy 1 Parameters</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Stock *</label>
                    <select required name="duplicatePaperId" value={formData.duplicatePaperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                      <option value="">Select Paper</option>
                      {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
                    </select>
                  </div>
                  {formData.duplicateType === 'Printed' && (
                    <>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Side</label>
                        <select name="duplicateSides" value={formData.duplicateSides || 'One Side'} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                          <option>One Side</option>
                          <option>Both Side</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Ink Color *</label>
                        <select required name="duplicateInkId" value={formData.duplicateInkId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                          <option value="">Select Ink Color</option>
                          {inks.map(i => <option key={i.id} value={i.id}>{i.colorName}</option>)}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Duplicate Page 2 Config */}
              {parseInt(formData.numDuplicatePages) >= 2 && (
                <div style={{ padding: '1rem', background: 'var(--bg-input-disabled)', borderRadius: '8px', border: '1px solid var(--border-color)', animation: 'fadeInDown 0.3s ease both' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-sidebar)' }}>Duplicate Copy 2 (Triplicate) Parameters</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Stock *</label>
                      <select required name="triplicatePaperId" value={formData.triplicatePaperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                        <option value="">Select Paper</option>
                        {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
                      </select>
                    </div>
                    {formData.duplicateType === 'Printed' && (
                      <>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Side</label>
                          <select name="triplicateSides" value={formData.triplicateSides || 'One Side'} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                            <option>One Side</option>
                            <option>Both Side</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Ink Color *</label>
                          <select required name="triplicateInkId" value={formData.triplicateInkId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                            <option value="">Select Ink Color</option>
                            {inks.map(i => <option key={i.id} value={i.id}>{i.colorName}</option>)}
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Duplicate Page 3 Config */}
              {parseInt(formData.numDuplicatePages) >= 3 && (
                <div style={{ padding: '1rem', background: 'var(--bg-input-disabled)', borderRadius: '8px', border: '1px solid var(--border-color)', animation: 'fadeInDown 0.3s ease both' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-sidebar)' }}>Duplicate Copy 3 (Quadruplicate) Parameters</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Stock *</label>
                      <select required name="quadruplicatePaperId" value={formData.quadruplicatePaperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                        <option value="">Select Paper</option>
                        {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
                      </select>
                    </div>
                    {formData.duplicateType === 'Printed' && (
                      <>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Side</label>
                          <select name="quadruplicateSides" value={formData.quadruplicateSides || 'One Side'} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                            <option>One Side</option>
                            <option>Both Side</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Ink Color *</label>
                          <select required name="quadruplicateInkId" value={formData.quadruplicateInkId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                            <option value="">Select Ink Color</option>
                            {inks.map(i => <option key={i.id} value={i.id}>{i.colorName}</option>)}
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          (formData.printingType === 'Duplicate Printing' || formData.printingType === 'Triplicate Printing') && (
            <div className="card" style={{ animation: 'fadeInDown 0.4s ease both' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>Duplicate / Triplicate Sub-Master Details</h3>

              {/* Quick config loader */}
              <div style={{ marginBottom: '1.5rem', maxWidth: '350px' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Apply Pre-set Duplicate Template</label>
                <select name="duplicateConfigId" value={formData.duplicateConfigId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                  <option value="">-- Choose Template --</option>
                  {duplicateConfigs.map(dc => <option key={dc.id} value={dc.id}>{dc.configName} (sets: {dc.bookOfPages})</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Duplicate configs */}
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-sidebar)' }}>Duplicate Copy Parameters</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Duplicate Copy Paper stock *</label>
                      <select required name="duplicatePaperId" value={formData.duplicatePaperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                        <option value="">Select Paper</option>
                        {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Print Type</label>
                      <select name="duplicatePrintedOrBlank" value={formData.duplicatePrintedOrBlank} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                        <option>Printed</option>
                        <option>Blank</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Side</label>
                      <select name="duplicateSides" value={formData.duplicateSides} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                        <option>One Side</option>
                        <option>Both Side</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Triplicate configs */}
                {formData.printingType === 'Triplicate Printing' && (
                  <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <h4 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-sidebar)' }}>Triplicate Copy Parameters</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Triplicate Copy Paper stock *</label>
                        <select required name="triplicatePaperId" value={formData.triplicatePaperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                          <option value="">Select Paper</option>
                          {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Print Type</label>
                        <select name="triplicatePrintedOrBlank" value={formData.triplicatePrintedOrBlank} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                          <option>Printed</option>
                          <option>Blank</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Side</label>
                        <select name="triplicateSides" value={formData.triplicateSides} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                          <option>One Side</option>
                          <option>Both Side</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {/* Finishing List */}
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>Finishing Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {finishingItems.map(item => (
              <label
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: selectedFinishings.includes(item.id) ? 'var(--primary-light)' : 'var(--bg-card)',
                  borderColor: selectedFinishings.includes(item.id) ? 'var(--primary-color)' : 'var(--border-color)',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedFinishings.includes(item.id)}
                  onChange={() => handleFinishingCheck(item.id)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div>
                  <div style={{ fontWeight: 700 }}>{item.finishingType}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    ₹{item.rate} ({item.finishingType === 'Numbering' || item.finishingType === 'Folding' ? 'per 1k' : 'flat'})
                  </div>
                </div>
              </label>
            ))}
            {finishingItems.length === 0 && (
              <div style={{ gridColumn: '1/-1', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No finishing items configured. Go to finishing master to add options.
              </div>
            )}
          </div>
        </div>

        {/* Costing Engine Details and Submit */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', flexWrap: 'wrap' }}>
          {/* Notes and Advance inputs */}
          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 700 }}>Other Notes & Payments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Additional Notes / Job Instructions</label>
                <textarea
                  name="notes"
                  rows="4"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Enter details on color shades, binding margins, packaging specifications..."
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Profit Margin (%)</label>
                  <input type="number" name="profitMargin" value={formData.profitMargin} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Advance Deposit Paid (₹)</label>
                  <input type="number" name="advance" value={formData.advance} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Auto Costing Output Panel */}
          <div className="card animate-pulse" style={{ background: 'var(--primary-color)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffffff' }}>
              <Calculator style={{ color: '#ffffff' }} />
              Auto Costing Engine
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', borderBottom: '1px solid rgba(255, 255, 255, 0.2)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Total Calculated Sheets:</span>
                <strong style={{ color: '#ffffff' }}>{costResult.totalSheets} Sheets</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Calculated Paper Cost:</span>
                <strong style={{ color: '#ffffff' }}>₹{costResult.paperCost}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>CTP Plate Cost:</span>
                <strong style={{ color: '#ffffff' }}>₹{costResult.plateCost}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Machine Printing Cost:</span>
                <strong style={{ color: '#ffffff' }}>₹{costResult.printingCost}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Finishing Processing Cost:</span>
                <strong style={{ color: '#ffffff' }}>₹{costResult.finishingCost}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', borderBottom: '1px solid rgba(255, 255, 255, 0.2)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Total Net Production Cost:</span>
                <strong style={{ color: '#ffffff' }}>₹{costResult.totalCost}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', color: '#ffffff' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Job Rate (+{formData.profitMargin}% margin):</span>
                <strong style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>₹{costResult.jobRate}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Advance Paid:</span>
                <strong style={{ color: '#a7f3d0' }}>-₹{formData.advance}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', color: '#ffffff' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Balance Due:</span>
                <strong style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fca5a5' }}>₹{costResult.balance}</strong>
              </div>
            </div>

            <button type="submit" className="btn btn-submit-ticket" style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', background: '#ffffff', color: 'var(--primary-color)', border: 'none', fontWeight: 800, transition: 'all 0.2s' }}>
              Create Job Order Ticket
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};

export default JobEntry;
