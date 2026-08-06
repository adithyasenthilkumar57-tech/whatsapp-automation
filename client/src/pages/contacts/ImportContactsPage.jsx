import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { contactsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import { Upload, ArrowLeft, CheckCircle, FileText, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ImportContactsPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Upload, 2: Map Columns, 3: Preview & Import, 4: Done
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  // Column Mapping State
  const [columnMapping, setColumnMapping] = useState({
    phone: '',
    name: '',
    email: '',
    business: '',
    city: '',
  });

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await contactsAPI.upload(formData);
      setParsedData(res.data);

      // Auto-detect mappings based on header names
      const headers = res.data.headers.map((h) => h.toLowerCase());
      const autoMap = { phone: '', name: '', email: '', business: '', city: '' };

      res.data.headers.forEach((h) => {
        const lower = h.toLowerCase();
        if (lower.includes('phone') || lower.includes('mobile') || lower.includes('whatsapp') || lower.includes('number')) autoMap.phone = h;
        else if (lower.includes('name') || lower.includes('contact')) autoMap.name = h;
        else if (lower.includes('email') || lower.includes('mail')) autoMap.email = h;
        else if (lower.includes('business') || lower.includes('company') || lower.includes('org')) autoMap.business = h;
        else if (lower.includes('city') || lower.includes('location')) autoMap.city = h;
      });

      setColumnMapping(autoMap);
      setStep(2);
      toast.success('File parsed successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to parse file');
    } finally {
      setUploading(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!columnMapping.phone) {
      toast.error('Phone number mapping is required');
      return;
    }

    const formattedContacts = parsedData.data
      .map((row) => {
        const rawPhone = row[columnMapping.phone];
        const rawName = columnMapping.name ? row[columnMapping.name] : undefined;
        const rawEmail = columnMapping.email ? row[columnMapping.email] : undefined;
        const rawBusiness = columnMapping.business ? row[columnMapping.business] : undefined;
        const rawCity = columnMapping.city ? row[columnMapping.city] : undefined;

        let email = rawEmail ? String(rawEmail).trim() : undefined;
        if (
          email &&
          (email === '-' ||
            email.toLowerCase().includes('not available') ||
            email.toLowerCase() === 'n/a' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        ) {
          email = undefined;
        }

        let phone = rawPhone ? String(rawPhone).trim() : undefined;
        let name = rawName && rawName !== '-' ? String(rawName).trim() : undefined;
        let business = rawBusiness && rawBusiness !== '-' ? String(rawBusiness).trim() : undefined;
        let city = rawCity && rawCity !== '-' ? String(rawCity).trim() : undefined;

        return {
          phone,
          name,
          email,
          business,
          city,
        };
      })
      .filter((c) => c.phone);

    try {
      setImporting(true);
      const res = await contactsAPI.import({
        contacts: formattedContacts,
        skipDuplicates: true,
      });
      setImportResult(res.data);
      setStep(4);
      toast.success('Import completed!');
    } catch (err) {
      if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
        const msg = err.errors.slice(0, 3).map((e) => `${e.field}: ${e.message}`).join('; ');
        toast.error(`Validation failed: ${msg}`);
      } else {
        toast.error(err.message || 'Import failed');
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/contacts')}>
          Back to Contacts
        </Button>
        <div className="flex items-center gap-2">
          {['1. Upload', '2. Map Columns', '3. Import'].map((label, idx) => (
            <span
              key={idx}
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                step === idx + 1
                  ? 'bg-brand-500 text-white'
                  : step > idx + 1
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-gray-100 text-gray-400 dark:bg-dark-700'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Step 1: Upload File */}
      {step === 1 && (
        <Card title="Upload Contacts File (CSV, XLS, XLSX)">
          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-200 dark:border-dark-700 rounded-2xl p-8 text-center hover:border-brand-500 transition-colors">
              <Upload className="w-12 h-12 text-brand-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-dark-900 dark:text-dark-100">
                Choose a file or drag & drop here
              </p>
              <p className="text-xs text-dark-400 mt-1 mb-4">Supports CSV, XLS, and XLSX up to 10MB</p>
              <input
                type="file"
                accept=".csv,.xls,.xlsx"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center px-4 py-2 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 cursor-pointer"
              >
                Browse Files
              </label>
              {file && (
                <div className="mt-4 p-3 bg-brand-50 dark:bg-brand-500/10 rounded-xl inline-flex items-center gap-2 text-sm text-brand-600 dark:text-brand-400">
                  <FileText className="w-4 h-4" />
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <Button variant="primary" loading={uploading} disabled={!file} onClick={handleUpload}>
                Next: Map Columns
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 2: Column Mapping */}
      {step === 2 && parsedData && (
        <Card title="Map Spreadsheet Columns">
          <div className="space-y-4">
            <p className="text-xs text-dark-400">
              Match the columns from your file ({parsedData.totalRows} rows found) to Nexeon CRM fields:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'phone', label: 'Phone Number (Required)', required: true },
                { key: 'name', label: 'Contact Name' },
                { key: 'email', label: 'Email Address' },
                { key: 'business', label: 'Business / Company' },
                { key: 'city', label: 'City' },
              ].map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-xs font-semibold text-dark-700 dark:text-dark-300">
                    {field.label}
                  </label>
                  <select
                    value={columnMapping[field.key]}
                    onChange={(e) => setColumnMapping({ ...columnMapping, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 input-focus"
                  >
                    <option value="">-- Ignore Field --</option>
                    {parsedData.headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-dark-700">
              <Button variant="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep(3)} disabled={!columnMapping.phone}>
                Next: Preview & Confirm
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 3: Preview & Confirm */}
      {step === 3 && (
        <Card title="Preview Data Before Import">
          <div className="space-y-4">
            <div className="p-3 bg-brand-50 dark:bg-brand-500/10 rounded-xl text-xs text-brand-700 dark:text-brand-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              Showing first 5 sample records. Duplicates and invalid phone numbers will be filtered automatically.
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                  <tr>
                    <th className="pb-2">Phone</th>
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Email</th>
                    <th className="pb-2">Business</th>
                    <th className="pb-2">City</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                  {parsedData.data.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-mono text-dark-900 dark:text-dark-100 font-bold">{row[columnMapping.phone] || '-'}</td>
                      <td className="py-2">{columnMapping.name ? row[columnMapping.name] : '-'}</td>
                      <td className="py-2">{columnMapping.email ? row[columnMapping.email] : '-'}</td>
                      <td className="py-2">{columnMapping.business ? row[columnMapping.business] : '-'}</td>
                      <td className="py-2">{columnMapping.city ? row[columnMapping.city] : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-dark-700">
              <Button variant="secondary" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button variant="primary" loading={importing} onClick={handleExecuteImport}>
                Import {parsedData.data.length} Contacts Now
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 4: Import Complete */}
      {step === 4 && importResult && (
        <Card>
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Import Completed!</h2>

            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-2">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-center">
                <p className="text-xl font-bold text-emerald-600">{importResult.imported}</p>
                <p className="text-xs text-dark-400">Imported</p>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-xl text-center">
                <p className="text-xl font-bold text-amber-600">{importResult.duplicates}</p>
                <p className="text-xs text-dark-400">Duplicates</p>
              </div>
              <div className="p-3 bg-rose-50 dark:bg-rose-500/10 rounded-xl text-center">
                <p className="text-xl font-bold text-rose-600">{importResult.invalid}</p>
                <p className="text-xs text-dark-400">Invalid</p>
              </div>
            </div>

            <div className="pt-4">
              <Button variant="primary" onClick={() => navigate('/contacts')}>
                View Contacts List
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
