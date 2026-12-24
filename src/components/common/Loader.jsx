export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <div
        className="w-9 h-9 rounded-full border-4 border-[#DCE7EE] border-t-[#087FC1] animate-spin"
        role="status"
        aria-label={label}
      />
      {label && <p className="text-sm text-[#718391] font-medium">{label}</p>}
    </div>
  );
}
