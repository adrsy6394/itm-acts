import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { callingService } from '../../services/callingService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';

export default function FollowUps() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    callingService
      .getFollowUps()
      .then((res) => setItems(res.followUps || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-[#063B5B]">
          Follow-ups &amp; Retry Queue ({items.length})
        </h2>
        <Link
          to="/faculty/calling"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold"
        >
          <PhoneCall className="w-3.5 h-3.5" /> Open Calling Workspace
        </Link>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4">
          <Loader label="Loading follow-ups..." />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-8 text-center text-[#718391]">
          No pending follow-ups or retries.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((a) => {
            const s = a.studentId || {};
            return (
              <div
                key={a._id}
                className="bg-white border border-[#DCE7EE] rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#142B3A]">{s.studentName || 'Student'}</p>
                    <p className="text-sm font-mono text-[#087FC1]">{s.mobile}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-xs text-[#718391]">
                  {s.schoolName} • Class {s.class} ({s.course})
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
