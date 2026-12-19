import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  PhoneCall,
  PhoneOff,
  Users,
} from 'lucide-react';
import { callingService } from '../../services/callingService';
import { socket } from '../../services/socket';
import { authService } from '../../services/authService';
import { tryRefreshToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';

function FacultyProfileView() {
  const { user, updateUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    setErr('');
    setUploading(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const formData = new FormData();
      formData.append('photo', file);
      let res = await fetch(`${API_BASE_URL}/auth/profile-photo`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (res.status === 401 && (await tryRefreshToken())) {
        res = await fetch(`${API_BASE_URL}/auth/profile-photo`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      updateUser(data.user);
      setMsg('Profile photo updated successfully.');
    } catch (error) {
      setErr(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      updateUser(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setMsg('Password updated successfully.');
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="max-w-lg bg-white border border-[#DCE7EE] rounded-2xl p-6 space-y-5">
      <div className="flex items-center gap-4">
        {user?.profilePhoto ? (
          <img
            src={user.profilePhoto}
            alt={user?.name}
            className="w-16 h-16 rounded-full object-cover border border-[#DCE7EE]"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[#EAF7FD] text-[#063B5B] font-bold text-xl flex items-center justify-center border border-[#DCE7EE]">
            {user?.name?.charAt(0)?.toUpperCase() || 'F'}
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold text-[#063B5B]">My Profile</h2>
          <p className="text-sm text-[#142B3A] font-medium">{user?.name}</p>
          <p className="text-sm text-[#718391]">{user?.email}</p>
          <p className="text-sm text-[#718391]">{user?.mobile || 'No mobile set'}</p>
          <label className="mt-2 inline-block px-3 py-1.5 rounded-lg bg-[#EAF7FD] text-[#063B5B] text-xs font-semibold cursor-pointer hover:bg-[#d8effa]">
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={handlePhotoUpload}
            />
          </label>
        </div>
      </div>

      <hr className="border-[#DCE7EE]" />

      <h3 className="text-base font-bold text-[#063B5B]">Change Password</h3>
      {msg && <div className="p-3 rounded-lg bg-[#198754]/10 text-sm text-[#198754]">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-[#D64545]/10 text-sm text-[#D64545]">{err}</div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          required
          placeholder="Current Password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full px-3 py-2.5 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="New Password (min 8 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full px-3 py-2.5 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}

export default function FacultyDashboard({ section }) {
  if (section === 'profile') return <FacultyProfileView />;

  const [perf, setPerf] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPerf = () => {
    callingService
      .getPerformance()
      .then((res) => setPerf(res.performance))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPerf();
    socket.on('calling:updated', loadPerf);
    socket.on('assignment:updated', loadPerf);
    return () => {
      socket.off('calling:updated', loadPerf);
      socket.off('assignment:updated', loadPerf);
    };
  }, []);

  const p = perf || {};

  return (
    <div className="space-y-6">
      {/* Primary CTA */}
      <div className="bg-gradient-to-r from-[#063B5B] to-[#087FC1] rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            {section === 'performance' ? 'My Performance Summary' : 'Ready for Admission Calling?'}
          </h2>
          <p className="text-sm text-[#EAF7FD]/90 mt-1">
            You have {p.pending ?? 0} pending and {p.followUps ?? 0} follow-up students in your queue.
          </p>
        </div>
        <Link
          to="/faculty/calling"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF8A00] hover:bg-[#e67c00] text-white font-semibold text-sm shadow-sm shrink-0"
        >
          <PhoneCall className="w-4 h-4" />
          {p.inProgress > 0 || p.attempted > 0 ? 'Continue Calling' : 'Start Calling'}
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Assigned Students" value={loading ? '—' : p.totalAssigned} icon={Users} accent="navy" />
        <StatCard label="Attempted / Completed" value={loading ? '—' : p.completed} icon={CheckCircle2} accent="green" />
        <StatCard label="Pending" value={loading ? '—' : p.pending} icon={Clock} accent="amber" />
        <StatCard label="Interested" value={loading ? '—' : p.interested} icon={CheckCircle2} accent="green" />
        <StatCard label="Follow-up Required" value={loading ? '—' : p.followUps} icon={Clock} accent="orange" />
        <StatCard label="Unsuccessful Attempts" value={loading ? '—' : p.unsuccessful} icon={PhoneOff} accent="red" />
        <StatCard label="Today's Calls" value={loading ? '—' : p.todayCalls} icon={PhoneCall} accent="blue" />
        <StatCard label="Completion %" value={loading ? '—' : `${p.completionPercentage ?? 0}%`} icon={Award} accent="navy" />
      </div>
    </div>
  );
}
