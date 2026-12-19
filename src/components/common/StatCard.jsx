export default function StatCard({ label, value, icon: Icon, accent = 'blue' }) {
  const accentStyles = {
    blue: 'bg-[#EAF7FD] text-[#087FC1]',
    navy: 'bg-[#063B5B]/10 text-[#063B5B]',
    orange: 'bg-[#FF8A00]/10 text-[#FF8A00]',
    green: 'bg-[#198754]/10 text-[#198754]',
    amber: 'bg-[#E6A23C]/15 text-[#b57a1c]',
    red: 'bg-[#D64545]/10 text-[#D64545]',
  };

  return (
    <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-[#718391] uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-[#142B3A] mt-1">{value ?? 0}</p>
      </div>
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accentStyles[accent] || accentStyles.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
