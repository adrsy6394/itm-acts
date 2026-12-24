import { useEffect, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { studentService } from '../../services/studentService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';

function maskMobile(mobile = '') {
  const s = String(mobile);
  if (s.length <= 4) return '****';
  return `${'*'.repeat(s.length - 4)}${s.slice(-4)}`;
}

export default function StudentsManagement() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    district: '',
    area: '',
    schoolName: '',
    class: '',
    course: '',
    assignmentStatus: '',
    callingResult: '',
    page: 1,
    limit: 25,
  });
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await studentService.list(filters);
      setStudents(res.students || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const openDetail = async (id) => {
    try {
      const res = await studentService.getDetail(id);
      setDetail(res);
      setEditName(res.student?.studentName || '');
    } catch {
      // ignore
    }
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!detail?.student?._id) return;
    setSaving(true);
    try {
      await studentService.update(detail.student._id, { studentName: editName });
      await openDetail(detail.student._id);
      loadStudents();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#718391] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            placeholder="Search name or mobile..."
            className="w-full pl-9 pr-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
          />
        </div>
        <input
          type="text"
          value={filters.district}
          onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value, page: 1 }))}
          placeholder="District"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <input
          type="text"
          value={filters.area}
          onChange={(e) => setFilters((f) => ({ ...f, area: e.target.value, page: 1 }))}
          placeholder="Area"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <input
          type="text"
          value={filters.schoolName}
          onChange={(e) => setFilters((f) => ({ ...f, schoolName: e.target.value, page: 1 }))}
          placeholder="School / College"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <select
          value={filters.class}
          onChange={(e) => setFilters((f) => ({ ...f, class: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Classes</option>
          <option value="10">Class 10</option>
          <option value="12">Class 12</option>
        </select>
        <input
          type="text"
          value={filters.course}
          onChange={(e) => setFilters((f) => ({ ...f, course: e.target.value, page: 1 }))}
          placeholder="Stream (Biology, Maths...)"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <select
          value={filters.assignmentStatus}
          onChange={(e) => setFilters((f) => ({ ...f, assignmentStatus: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Assignment Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="follow_up_pending">Follow-up Pending</option>
          <option value="retry_required">Retry Required</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={filters.callingResult}
          onChange={(e) => setFilters((f) => ({ ...f, callingResult: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Calling Results</option>
          <option value="interested">Interested</option>
          <option value="not_interested">Not Interested</option>
          <option value="no_answer">No Answer</option>
          <option value="busy">Busy</option>
          <option value="switched_off">Switched Off</option>
          <option value="network_issue">Network Issue</option>
          <option value="wrong_number">Wrong Number</option>
          <option value="call_back_required">Call Back Required</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#063B5B]">
            Students ({pagination.total})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Sr. No.</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Student Name</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">School Name</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Area</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Distics</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Class</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Stream</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Contact No 1</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Contact No 2</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Assignment</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {loading ? (
                <tr>
                  <td colSpan={11}><Loader label="Loading students..." /></td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-[#718391]">No students found.</td>
                </tr>
              ) : (
                students.map((s, idx) => (
                  <tr key={s._id}>
                    <td className="py-2.5 px-3 text-xs text-[#718391]">
                      {s.srNo || (pagination.page - 1) * filters.limit + idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                      {s.studentName || '—'}
                      {s.isDuplicateFlagged && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#E6A23C]/15 text-[#9c6514]">
                          Duplicate
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">{s.schoolName}</td>
                    <td className="py-2.5 px-3">{s.area}</td>
                    <td className="py-2.5 px-3">{s.district}</td>
                    <td className="py-2.5 px-3">{s.class}</td>
                    <td className="py-2.5 px-3">{s.course}</td>
                    <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap">{maskMobile(s.mobile)}</td>
                    <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap">
                      {s.contact2 ? maskMobile(s.contact2) : '—'}
                    </td>
                    <td className="py-2.5 px-3">
                      {s.activeAssignment ? (
                        <div className="space-y-1">
                          <StatusBadge status={s.activeAssignment.status} />
                          <p className="text-xs text-[#718391]">{s.activeAssignment.facultyId?.name}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-[#718391]">Unassigned</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(s._id)}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-[#718391]">
            Page {pagination.page} of {pagination.totalPages || 1}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="px-3 py-1.5 rounded border border-[#DCE7EE] disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="px-3 py-1.5 rounded border border-[#DCE7EE] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Student Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE7EE] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#063B5B]">Student Detail &amp; History</h3>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="p-1 rounded hover:bg-[#F5F9FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-[#F5F9FC] p-4 rounded-xl border border-[#DCE7EE]">
              <div><span className="text-[#718391]">Sr. No.:</span> {detail.student.srNo || '—'}</div>
              <div><span className="text-[#718391]">Student Name:</span> {detail.student.studentName || '—'}</div>
              <div><span className="text-[#718391]">School Name:</span> {detail.student.schoolName}</div>
              <div><span className="text-[#718391]">Area:</span> {detail.student.area}</div>
              <div><span className="text-[#718391]">Distics:</span> {detail.student.district}</div>
              <div><span className="text-[#718391]">Class / Stream:</span> {detail.student.class} • {detail.student.course}</div>
              <div><span className="text-[#718391]">Contact No 1:</span> {detail.student.mobile}</div>
              <div><span className="text-[#718391]">Contact No 2:</span> {detail.student.contact2 || '—'}</div>
            </div>

            <form onSubmit={handleSaveStudent} className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-[#718391] mb-1">
                  Correct Student Name (Audited)
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </form>

            <div>
              <h4 className="text-sm font-bold text-[#063B5B] mb-2">
                Calling History ({detail.callLogs?.length || 0})
              </h4>
              <div className="space-y-2">
                {(detail.callLogs || []).map((log) => (
                  <div key={log._id} className="p-3 rounded-xl border border-[#DCE7EE] text-sm">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={log.callStatus} />
                      <span className="text-xs text-[#718391]">
                        Attempt #{log.callAttempt} • {log.facultyId?.name} • {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[#142B3A]">{log.remarks}</p>
                  </div>
                ))}
                {(!detail.callLogs || detail.callLogs.length === 0) && (
                  <p className="text-sm text-[#718391]">No call attempts recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
