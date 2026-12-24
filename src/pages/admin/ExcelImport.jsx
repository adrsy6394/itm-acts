import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Trash2, Upload } from 'lucide-react';
import { apiRequest, tryRefreshToken } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function ImportHistoryView() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBatches = () => {
    setLoading(true);
    apiRequest('/import/batches')
      .then((res) => setBatches(res.batches || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const handleDeleteBatch = async (b) => {
    if (!window.confirm(`Delete "${b.fileName}" and all ${b.successfulRows} imported student records?`)) {
      return;
    }
    try {
      await apiRequest(`/import/batches/${b._id}`, { method: 'DELETE' });
      loadBatches();
    } catch (err) {
      window.alert(err.message || 'Failed to delete import batch');
    }
  };

  return (
    <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6">
      <h2 className="text-lg font-bold text-[#063B5B] mb-4">Import History</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
            <tr>
              <th className="py-2.5 px-3 font-semibold">File Name</th>
              <th className="py-2.5 px-3 font-semibold">Uploaded By</th>
              <th className="py-2.5 px-3 font-semibold">Total</th>
              <th className="py-2.5 px-3 font-semibold">Imported</th>
              <th className="py-2.5 px-3 font-semibold">Duplicates</th>
              <th className="py-2.5 px-3 font-semibold">Invalid</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold">Date</th>
              <th className="py-2.5 px-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE7EE]">
            {loading ? (
              <tr>
                <td colSpan={9}><Loader label="Loading import history..." /></td>
              </tr>
            ) : batches.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-[#718391]">No import batches found.</td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b._id}>
                  <td className="py-2.5 px-3 font-medium">{b.fileName}</td>
                  <td className="py-2.5 px-3">{b.uploadedBy?.name || 'Admin'}</td>
                  <td className="py-2.5 px-3">{b.totalRows}</td>
                  <td className="py-2.5 px-3 text-[#198754] font-semibold">{b.successfulRows}</td>
                  <td className="py-2.5 px-3 text-[#E6A23C]">{b.duplicateRows}</td>
                  <td className="py-2.5 px-3 text-[#D64545]">{b.invalidRows}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={b.status} /></td>
                  <td className="py-2.5 px-3 text-xs text-[#718391]">
                    {new Date(b.uploadedAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteBatch(b)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded border border-[#D64545]/40 text-[#D64545] hover:bg-[#D64545]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ExcelImport({ section }) {
  if (section === 'history') return <ImportHistoryView />;

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [duplicatePolicy, setDuplicatePolicy] = useState('flag');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handlePreview = async (selectedFile) => {
    const target = selectedFile || file;
    if (!target) {
      setError('Please select an .xlsx or .csv file');
      return;
    }
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', target);
      let res = await fetch(`${API_BASE_URL}/import/preview`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (res.status === 401 && (await tryRefreshToken())) {
        res = await fetch(`${API_BASE_URL}/import/preview`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Preview failed');
      setPreview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (cancel = false) => {
    if (!preview) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/import/confirm', {
        method: 'POST',
        body: JSON.stringify({
          batchId: preview.batchId,
          records: preview.validRecords,
          duplicatePolicy,
          cancel,
        }),
      });
      setSuccessMsg(
        cancel
          ? 'Import cancelled.'
          : `Import completed: ${res.counts?.insertedCount || 0} inserted, ${res.counts?.updatedCount || 0} updated, ${res.counts?.skippedCount || 0} skipped.`
      );
      setPreview(null);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#063B5B]">Excel / CSV Student Import</h2>
            <p className="text-sm text-[#718391] mt-1">
              Supported formats: <code>.xlsx</code>, <code>.csv</code>. Expected columns: Sr. No., Student Name, School Name, Area, Distics, Class (10/12), Stream, Contact No 1, Contact No 2.
            </p>
          </div>
          <a
            href={`${API_BASE_URL}/import/template`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCE7EE] bg-[#EAF7FD] text-[#063B5B] text-sm font-semibold hover:bg-[#d8effa]"
          >
            <Download className="w-4 h-4" />
            Download Sample Template
          </a>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-[#D64545]/10 border border-[#D64545]/30 text-sm text-[#D64545]">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 p-3 rounded-lg bg-[#198754]/10 border border-[#198754]/30 text-sm text-[#198754]">
            {successMsg}
          </div>
        )}

        {/* Upload Area */}
        <label className="mt-5 border-2 border-dashed border-[#087FC1]/40 bg-[#F5F9FC] rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#EAF7FD]/50 transition-colors">
          <Upload className="w-8 h-8 text-[#087FC1] mb-2" />
          <p className="text-sm font-semibold text-[#063B5B]">
            {file ? file.name : 'Click to browse or drop your Excel / CSV file here'}
          </p>
          <p className="text-xs text-[#718391] mt-1">Max file size: 10 MB</p>
          <input
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                handlePreview(f);
              }
            }}
          />
        </label>
      </div>

      {/* Preview Summary */}
      {preview && (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#087FC1]" />
            <h3 className="text-base font-bold text-[#063B5B]">
              Validation Preview — {preview.fileName}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-[#F5F9FC] border border-[#DCE7EE]">
              <p className="text-xs text-[#718391]">Total Rows</p>
              <p className="text-xl font-bold text-[#142B3A]">{preview.summary.totalRows}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#198754]/10 border border-[#198754]/30">
              <p className="text-xs text-[#198754]">Valid Rows</p>
              <p className="text-xl font-bold text-[#198754]">{preview.summary.validRows}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30">
              <p className="text-xs text-[#D64545]">Invalid Rows</p>
              <p className="text-xl font-bold text-[#D64545]">{preview.summary.invalidRows}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#E6A23C]/15 border border-[#E6A23C]/30">
              <p className="text-xs text-[#9c6514]">Potential Duplicates</p>
              <p className="text-xl font-bold text-[#9c6514]">{preview.summary.potentialDuplicates}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F9FC] border border-[#DCE7EE]">
              <p className="text-xs text-[#718391]">Missing Values</p>
              <p className="text-xl font-bold text-[#142B3A]">{preview.summary.missingRequiredValues}</p>
            </div>
          </div>

          {/* Duplicate Policy */}
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-sm font-medium text-[#142B3A]">
              Duplicate Handling Policy:
            </label>
            <select
              value={duplicatePolicy}
              onChange={(e) => setDuplicatePolicy(e.target.value)}
              className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
            >
              <option value="flag">Flag for review (Default)</option>
              <option value="skip">Skip duplicates</option>
              <option value="update">Update existing records</option>
            </select>
          </div>

          {/* Invalid Rows Table */}
          {preview.validationErrors?.length > 0 && (
            <div className="overflow-x-auto">
              <h4 className="text-sm font-semibold text-[#D64545] mb-2">
                Invalid Rows ({preview.validationErrors.length})
              </h4>
              <table className="w-full text-xs text-left border border-[#DCE7EE]">
                <thead className="bg-[#F5F9FC] text-[#063B5B]">
                  <tr>
                    <th className="py-2 px-3">Row #</th>
                    <th className="py-2 px-3">Errors</th>
                    <th className="py-2 px-3">Student / Mobile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE7EE]">
                  {preview.validationErrors.slice(0, 50).map((err, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-semibold">{err.rowNumber}</td>
                      <td className="py-2 px-3 text-[#D64545]">{err.errors?.join(', ')}</td>
                      <td className="py-2 px-3">
                        {err.rawData?.studentName || '—'} ({err.rawData?.mobile || '—'})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={loading || preview.summary.validRows === 0}
              onClick={() => handleConfirm(false)}
              className="px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] disabled:opacity-50 text-white font-semibold text-sm cursor-pointer"
            >
              {loading ? 'Processing...' : 'Confirm Import'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleConfirm(true)}
              className="px-4 py-2.5 rounded-lg border border-[#DCE7EE] bg-white text-[#063B5B] font-semibold text-sm hover:bg-[#F5F9FC] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
