export function calculatePaperRequirement({
  quantity = 0,
  ups = 1,
  wastage = 0,
  parentSheetSize = '',
  jobSize = '',
  cutInPerPaper = 0,
}) {
  const qty = parseInt(quantity, 10) || 0;
  const upsPerSheet = parseInt(ups, 10) || 1;
  const waste = parseInt(wastage, 10) || 0;

  const baseSheets = upsPerSheet > 0 ? Math.ceil(qty / upsPerSheet) : 0;
  const requiredSheets = baseSheets + waste;

  return {
    quantity: qty,
    upsPerSheet,
    wastage: waste,
    parentSheetSize,
    jobSize,
    cutInPerPaper: parseFloat(cutInPerPaper) || 0,
    baseSheets,
    requiredSheets,
    formula: `Required Sheets = ceil(${qty} ÷ ${upsPerSheet}) + ${waste} = ${requiredSheets}`,
  };
}
