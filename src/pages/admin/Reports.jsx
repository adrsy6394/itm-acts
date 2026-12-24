import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { apiRequest, tryRefreshToken } from '../../services/api';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import PaginationBar from '../../components/common/PaginationBar';
import Loader from '../../components/common/Loader';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function AuditLogsView() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/reports/audit-logs?page=${page}&limit=25`)
      .then((res) => {
        setLogs(res.logs || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
      <h2 className="text-lg font-bold text-[#063B5B] mb-4">Audit Logs</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Timestamp</th>
              <th className="py-2.5 px-3 font-semibold">Actor</th>
              <th className="py-2.5 px-3 font-semibold">Action</th>
              <th className="py-2.5 px-3 font-semibold">Entity</th>
              <th className="py-2.5 px-3 font-semibold">Reason / Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE7EE]">
            {loading ? (
              <tr><td colSpan={5}><Loader label="Loading audit logs..." /></td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-[#718391]">No audit events recorded.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l._id}>
                  <td className="py-2.5 px-3 text-xs text-[#718391]">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3">{l.actorId?.name || l.actorRole}</td>
                  <td className="py-2.5 px-3 font-mono text-xs">{l.action}</td>
                  <td className="py-2.5 px-3">{l.entityType}</td>
                  <td className="py-2.5 px-3 text-xs text-[#718391]">{l.reason || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <PaginationBar pagination={pagination} onPageChange={setPage} />
    </div>
  );
}

function AdminSettingsView() {
  const { user, updateUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    setErr('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      let res = await fetch(`${API_BASE_URL}/auth/profile-photo`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (res.status === 401 && (await tryRefreshToken())) {
        res = await fetch(`${API_BASE_URL}/auth/profile-photo`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      updateUser(data.user);
      setMsg('Profile photo updated successfully.');
    } catch (error) {
      setErr(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleChangePw = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      updateUser(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setMsg('Password updated successfully.');
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="max-w-lg bg-white border border-[#DCE7EE] rounded-2xl p-6 space-y-5">
      <div className="flex items-center gap-4">
        {user?.profilePhoto ? (
          <img
            src={user.profilePhoto}
            alt={user?.name}
            className="w-16 h-16 rounded-full object-cover border border-[#DCE7EE]"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[#EAF7FD] text-[#063B5B] font-bold text-xl flex items-center justify-center border border-[#DCE7EE]">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold text-[#063B5B]">Admin Profile &amp; Settings</h2>
          <p className="text-sm text-[#718391] mt-0.5">{user?.name} ({user?.email})</p>
          <label className="mt-2 inline-block px-3 py-1.5 rounded-lg bg-[#EAF7FD] text-[#063B5B] text-xs font-semibold cursor-pointer hover:bg-[#d8effa]">
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={handlePhotoUpload}
            />
          </label>
        </div>
      </div>
      {msg && <div className="p-3 rounded-lg bg-[#198754]/10 text-sm text-[#198754]">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-[#D64545]/10 text-sm text-[#D64545]">{err}</div>}
      <form onSubmit={handleChangePw} className="space-y-3">
        <input
          type="password"
          required
          placeholder="Current Password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="New Password (min 8 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}

export default function Reports({ section }) {
  if (section === 'audit-logs') return <AuditLogsView />;
  if (section === 'settings') return <AdminSettingsView />;

  const [facultyReport, setFacultyReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/reports/faculty')
      .then((res) => setFacultyReport(res.facultyReport || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#063B5B]">Faculty Performance &amp; Operational Reports</h2>
          <p className="text-xs text-[#718391] mt-0.5">
            Note: Interested enquiries are tracked separately from confirmed admissions.
          </p>
        </div>
        <a
          href={`${API_BASE_URL}/reports/export`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold"
        >
          <Download className="w-4 h-4" /> Export Excel
        </a>
      </div>

      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Faculty</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold">Assigned</th>
              <th className="py-2.5 px-3 font-semibold">Attempted</th>
              <th className="py-2.5 px-3 font-semibold">Pending</th>
              <th className="py-2.5 px-3 font-semibold">Interested</th>
              <th className="py-2.5 px-3 font-semibold">Not Int.</th>
              <th className="py-2.5 px-3 font-semibold">Follow-up</th>
              <th className="py-2.5 px-3 font-semibold">Completion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE7EE]">
            {loading ? (
              <tr><td colSpan={9}><Loader label="Loading reports..." /></td></tr>
            ) : facultyReport.length === 0 ? (
              <tr><td colSpan={9} className="py-8 text-center text-[#718391]">No faculty report data available.</td></tr>
            ) : (
              facultyReport.map((r) => (
                <tr key={r.facultyId}>
                  <td className="py-2.5 px-3 font-medium">{r.facultyName}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={r.status} /></td>
                  <td className="py-2.5 px-3">{r.assignedRecords}</td>
                  <td className="py-2.5 px-3">{r.attemptedRecords}</td>
                  <td className="py-2.5 px-3">{r.pendingRecords}</td>
                  <td className="py-2.5 px-3 text-[#198754] font-semibold">{r.interestedEnquiries}</td>
                  <td className="py-2.5 px-3 text-[#D64545]">{r.notInterested}</td>
                  <td className="py-2.5 px-3 text-[#E6A23C]">{r.followUpRequired}</td>
                  <td className="py-2.5 px-3 font-semibold">{r.completionPercentage}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
