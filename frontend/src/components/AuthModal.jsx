import React, { useEffect, useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  AtSign,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Award,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';

export default function AuthModal({
  initialMode = 'login',
  onClose,
  guestProgress,
  stats = { completedCount: 0, totalEpisodes: 30, solvedCount: 0, totalQuestions: 125, totalXp: 0 },
}) {
  const {
    user,
    isAuthenticated,
    login,
    signup,
    logout,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    changePassword,
  } = useAuth();

  const [mode, setMode] = useState(isAuthenticated ? 'profile' : initialMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Forgot & Reset Password fields
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [devResetCode, setDevResetCode] = useState('');
  const [codeVerified, setCodeVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Change password (logged-in profile)
  const [currentPassword, setCurrentPassword] = useState('');
  const [profileNewPassword, setProfileNewPassword] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setSuccessMsg('');
    setShowPassword(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ identifier, password: loginPassword, guestProgress });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    if (signupPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await signup({
        name: fullName,
        username,
        email: signupEmail,
        password: signupPassword,
        guestProgress,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await forgotPassword(resetEmail);
      setDevResetCode(res.devResetCode || '');
      setCodeVerified(false);
      setResetCode('');
      setSuccessMsg(res.message || 'Verification code sent.');
      setMode('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!resetCode.trim()) {
      setError('Enter the 6-digit verification code first.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await verifyResetCode(resetEmail, resetCode);
      setCodeVerified(true);
      setSuccessMsg('Code verified! Choose your new password below.');
    } catch (err) {
      setCodeVerified(false);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({
        email: resetEmail,
        code: resetCode,
        newPassword,
      });
      setSuccessMsg('Password reset! Signing you in...');
      setTimeout(() => onClose(), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await changePassword({
        currentPassword,
        newPassword: profileNewPassword,
      });
      setCurrentPassword('');
      setProfileNewPassword('');
      setSuccessMsg('Password updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    await logout();
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="modal-backdrop auth-backdrop" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn auth-close-btn"
          onClick={onClose}
          aria-label="Close authentication modal"
        >
          <X size={20} />
        </button>

        <div className="auth-header">
          <div className="brand-logo sm">
            SQL<span>FLIX</span>
          </div>
          {mode === 'login' && (
            <>
              <h2>Sign In</h2>
              <p>Sync your episodes, 125+ challenges, and XP across sessions.</p>
            </>
          )}
          {mode === 'signup' && (
            <>
              <h2>Create Your Account</h2>
              <p>Start your Zero-to-Hero SQL journey and save progress in SQLite.</p>
            </>
          )}
          {mode === 'forgot' && (
            <>
              <h2>Forgot Password</h2>
              <p>Enter your account email to receive a 6-digit recovery code.</p>
            </>
          )}
          {mode === 'reset' && (
            <>
              <h2>Reset Password</h2>
              <p>
                Verify the 6-digit code sent to <strong>{resetEmail}</strong> and set a new password.
              </p>
            </>
          )}
          {mode === 'profile' && user && (
            <>
              <h2>Account &amp; Progress</h2>
              <p>Signed in as @{user.username}</p>
            </>
          )}
        </div>

        {error && (
          <div className="auth-alert error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="auth-alert success" role="status">
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLogin}>
            <label className="auth-field">
              <span>Email or Username</span>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or username"
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <div className="auth-row-between">
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('forgot')}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="nf-btn nf-btn-primary auth-submit" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>

            <p className="auth-switch-copy">
              New to SQLFLIX?{' '}
              <button type="button" className="auth-link-btn strong" onClick={() => switchMode('signup')}>
                Sign up now
              </button>
            </p>
          </form>
        )}

        {/* SIGNUP FORM */}
        {mode === 'signup' && (
          <form className="auth-form" onSubmit={handleSignup}>
            <label className="auth-field">
              <span>Full Name</span>
              <div className="auth-input-wrap">
                <User size={16} className="auth-input-icon" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aria Vance"
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Username</span>
              <div className="auth-input-wrap">
                <AtSign size={16} className="auth-input-icon" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="sql_master (letters, numbers, _)"
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Email</span>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <div className="auth-grid-2">
              <label className="auth-field">
                <span>Password</span>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 6 chars"
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Confirm</span>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                  />
                </div>
              </label>
            </div>

            <button
              type="button"
              className="auth-link-btn inline-toggle"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? 'Hide passwords' : 'Show passwords'}
            </button>

            <button type="submit" className="nf-btn nf-btn-primary auth-submit" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>

            <p className="auth-switch-copy">
              Already have an account?{' '}
              <button type="button" className="auth-link-btn strong" onClick={() => switchMode('login')}>
                Sign in
              </button>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD STEP 1 */}
        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handleRequestReset}>
            <label className="auth-field">
              <span>Account Email</span>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your registered email"
                />
              </div>
            </label>

            <button type="submit" className="nf-btn nf-btn-primary auth-submit" disabled={submitting}>
              {submitting ? 'Generating Code...' : 'Send Reset Code'}
            </button>

            <button
              type="button"
              className="auth-link-btn back-link"
              onClick={() => switchMode('login')}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD STEP 2: VERIFY CODE & RESET */}
        {mode === 'reset' && (
          <form className="auth-form" onSubmit={handleResetPassword}>
            {devResetCode && (
              <div className="dev-reset-banner">
                <div className="dev-reset-head">
                  <Sparkles size={14} className="text-amber" />
                  <span>Local Inbox Preview (No SMTP Required)</span>
                </div>
                <div className="dev-reset-body">
                  <span>Your 6-digit recovery code:</span>
                  <strong className="dev-code-chip">{devResetCode}</strong>
                  <button
                    type="button"
                    className="nf-btn nf-btn-glass sm"
                    onClick={() => setResetCode(devResetCode)}
                  >
                    Auto-fill
                  </button>
                </div>
              </div>
            )}

            <label className="auth-field">
              <span>6-Digit Verification Code</span>
              <div className="auth-code-row">
                <div className="auth-input-wrap" style={{ flex: 1 }}>
                  <KeyRound size={16} className="auth-input-icon" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => {
                      setResetCode(e.target.value.replace(/\D/g, ''));
                      setCodeVerified(false);
                    }}
                    placeholder="e.g. 482910"
                  />
                </div>
                <button
                  type="button"
                  className={`nf-btn sm ${codeVerified ? 'nf-btn-glass' : 'nf-btn-outline'}`}
                  onClick={handleVerifyCode}
                  disabled={submitting || !resetCode}
                >
                  {codeVerified ? '✓ Verified' : 'Verify Code'}
                </button>
              </div>
            </label>

            <label className="auth-field">
              <span>New Password</span>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <label className="auth-field">
              <span>Confirm New Password</span>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Repeat new password"
                />
              </div>
            </label>

            <button type="submit" className="nf-btn nf-btn-primary auth-submit" disabled={submitting}>
              {submitting ? 'Resetting Password...' : 'Reset Password & Sign In'}
            </button>

            <div className="auth-row-between">
              <button
                type="button"
                className="auth-link-btn back-link"
                onClick={() => switchMode('forgot')}
              >
                <ArrowLeft size={14} /> Resend code
              </button>
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('login')}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* PROFILE & CHANGE PASSWORD VIEW */}
        {mode === 'profile' && user && (
          <div className="profile-panel">
            <div className="profile-card">
              <div className="profile-avatar">
                {user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase()}
              </div>
              <div className="profile-meta">
                <h3>{user.name}</h3>
                <span>@{user.username} • {user.email}</span>
              </div>
              <span className="synced-badge">
                <ShieldCheck size={14} /> Synced
              </span>
            </div>

            <div className="profile-stats-row">
              <div className="profile-stat">
                <Award size={16} className="text-amber" />
                <strong>{stats.totalXp}</strong>
                <span>Total XP</span>
              </div>
              <div className="profile-stat">
                <Sparkles size={16} className="text-red" />
                <strong>
                  {stats.completedCount}/{stats.totalEpisodes}
                </strong>
                <span>Episodes</span>
              </div>
              <div className="profile-stat">
                <Trophy size={16} className="text-green" />
                <strong>
                  {stats.solvedCount}/{stats.totalQuestions}
                </strong>
                <span>Challenges</span>
              </div>
            </div>

            <form className="auth-form profile-pw-form" onSubmit={handleChangePassword}>
              <div className="profile-section-title">Change Password</div>
              <div className="auth-grid-2">
                <label className="auth-field">
                  <span>Current Password</span>
                  <div className="auth-input-wrap">
                    <Lock size={15} className="auth-input-icon" />
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current"
                    />
                  </div>
                </label>
                <label className="auth-field">
                  <span>New Password</span>
                  <div className="auth-input-wrap">
                    <Lock size={15} className="auth-input-icon" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={profileNewPassword}
                      onChange={(e) => setProfileNewPassword(e.target.value)}
                      placeholder="Min 6 chars"
                    />
                  </div>
                </label>
              </div>
              <button type="submit" className="nf-btn nf-btn-outline sm" disabled={submitting}>
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>

            <div className="profile-footer">
              <button
                type="button"
                className="nf-btn nf-btn-glass auth-logout-btn"
                onClick={handleLogout}
                disabled={submitting}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
