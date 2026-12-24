import { useEffect, useState } from 'react';
import { callingService } from '../../services/callingService';
import StatusBadge from '../../components/common/StatusBadge';
import PaginationBar from '../../components/common/PaginationBar';
import Loader from '../../components/common/Loader';

export default function CallingHistory({ filter }) {
  const [logs, setLogs] = useState([]);
  const [callStatus, setCallStatus] = useState(filter === 'interested' ? 'interested' : '');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCallStatus(filter === 'interested' ? 'interested' : '');
    setPage(1);
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    callingService
      .getHistory({ callStatus, page, limit: 25 })
      .then((res) => {
        setLogs(res.logs || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [callStatus, page]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#063B5B]">
          {filter === 'interested' ? 'Interested Students' : 'My Calling History'}
        </h2>
        {filter !== 'interested' && (
          <select
            value={callStatus}
            onChange={(e) => setCallStatus(e.target.value)}
            className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
          >
            <option value="">All Outcomes</option>
            <option value="interested">Interested</option>
            <option value="not_interested">Not Interested</option>
            <option value="no_answer">No Answer</option>
            <option value="busy">Busy</option>
            <option value="switched_off">Switched Off</option>
            <option value="network_issue">Network Issue</option>
            <option value="wrong_number">Wrong Number</option>
            <option value="call_back_required">Call Back Required</option>
          </select>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4">
          <Loader label="Loading history..." />
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-8 text-center text-[#718391]">
          No calling records found.
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log._id}
                className="bg-white border border-[#DCE7EE] rounded-2xl p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#142B3A]">
                    {log.studentId?.studentName || 'Student'} ({log.studentId?.mobile})
                  </p>
                  <StatusBadge status={log.callStatus} />
                </div>
                <p className="text-xs text-[#718391]">
                  {log.studentId?.schoolName} • Attempt #{log.callAttempt} •{' '}
                  {new Date(log.createdAt).toLocaleString()}
                </p>
                <p className="text-sm text-[#142B3A]">{log.remarks}</p>
              </div>
            ))}
          </div>
          <PaginationBar pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
