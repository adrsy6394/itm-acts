import { useEffect, useState } from 'react';
import { KeyRound, Plus, Search, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';

export default function FacultyManagement() {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    temporaryPassword: '',
    assignedDistricts: '',
  });
  const [saving, setSaving] = useState(false);

  const loadFaculty = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);
      const res = await apiRequest(`/faculty${qs.toString() ? `?${qs.toString()}` : ''}`);
      setFaculty(res.faculty || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaculty();
  }, [search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', mobile: '', temporaryPassword: '', assignedDistricts: '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({
      name: f.name || '',
      email: f.email || '',
      mobile: f.mobile || '',
      temporaryPassword: '',
      assignedDistricts: (f.assignedDistricts || []).join(', '),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const districts = form.assignedDistricts
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editing) {
        await apiRequest(`/faculty/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            mobile: form.mobile,
            assignedDistricts: districts,
          }),
        });
      } else {
        await apiRequest('/faculty', {
          method: 'POST',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            mobile: form.mobile,
            temporaryPassword: form.temporaryPassword,
            assignedDistricts: districts,
          }),
        });
      }
      setModalOpen(false);
      loadFaculty();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (f, nextStatus) => {
    if (!window.confirm(`Change "${f.name}" status to ${nextStatus}?`)) return;
    await apiRequest(`/faculty/${f._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadFaculty();
  };

  const handleResetPassword = async (f) => {
    const tempPw = window.prompt(`Enter new temporary password (min 8 chars) for ${f.name}:`);
    if (!tempPw || tempPw.length < 8) return;
    await apiRequest(`/faculty/${f._id}`, {
      method: 'PUT',
      body: JSON.stringify({ resetPassword: tempPw }),
    });
    window.alert('Password reset initiated. Faculty will be required to change it on next login.');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#718391] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty..."
              className="pl-9 pr-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Faculty
        </button>
      </div>

      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Mobile</th>
                <th className="py-2.5 px-3 font-semibold">Districts</th>
                <th className="py-2.5 px-3 font-semibold">Workload (A / P / C)</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {loading ? (
                <tr>
                  <td colSpan={6}><Loader label="Loading faculty..." /></td>
                </tr>
              ) : faculty.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#718391]">No faculty accounts found.</td>
                </tr>
              ) : (
                faculty.map((f) => (
                  <tr key={f._id}>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-[#142B3A]">{f.name}</p>
                      <p className="text-xs text-[#718391]">{f.email}</p>
                    </td>
                    <td className="py-2.5 px-3">{f.mobile || '—'}</td>
                    <td className="py-2.5 px-3 text-xs">
                      {(f.assignedDistricts || []).join(', ') || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-medium">
                      {f.workload?.assigned || 0} / {f.workload?.pending || 0} / {f.workload?.completed || 0}
                    </td>
                    <td className="py-2.5 px-3"><StatusBadge status={f.status} /></td>
                    <td className="py-2.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(f)}
                        className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResetPassword(f)}
                        className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <KeyRound className="w-3 h-3" /> Reset PW
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(f, f.status === 'active' ? 'inactive' : 'active')
                        }
                        className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                      >
                        {f.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE7EE] max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#063B5B]">
                {editing ? 'Edit Faculty Account' : 'Create Faculty Account'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-[#D64545]/10 text-xs text-[#D64545]">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Mobile Number"
                value={form.mobile}
                onChange={(e) => setForm((s) => ({ ...s, mobile: e.target.value }))}
                className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
              />
              {!editing && (
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Temporary Password (min 8 chars)"
                  value={form.temporaryPassword}
                  onChange={(e) => setForm((s) => ({ ...s, temporaryPassword: e.target.value }))}
                  className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
                />
              )}
              <input
                type="text"
                placeholder="Assigned Districts (comma-separated)"
                value={form.assignedDistricts}
                onChange={(e) => setForm((s) => ({ ...s, assignedDistricts: e.target.value }))}
                className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white font-semibold text-sm cursor-pointer"
              >
                {saving ? 'Saving...' : editing ? 'Update Faculty' : 'Create Faculty'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
