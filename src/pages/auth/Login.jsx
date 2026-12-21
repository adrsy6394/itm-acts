import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, PhoneCall } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export default function Login({ expectedRole }) {
  const { login, updateUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Temporary credential password-change state
  const [mustChangeModal, setMustChangeModal] = useState(false);
  const [pendingRole, setPendingRole] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      if (loggedInUser.mustChangePassword) {
        setPendingRole(loggedInUser.role);
        setMustChangeModal(true);
        return;
      }
      navigate(
        loggedInUser.role === 'admin' ? '/admin/dashboard' : '/faculty/dashboard',
        { replace: true }
      );
    } catch (err) {
      setServerError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.changePassword(password, newPassword);
      updateUser(res.user);
      setMustChangeModal(false);
      navigate(
        pendingRole === 'admin' ? '/admin/dashboard' : '/faculty/dashboard',
        { replace: true }
      );
    } catch (err) {
      setPwError(err.message || 'Failed to update password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F9FC]">
      {/* Branded Navy/Blue Panel */}
      <div className="lg:w-1/2 bg-[#032F4B] text-white p-8 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <img
          src="/itm-campus.jpg"
          alt="ITM Gorakhpur Campus"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#032F4B]/80 via-[#063B5B]/70 to-[#087FC1]/60" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <img
              src="/itm-logo.jpg"
              alt="ITM Logo"
              className="w-14 h-14 rounded-full object-cover bg-white p-1 shadow-sm"
            />
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
              <PhoneCall className="w-4 h-4 text-[#35B8F2]" />
              <span>Session 2026–27</span>
            </div>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold mt-8 leading-tight">
            ITM Admission Council
          </h1>
          <p className="text-[#EAF7FD]/90 mt-4 text-base lg:text-lg max-w-md">
            Admission Enquiry &amp; Faculty Calling Management System. Centralized
            student enquiry tracking, role-restricted calling workflows, and
            real-time admission monitoring.
          </p>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/15 text-xs text-[#EAF7FD]/75">
          Authorized Admin &amp; Faculty Portal • Protected Access
        </div>
      </div>

      {/* White Login Card */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-[#DCE7EE] rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-[#063B5B]">
            {expectedRole === 'admin'
              ? 'Admin Sign In'
              : expectedRole === 'faculty'
              ? 'Faculty Sign In'
              : 'Sign In'}
          </h2>
          <p className="text-sm text-[#718391] mt-1">
            Enter your registered email and password to continue.
          </p>

          {serverError && (
            <div className="mt-4 p-3 rounded-lg bg-[#D64545]/10 border border-[#D64545]/30 text-sm text-[#D64545]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label className="block text-sm font-medium text-[#142B3A] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#718391] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@itm.edu"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#DCE7EE] rounded-lg text-sm text-[#142B3A] focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#D64545] mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#142B3A] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#718391] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#DCE7EE] rounded-lg text-sm text-[#142B3A] focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718391] hover:text-[#142B3A]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#D64545] mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>

      {/* Mandatory Password Change Modal for Temporary Credentials */}
      {mustChangeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-[#DCE7EE] p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-bold text-[#063B5B]">
              Change Temporary Password
            </h3>
            <p className="text-sm text-[#718391] mt-1">
              For security, please set a new password before accessing your panel.
            </p>
            {pwError && (
              <div className="mt-3 p-2.5 rounded-lg bg-[#D64545]/10 text-xs text-[#D64545]">
                {pwError}
              </div>
            )}
            <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#142B3A] mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#142B3A] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white font-semibold text-sm"
              >
                {submitting ? 'Updating...' : 'Update Password & Continue'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
