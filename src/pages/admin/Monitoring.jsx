import { useEffect, useState } from 'react';
import { Eye, Unlock, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { studentService } from '../../services/studentService';
import StatusBadge from '../../components/common/StatusBadge';
import PaginationBar from '../../components/common/PaginationBar';
import Loader from '../../components/common/Loader';

export default function Monitoring({ section }) {
  const isFollowUps = section === 'follow-ups';
  const [records, setRecords] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [filters, setFilters] = useState({
    facultyId: '',
    district: '',
    status: isFollowUps ? 'follow_up_pending' : '',
    page: 1,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [reassignFacultyId, setReassignFacultyId] = useState('');

  useEffect(() => {
    apiRequest('/faculty').then((r) => setFaculty(r.faculty || []));
  }, []);

  const loadMonitoring = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams(
        Object.entries(filters).filter(([, v]) => v !== '')
      ).toString();
      const res = await apiRequest(`/reports/monitoring${qs ? `?${qs}` : ''}`);
      setRecords(res.records || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoring();
  }, [filters]);

  const openDetail = async (rec) => {
    const res = await studentService.getDetail(rec.studentId._id);
    setDetail({ assignment: rec, ...res });
    setReassignFacultyId('');
  };

  const handleUnlock = async () => {
    const reason = window.prompt('Enter audit reason to unlock this assignment:');
    if (!reason || !reason.trim()) return;
    await apiRequest(`/assignments/${detail.assignment._id}/unlock`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason.trim() }),
    });
    setDetail(null);
    loadMonitoring();
  };

  const handleReassign = async () => {
    if (!reassignFacultyId) return;
    const reason = window.prompt('Enter audit reason for reassignment:') || 'Admin reassignment';
    await apiRequest('/assignments/reassign', {
      method: 'POST',
      body: JSON.stringify({
        assignmentIds: [detail.assignment._id],
        toFacultyId: reassignFacultyId,
        reason,
      }),
    });
    setDetail(null);
    loadMonitoring();
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <select
          value={filters.facultyId}
          onChange={(e) => setFilters((f) => ({ ...f, facultyId: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Faculty</option>
          {faculty.map((f) => (
            <option key={f._id} value={f._id}>{f.name}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="District"
          value={filters.district}
          onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="follow_up_pending">Follow-up Pending</option>
          <option value="retry_required">Retry Required</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
        <h2 className="text-base font-bold text-[#063B5B] mb-4">
          {isFollowUps ? 'Follow-up & Retry Management' : 'Calling Monitoring'} ({pagination.total})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Student</th>
                <th className="py-2.5 px-3 font-semibold">School</th>
                <th className="py-2.5 px-3 font-semibold">Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Latest Outcome</th>
                <th className="py-2.5 px-3 font-semibold">Attempts</th>
                <th className="py-2.5 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {loading ? (
                <tr>
                  <td colSpan={7}><Loader label="Loading records..." /></td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#718391]">No records found.</td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id}>
                    <td className="py-2.5 px-3 font-medium">{r.studentId?.studentName || '—'}</td>
                    <td className="py-2.5 px-3">{r.studentId?.schoolName}</td>
                    <td className="py-2.5 px-3">{r.facultyId?.name}</td>
                    <td className="py-2.5 px-3"><StatusBadge status={r.status} /></td>
                    <td className="py-2.5 px-3">
                      {r.latestCall?.lastCallStatus ? (
                        <StatusBadge status={r.latestCall.lastCallStatus} />
                      ) : (
                        <span className="text-xs text-[#718391]">Not called</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">{r.latestCall?.attemptCount || 0}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(r)}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          pagination={pagination}
          onPageChange={(nextPage) => setFilters((f) => ({ ...f, page: nextPage }))}
        />
      </div>

      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE7EE] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#063B5B]">
                {detail.student?.studentName || 'Student'} — Call History &amp; Actions
              </h3>
              <button type="button" onClick={() => setDetail(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Admin Exceptional Actions */}
            <div className="p-4 rounded-xl bg-[#F5F9FC] border border-[#DCE7EE] flex flex-wrap items-center gap-3">
              {detail.assignment?.isLocked && (
                <button
                  type="button"
                  onClick={handleUnlock}
                  className="px-3 py-2 rounded-lg bg-[#E6A23C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" /> Unlock Stuck Record
                </button>
              )}
              <select
                value={reassignFacultyId}
                onChange={(e) => setReassignFacultyId(e.target.value)}
                className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-xs bg-white"
              >
                <option value="">Reassign to faculty...</option>
                {faculty
                  .filter((f) => f.status === 'active')
                  .map((f) => (
                    <option key={f._id} value={f._id}>{f.name}</option>
                  ))}
              </select>
              <button
                type="button"
                disabled={!reassignFacultyId}
                onClick={handleReassign}
                className="px-3 py-2 rounded-lg bg-[#FF8A00] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reassign
              </button>
            </div>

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
                <p className="text-sm text-[#718391]">No call attempts yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
