import { useEffect, useState } from 'react';
import { CheckCircle2, Info, PhoneCall } from 'lucide-react';
import { callingService } from '../../services/callingService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';

const RESULT_OPTIONS = [
  { value: 'interested', label: 'Interested' },
  { value: 'not_interested', label: 'Not Interested' },
  { value: 'no_answer', label: 'No Answer' },
  { value: 'busy', label: 'Busy' },
  { value: 'switched_off', label: 'Switched Off' },
  { value: 'network_issue', label: 'Network Issue' },
  { value: 'wrong_number', label: 'Wrong Number' },
  { value: 'call_back_required', label: 'Call Back Required' },
];

export default function CallingWorkspace() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [callStatus, setCallStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [followUpRequired, setFollowUpRequired] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadNext = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await callingService.getNextStudent();
      setData(res);
      setCallStatus('');
      setRemarks('');
      setFollowUpRequired(false);
      setFollowUpDate('');
    } catch (err) {
      setError(err.message || 'Failed to load next student');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNext();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');

    if (!callStatus) {
      setError('Please select a calling result');
      return;
    }
    if (!remarks.trim()) {
      setError('Please enter remarks before submitting');
      return;
    }

    setSubmitting(true);
    try {
      await callingService.submitResult({
        assignmentId: data.assignment._id,
        callStatus,
        remarks: remarks.trim(),
        followUpRequired: followUpRequired || callStatus === 'call_back_required',
        followUpDate: followUpRequired && followUpDate ? followUpDate : null,
      });
      setSavedMsg('Result saved! Loading next eligible student...');
      await loadNext();
    } catch (err) {
      // Preserve entered remarks on recoverable error per design-prd.md 7
      setError(err.message || 'Failed to save calling result. Your remarks have been preserved.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#DCE7EE] rounded-2xl p-6">
        <Loader label="Loading next student in your calling queue..." />
      </div>
    );
  }

  const progress = data?.progress || { completed: 0, totalAssigned: 0 };
  const student = data?.student;
  const assignment = data?.assignment;

  if (!student || !assignment) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#DCE7EE] rounded-2xl p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-[#198754] mx-auto" />
        <h2 className="text-xl font-bold text-[#063B5B]">All Caught Up!</h2>
        <p className="text-sm text-[#718391]">
          You have completed {progress.completed} of {progress.totalAssigned} assigned students.
          No pending students are currently in your queue.
        </p>
      </div>
    );
  }

  const currentIndex = Math.min(progress.completed + 1, progress.totalAssigned || 1);

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* Progress Bar */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex items-center justify-between">
        <span className="text-sm font-bold text-[#063B5B]">
          Student {currentIndex} of {progress.totalAssigned}
        </span>
        <span className="text-xs font-medium text-[#087FC1] bg-[#EAF7FD] px-3 py-1 rounded-full">
          {progress.completed} Completed
        </span>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-xl bg-[#198754]/10 border border-[#198754]/30 text-sm text-[#198754]">
          {savedMsg}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-sm text-[#D64545]">
          {error}
        </div>
      )}

      {/* Clean White Student Card */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#142B3A]">
              {student.studentName || 'Student'}
            </h2>
            <p className="text-lg font-mono font-semibold text-[#087FC1] mt-0.5">
              {student.mobile}
            </p>
          </div>
          <StatusBadge status={assignment.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm bg-[#F5F9FC] p-4 rounded-xl border border-[#DCE7EE]">
          <div><span className="text-[#718391]">Sr. No.:</span> <strong>{student.srNo || '—'}</strong></div>
          <div><span className="text-[#718391]">Distics:</span> <strong>{student.district}</strong></div>
          <div><span className="text-[#718391]">Area:</span> <strong>{student.area}</strong></div>
          <div className="sm:col-span-2">
            <span className="text-[#718391]">School Name:</span> <strong>{student.schoolName}</strong>
          </div>
          <div><span className="text-[#718391]">Class:</span> <strong>{student.class}</strong></div>
          <div><span className="text-[#718391]">Stream:</span> <strong>{student.course}</strong></div>
          <div><span className="text-[#718391]">Contact No 1:</span> <strong className="font-mono">{student.mobile}</strong></div>
          <div><span className="text-[#718391]">Contact No 2:</span> <strong className="font-mono">{student.contact2 || '—'}</strong></div>
        </div>

        {/* Prominent Mobile Dialer Call Button(s) */}
        <div className={`grid gap-2.5 ${student.contact2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
          <a
            href={`tel:${student.mobile}`}
            className="w-full py-3.5 px-4 rounded-xl bg-[#FF8A00] hover:bg-[#e67c00] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm"
          >
            <PhoneCall className="w-5 h-5" />
            Call 1: {student.mobile}
          </a>
          {student.contact2 && (
            <a
              href={`tel:${student.contact2}`}
              className="w-full py-3.5 px-4 rounded-xl bg-[#087FC1] hover:bg-[#066aa2] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm"
            >
              <PhoneCall className="w-5 h-5" />
              Call 2: {student.contact2}
            </a>
          )}
        </div>

        <p className="text-xs text-[#718391] flex items-start gap-1.5">
          <Info className="w-4 h-4 shrink-0 text-[#087FC1] mt-0.5" />
          <span>
            Opening the phone dialer does not verify that a call was connected or completed.
            Please submit the calling outcome and remarks below to unlock the next student.
          </span>
        </p>

        {/* Previous Attempts */}
        {data.previousCalls?.length > 0 && (
          <div className="pt-2 border-t border-[#DCE7EE]">
            <p className="text-xs font-semibold text-[#063B5B] mb-2">
              Previous Attempts ({data.previousCalls.length})
            </p>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {data.previousCalls.map((c) => (
                <div key={c._id} className="text-xs bg-[#F5F9FC] p-2 rounded-lg flex justify-between gap-2">
                  <span>{c.remarks}</span>
                  <StatusBadge status={c.callStatus} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Result Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#DCE7EE] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-semibold text-[#063B5B] mb-2">
            Calling Result *
          </label>
          <div className="grid grid-cols-2 gap-2">
            {RESULT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCallStatus(opt.value)}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border text-left transition-colors cursor-pointer ${
                  callStatus === opt.value
                    ? 'bg-[#EAF7FD] border-[#087FC1] text-[#063B5B] font-semibold'
                    : 'bg-white border-[#DCE7EE] text-[#142B3A] hover:bg-[#F5F9FC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#063B5B] mb-1.5">
            Remarks *
          </label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter conversation details or call outcome remarks..."
            className="w-full px-3 py-2.5 border border-[#DCE7EE] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
          />
        </div>

        <div className="space-y-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#142B3A] cursor-pointer">
            <input
              type="checkbox"
              checked={followUpRequired || callStatus === 'call_back_required'}
              onChange={(e) => setFollowUpRequired(e.target.checked)}
              className="w-4 h-4"
            />
            <span>Mark for Follow-up</span>
          </label>

          {(followUpRequired || callStatus === 'call_back_required') && (
            <div>
              <label className="block text-xs text-[#718391] mb-1">
                Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-4 rounded-xl bg-[#FF8A00] hover:bg-[#e67c00] disabled:opacity-60 text-white font-bold text-base cursor-pointer"
        >
          {submitting ? 'Saving Result...' : 'Save Result & Next Student'}
        </button>
      </form>
    </div>
  );
}
