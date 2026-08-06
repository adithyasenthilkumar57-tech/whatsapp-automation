const Papa = require('papaparse');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

/**
 * Parse a CSV file and return structured data.
 */
function parseCSV(filePath) {
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const result = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  return {
    data: result.data,
    headers: result.meta.fields || [],
    errors: result.errors,
    totalRows: result.data.length,
  };
}

/**
 * Parse an XLSX/XLS file and return structured data.
 */
function parseExcel(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // Convert to JSON with headers
  const data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  const headers = data.length > 0 ? Object.keys(data[0]) : [];

  return {
    data,
    headers,
    errors: [],
    totalRows: data.length,
    sheetNames: workbook.SheetNames,
  };
}

/**
 * Auto-detect file type and parse accordingly.
 */
function parseFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.csv':
      return parseCSV(filePath);
    case '.xlsx':
    case '.xls':
      return parseExcel(filePath);
    default:
      throw new Error(`Unsupported file format: ${ext}. Use CSV, XLS, or XLSX.`);
  }
}

/**
 * Find duplicate entries based on a specific column.
 */
function findDuplicates(data, column) {
  const seen = new Map();
  const duplicates = [];

  data.forEach((row, index) => {
    const value = String(row[column] || '').trim();
    if (seen.has(value)) {
      duplicates.push({ index, value, firstOccurrence: seen.get(value) });
    } else {
      seen.set(value, index);
    }
  });

  return duplicates;
}

/**
 * Remove duplicate rows based on a specific column.
 */
function removeDuplicates(data, column) {
  const seen = new Set();
  return data.filter((row) => {
    const value = String(row[column] || '').trim();
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

/**
 * Generate a CSV string from data.
 */
function generateCSV(data, headers) {
  return Papa.unparse(data, { columns: headers });
}

module.exports = {
  parseCSV,
  parseExcel,
  parseFile,
  findDuplicates,
  removeDuplicates,
  generateCSV,
};
