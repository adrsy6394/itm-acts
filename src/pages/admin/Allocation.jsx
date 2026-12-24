import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';
import { studentService } from '../../services/studentService';
import Loader from '../../components/common/Loader';

export default function Allocation() {
  const [faculty, setFaculty] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [facultyId, setFacultyId] = useState('');
  const [partialLimit, setPartialLimit] = useState('');
  const [filters, setFilters] = useState({
    district: '',
    area: '',
    schoolName: '',
    class: '',
    course: '',
    page: 1,
    limit: 30,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [resultMsg, setResultMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest('/faculty?status=active').then((res) => setFaculty(res.faculty || []));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      studentService
        .list(filters)
        .then((res) => {
          setStudents(res.students || []);
          setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
          setSelectedIds([]);
        })
        .catch(() => setStudents([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const alreadyAssignedInView = students.filter((s) => s.activeAssignment).length;

  const handleAllocate = async () => {
    setError('');
    setResultMsg('');
    if (!facultyId) {
      setError('Please select a target faculty member');
      return;
    }

    const targetLabel =
      selectedIds.length > 0
        ? `${selectedIds.length} manually selected students`
        : partialLimit
        ? `up to ${partialLimit} unassigned filtered students`
        : `all unassigned students matching current filters`;

    if (!window.confirm(`Confirm allocation of ${targetLabel}?`)) return;

    setSubmitting(true);
    try {
      const res = await apiRequest('/assignments', {
        method: 'POST',
        body: JSON.stringify({
          facultyId,
          studentIds: selectedIds.length > 0 ? selectedIds : undefined,
          filters: selectedIds.length === 0 ? filters : undefined,
          limit: partialLimit ? Number(partialLimit) : undefined,
          session: '2026--27',
        }),
      });
      setResultMsg(
        `Allocated ${res.newlyAssignedCount} new records (${res.alreadyAssignedCount} were already assigned).`
      );
      const refreshed = await studentService.list(filters);
      setStudents(refreshed.students || []);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#063B5B]">Student Allocation</h2>

        {error && (
          <div className="p-3 rounded-lg bg-[#D64545]/10 text-sm text-[#D64545]">{error}</div>
        )}
        {resultMsg && (
          <div className="p-3 rounded-lg bg-[#198754]/10 text-sm text-[#198754]">{resultMsg}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="District"
            value={filters.district}
            onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value, page: 1 }))}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Area"
            value={filters.area}
            onChange={(e) => setFilters((f) => ({ ...f, area: e.target.value, page: 1 }))}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="School / College"
            value={filters.schoolName}
            onChange={(e) => setFilters((f) => ({ ...f, schoolName: e.target.value, page: 1 }))}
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
            placeholder="Stream"
            value={filters.course}
            onChange={(e) => setFilters((f) => ({ ...f, course: e.target.value, page: 1 }))}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#DCE7EE]">
          <select
            value={facultyId}
            onChange={(e) => setFacultyId(e.target.value)}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white min-w-60"
          >
            <option value="">Select Active Faculty</option>
            {faculty.map((f) => (
              <option key={f._id} value={f._id}>
                {f.name} ({f.workload?.assigned || 0} assigned)
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            placeholder="Partial count (optional)"
            value={partialLimit}
            onChange={(e) => setPartialLimit(e.target.value)}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm w-48"
          />

          <div className="text-xs text-[#718391]">
            Showing: <strong>{students.length}</strong> • Selected: <strong>{selectedIds.length}</strong> • Already Assigned: <strong>{alreadyAssignedInView}</strong>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleAllocate}
            className="ml-auto px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {submitting ? 'Allocating...' : 'Confirm Allocation'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
            <tr>
              <th className="py-2 px-3 w-10">Select</th>
              <th className="py-2 px-3 whitespace-nowrap">Sr. No.</th>
              <th className="py-2 px-3 whitespace-nowrap">Student Name</th>
              <th className="py-2 px-3 whitespace-nowrap">School Name</th>
              <th className="py-2 px-3 whitespace-nowrap">Area</th>
              <th className="py-2 px-3 whitespace-nowrap">Distics</th>
              <th className="py-2 px-3 whitespace-nowrap">Class</th>
              <th className="py-2 px-3 whitespace-nowrap">Stream</th>
              <th className="py-2 px-3 whitespace-nowrap">Contact No 1</th>
              <th className="py-2 px-3 whitespace-nowrap">Contact No 2</th>
              <th className="py-2 px-3 whitespace-nowrap">Current Assignment</th>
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
                <td className="py-2 px-3">
                  <input
                    type="checkbox"
                    disabled={Boolean(s.activeAssignment)}
                    checked={selectedIds.includes(s._id)}
                    onChange={() => toggleSelect(s._id)}
                  />
                </td>
                <td className="py-2 px-3 text-xs text-[#718391]">
                  {s.srNo || (pagination.page - 1) * filters.limit + idx + 1}
                </td>
                <td className="py-2 px-3 font-medium whitespace-nowrap">{s.studentName || '—'}</td>
                <td className="py-2 px-3">{s.schoolName}</td>
                <td className="py-2 px-3">{s.area}</td>
                <td className="py-2 px-3">{s.district}</td>
                <td className="py-2 px-3">{s.class}</td>
                <td className="py-2 px-3">{s.course}</td>
                <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{s.mobile}</td>
                <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{s.contact2 || '—'}</td>
                <td className="py-2 px-3 text-xs">
                  {s.activeAssignment ? (
                    <span className="text-[#087FC1] font-medium">
                      {s.activeAssignment.facultyId?.name} ({s.activeAssignment.status})
                    </span>
                  ) : (
                    <span className="text-[#718391]">Unassigned</span>
                  )}
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-[#718391]">
            Page {pagination.page} of {pagination.totalPages || 1} ({pagination.total} total)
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
              disabled={pagination.page >= (pagination.totalPages || 1)}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="px-3 py-1.5 rounded border border-[#DCE7EE] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
