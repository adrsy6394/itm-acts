const STATUS_MAP = {
  active: 'bg-[#198754]/10 text-[#198754] border-[#198754]/30',
  inactive: 'bg-[#718391]/10 text-[#718391] border-[#718391]/30',
  suspended: 'bg-[#D64545]/10 text-[#D64545] border-[#D64545]/30',
  pending: 'bg-[#E6A23C]/15 text-[#9c6514] border-[#E6A23C]/30',
  in_progress: 'bg-[#087FC1]/10 text-[#087FC1] border-[#087FC1]/30',
  completed: 'bg-[#198754]/10 text-[#198754] border-[#198754]/30',
  result_submitted: 'bg-[#198754]/10 text-[#198754] border-[#198754]/30',
  follow_up_pending: 'bg-[#E6A23C]/15 text-[#9c6514] border-[#E6A23C]/30',
  retry_required: 'bg-[#FF8A00]/10 text-[#cc6e00] border-[#FF8A00]/30',
  interested: 'bg-[#198754]/10 text-[#198754] border-[#198754]/30',
  not_interested: 'bg-[#D64545]/10 text-[#D64545] border-[#D64545]/30',
  no_answer: 'bg-[#E6A23C]/15 text-[#9c6514] border-[#E6A23C]/30',
  busy: 'bg-[#E6A23C]/15 text-[#9c6514] border-[#E6A23C]/30',
  switched_off: 'bg-[#718391]/15 text-[#718391] border-[#718391]/30',
  network_issue: 'bg-[#718391]/15 text-[#718391] border-[#718391]/30',
  wrong_number: 'bg-[#D64545]/10 text-[#D64545] border-[#D64545]/30',
  call_back_required: 'bg-[#087FC1]/10 text-[#087FC1] border-[#087FC1]/30',
};

export default function StatusBadge({ status }) {
  const key = String(status || 'unknown').toLowerCase();
  const label = key.replace(/_/g, ' ');
  const cls = STATUS_MAP[key] || 'bg-[#EAF7FD] text-[#063B5B] border-[#DCE7EE]';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${cls}`}>
      {label}
    </span>
  );
}
