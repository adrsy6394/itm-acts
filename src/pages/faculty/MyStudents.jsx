import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { callingService } from '../../services/callingService';
import StatusBadge from '../../components/common/StatusBadge';
import PaginationBar from '../../components/common/PaginationBar';
import Loader from '../../components/common/Loader';

export default function MyStudents() {
  const [assignments, setAssignments] = useState([]);
  const [filters, setFilters] = useState({ school: '', class: '', status: '', page: 1, limit: 25 });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    callingService
      .getMyAssignments(filters)
      .then((res) => {
        setAssignments(res.assignments || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => setAssignments([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Filter by School"
          value={filters.school}
          onChange={(e) => setFilters((f) => ({ ...f, school: e.target.value }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <select
          value={filters.class}
          onChange={(e) => setFilters((f) => ({ ...f, class: e.target.value }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Classes</option>
          <option value="10">Class 10</option>
          <option value="12">Class 12</option>
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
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

      {loading ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4">
          <Loader label="Loading your assigned students..." />
        </div>
      ) : assignments.length === 0 ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-8 text-center text-[#718391]">
          No assigned students match your filters.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((a) => {
              const s = a.studentId || {};
              const isNext = a.status === 'in_progress';
              return (
                <div
                  key={a._id}
                  className={`bg-white rounded-2xl p-4 border ${
                    isNext ? 'border-[#FF8A00] ring-2 ring-[#FF8A00]/20' : 'border-[#DCE7EE]'
                  } space-y-2`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#142B3A]">
                        {s.srNo ? `#${s.srNo} • ` : ''}{s.studentName || 'Student'}
                      </p>
                      <p className="text-sm font-mono text-[#087FC1]">
                        {s.mobile}{s.contact2 ? ` / ${s.contact2}` : ''}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-xs text-[#718391]">
                    {s.schoolName} • Class {s.class} ({s.course})
                  </p>
                  {isNext && (
                    <Link
                      to="/faculty/calling"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] hover:underline"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Continue in Calling Workspace
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
          <PaginationBar
            pagination={pagination}
            onPageChange={(nextPage) => setFilters((f) => ({ ...f, page: nextPage }))}
          />
        </>
      )}
    </div>
  );
}
