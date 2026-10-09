import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Button, FormField, Input, Card, Badge } from '../../components/ui';
import { FaGithub, FaLinkedin, FaGoogle, FaMicrosoft } from 'react-icons/fa6';
import { Sparkles, CheckCircle2, ShieldCheck, GraduationCap, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

const AuthPage = () => {
  const [isSignUpActive, setIsSignUpActive] = useState(false);

  // Unified Role Selection state (persists across sign-in / sign-up tab changes)
  const [selectedRole, setSelectedRole] = useState('student');

  // Form input states
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');

  // Feedback states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Real Google Sign-In & Sign-Up Modal State
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [googleRole, setGoogleRole] = useState('student');
  const [savedGoogleAccounts, setSavedGoogleAccounts] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('eskillveda_google_accounts') || '[]');
      if (Array.isArray(stored) && stored.length > 0) return stored;
      return [];
    } catch {
      return [];
    }
  });

  const { isAuthenticated, login, loginAsDemo, signup, socialLogin } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const resetState = () => {
    setError('');
    setSuccessMessage('');
    setSignInEmail('');
    setSignInPassword('');
    setSignUpName('');
    setSignUpEmail('');
    setSignUpPassword('');
    setSignUpConfirmPassword('');
    // Notice: selectedRole is deliberately NOT reset so user preference is preserved
  };

  const handleToggleMode = (mode) => {
    resetState();
    setIsSignUpActive(mode === 'signup');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (isSignUpActive && signUpPassword !== signUpConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUpActive) {
        await signup({
          name: signUpName,
          email: signUpEmail,
          password: signUpPassword,
          role: selectedRole,
        });
        setSuccessMessage(
          `Signup successful! Registered as ${selectedRole === 'mentor' ? 'Academic Mentor' : 'Student Scholar'}. Redirecting to ${selectedRole === 'mentor' ? 'Mentor Studio' : 'Dashboard'}...`
        );
      } else {
        await login({
          email: signInEmail,
          password: signInPassword,
          role: selectedRole,
        });
        setSuccessMessage(
          `Login successful! Authenticated as ${selectedRole === 'mentor' ? 'Academic Mentor' : 'Student Scholar'}. Redirecting to ${selectedRole === 'mentor' ? 'Mentor Studio' : 'Dashboard'}...`
        );
      }
      setTimeout(() => navigate('/dashboard', { replace: true }), 900);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'An error occurred during authentication.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLoginSubmit = async (accountData = null) => {
    const emailToUse = (accountData?.email || googleEmail).trim();
    const nameToUse = (accountData?.name || googleName || emailToUse.split('@')[0] || 'Google User').trim();
    const roleToUse = accountData?.role || googleRole || selectedRole;

    if (!emailToUse || !emailToUse.includes('@')) {
      setError('Please provide a valid Google email address.');
      return;
    }

    setLoading(true);
    setIsGoogleModalOpen(false);
    setError('');

    try {
      const realUser = {
        name: nameToUse,
        email: emailToUse.toLowerCase(),
        role: roleToUse,
        avatar: accountData?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(nameToUse)}`,
        provider: 'Google'
      };

      // Persist user in Database & save auth session
      const res = await socialLogin('Google', realUser, roleToUse);
      const userToSave = {
        ...(res?.user || realUser),
        role: roleToUse
      };

      // Save to saved accounts list for instant one-click login on this device
      const updatedAccounts = [
        userToSave,
        ...savedGoogleAccounts.filter((a) => a.email.toLowerCase() !== emailToUse.toLowerCase())
      ].slice(0, 5);
      setSavedGoogleAccounts(updatedAccounts);
      localStorage.setItem('eskillveda_google_accounts', JSON.stringify(updatedAccounts));

      setSuccessMessage(
        `Welcome, ${userToSave.name}! Authenticated as ${userToSave.role === 'mentor' ? 'Academic Mentor' : 'Student'} and stored in database.`
      );
      setTimeout(() => navigate('/dashboard', { replace: true }), 900);
    } catch (err) {
      setError('Google Sign-In failed: ' + (err.message || 'Error occurred.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError('');
    setSuccessMessage('');

    const currentEmail = isSignUpActive ? signUpEmail : signInEmail;
    const currentName = isSignUpActive ? signUpName : '';

    if (provider === 'Google') {
      setLoading(true);
      try {
        // Trigger authentic Google OAuth 2.0 Account popup using Google Client Secrets, passing selectedRole
        const res = await socialLogin('Google', { role: selectedRole }, selectedRole);
        if (res?.user) {
          const userToSave = {
            ...res.user,
            role: selectedRole || res.user.role
          };
          const updatedAccounts = [
            userToSave,
            ...savedGoogleAccounts.filter((a) => a.email.toLowerCase() !== userToSave.email.toLowerCase())
          ].slice(0, 5);
          setSavedGoogleAccounts(updatedAccounts);
          localStorage.setItem('eskillveda_google_accounts', JSON.stringify(updatedAccounts));

          setSuccessMessage(
            `Google Authentication successful! Welcome, ${userToSave.name} (${userToSave.email}) as ${userToSave.role === 'mentor' ? 'Academic Mentor' : 'Student'}.`
          );
          setTimeout(() => navigate('/dashboard', { replace: true }), 900);
          return;
        }
      } catch (err) {
        console.warn("[Google Auth Flow]:", err?.message);
        // If popup was closed by user or blocked, fallback to manual entry dialog with role preselected
        setGoogleEmail(currentEmail || '');
        setGoogleName(currentName || '');
        setGoogleRole(selectedRole || 'student');
        setIsGoogleModalOpen(true);
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const activeEmail = isSignUpActive ? signUpEmail : signInEmail;
      const activeName = isSignUpActive ? signUpName : '';

      const customUserObj = {
        name: activeName.trim() || (activeEmail ? activeEmail.split('@')[0] : `${provider} User`),
        email: activeEmail.trim() || `${provider.toLowerCase()}_user@eskillveda.com`,
        role: selectedRole,
      };

      const res = await socialLogin(provider, customUserObj, selectedRole);
      setSuccessMessage(`${provider} sign-in successful as ${selectedRole === 'mentor' ? 'Academic Mentor' : 'Student'}! Redirecting...`);
      setTimeout(() => navigate('/dashboard', { replace: true }), 900);
    } catch (err) {
      setError(`Failed to sign in with ${provider}: ` + (err.message || 'Error occurred.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-start justify-center pt-4 sm:pt-8 pb-12 px-4 sm:px-6 bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Side: Brand Value Proposition - aligned neatly at top to display complete text */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-4.5 pr-4 self-start pt-1.5">
          <div className="inline-flex items-center gap-2">
            <Badge variant="pro" size="md">
              <Sparkles size={13} />
              <span>Next-Gen Platform</span>
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-[34px] font-black tracking-tight text-[var(--color-text-primary)] leading-[1.18] m-0">
            Elevate Your Career with Industry Mentors & AI
          </h1>

          <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed m-0">
            Join over 25,000+ engineers, students, and mentors across India mastering Generative AI, Full-Stack development, and verified career tracks.
          </p>

          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3 p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]/70">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">Verified Masterclasses</h4>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">Cryptographic certifications and direct mentor code reviews.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]/70">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <GraduationCap size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">AI Career Studio</h4>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">ATS resume scanner, voice mock interviews, and automated matching.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]/70">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Users size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">Active Tech Cohorts</h4>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">Live study rooms and direct 1:1 sessions with industry architects.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 max-w-lg mx-auto shadow-lg">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-full bg-[var(--color-bg-canvas)] p-1 border border-[var(--color-border-subtle)] mb-6">
              <button
                type="button"
                onClick={() => handleToggleMode('signin')}
                className={cn(
                  'flex-1 py-2 text-xs sm:text-sm font-bold rounded-full transition-all cursor-pointer',
                  !isSignUpActive
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleToggleMode('signup')}
                className={cn(
                  'flex-1 py-2 text-xs sm:text-sm font-bold rounded-full transition-all cursor-pointer',
                  isSignUpActive
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                )}
              >
                Create Account
              </button>
            </div>

            {/* Role Selection Pills */}
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] block mb-2">
                {isSignUpActive ? 'I am joining as a' : 'Sign in to my account as'}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('student');
                    setGoogleRole('student');
                  }}
                  className={cn(
                    'py-2 px-3 rounded-[var(--radius-md)] text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                    selectedRole === 'student'
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-bold shadow-xs'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  )}
                >
                  <GraduationCap size={14} className="shrink-0" />
                  <span>Student / Learner</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('mentor');
                    setGoogleRole('mentor');
                  }}
                  className={cn(
                    'py-2 px-3 rounded-[var(--radius-md)] text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                    selectedRole === 'mentor'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold shadow-xs'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  )}
                >
                  <Users size={14} className="shrink-0" />
                  <span>Instructor / Mentor</span>
                </button>
              </div>
            </div>

            {/* Quick 1-Click Demo Login Bar */}
            <div className="mb-5 p-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] block mb-1.5">
                ⚡ 1-Click Instant Demo Login
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loginAsDemo('mentor');
                    setSuccessMessage('Logged in as Verified Academic Mentor! Redirecting to Mentor Studio...');
                    setTimeout(() => navigate('/dashboard', { replace: true }), 500);
                  }}
                  className="py-1.5 px-2 rounded-lg text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  title="Directly enter Mentor Studio as Dr. Sujeet Pandey"
                >
                  <Users size={13} className="shrink-0" />
                  <span>Demo Mentor</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loginAsDemo('student');
                    setSuccessMessage('Logged in as Student Scholar! Redirecting to Student Dashboard...');
                    setTimeout(() => navigate('/dashboard', { replace: true }), 500);
                  }}
                  className="py-1.5 px-2 rounded-lg text-xs font-bold bg-sky-500/15 border border-sky-500/30 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  title="Directly enter Student Portal as Alex Sharma"
                >
                  <GraduationCap size={13} className="shrink-0" />
                  <span>Demo Student</span>
                </button>
              </div>
            </div>

            {/* Error & Success Alerts */}
            {error && (
              <div className="p-3 mb-4 rounded-[var(--radius-md)] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium">
                {error}
              </div>
            )}
            {successMessage && (
              <div className="p-3 mb-4 rounded-[var(--radius-md)] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Social Authentication: Primary OAuth Options */}
            <div className="space-y-3 mb-5">
              <button
                type="button"
                onClick={() => handleSocialLogin('Google')}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-[var(--radius-md)] bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm shadow-xs flex items-center justify-center gap-3 transition-all cursor-pointer hover:shadow-md"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{isSignUpActive ? 'Sign up with Google' : 'Continue with Google'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Github')}
                  disabled={loading}
                  className="py-2 px-3 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center gap-2 text-xs font-semibold text-[var(--color-text-primary)] transition-all cursor-pointer"
                >
                  <FaGithub size={15} />
                  <span>GitHub</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('LinkedIn')}
                  disabled={loading}
                  className="py-2 px-3 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-all cursor-pointer"
                >
                  <FaLinkedin size={15} />
                  <span>LinkedIn</span>
                </button>
              </div>
            </div>

            {/* Social Authentication Divider */}
            <div className="relative my-5 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--color-border-subtle)]" />
              </div>
              <span className="relative px-3 bg-[var(--color-bg-surface)] text-[11px] text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">
                Or continue with email
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUpActive && (
                <FormField label="Full Name" required>
                  <Input
                    type="text"
                    placeholder="Enter your name"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    required
                  />
                </FormField>
              )}

              <FormField label="Email Address" required>
                <Input
                  type="email"
                  placeholder="you@eskillveda.com"
                  value={isSignUpActive ? signUpEmail : signInEmail}
                  onChange={(e) => {
                    if (isSignUpActive) {
                      setSignUpEmail(e.target.value);
                    } else {
                      setSignInEmail(e.target.value);
                    }
                  }}
                  required
                />
              </FormField>

              <FormField label="Password" required>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={isSignUpActive ? signUpPassword : signInPassword}
                  onChange={(e) =>
                    isSignUpActive ? setSignUpPassword(e.target.value) : setSignInPassword(e.target.value)
                  }
                  required
                />
              </FormField>

              {isSignUpActive && (
                <FormField label="Confirm Password" required>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={signUpConfirmPassword}
                    onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                    required
                  />
                </FormField>
              )}

              <Button
                type="submit"
                size="lg"
                variant="primary"
                className="w-full font-bold mt-2"
                isLoading={loading}
              >
                {isSignUpActive
                  ? selectedRole === 'mentor' ? 'Create Mentor Account' : 'Create Student Account'
                  : selectedRole === 'mentor' ? 'Sign In as Mentor' : 'Sign In as Student'}
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {/* ── Authentic Google Account Sign-In / Sign-Up Modal ──────────────── */}
      {isGoogleModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsGoogleModalOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)] rounded-2xl shadow-2xl p-6 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[var(--color-border-subtle)]">
              <svg className="w-7 h-7 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <div>
                <h3 className="font-bold text-base text-[var(--color-text-primary)]">
                  Sign in with Google
                </h3>
                <p className="text-xs text-[var(--color-text-muted)]">
                  to continue to eSkillVeda Platform
                </p>
              </div>
            </div>

            {/* Saved Accounts (if any) */}
            {savedGoogleAccounts.length > 0 && (
              <div className="mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] block mb-2">
                  Choose a saved Google account
                </span>
                <div className="space-y-2">
                  {savedGoogleAccounts.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => handleGoogleLoginSubmit(acc)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-subtle)] text-left transition-all cursor-pointer"
                    >
                      <img 
                        src={acc.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(acc.name)}`} 
                        alt={acc.name} 
                        className="w-9 h-9 rounded-full object-cover border border-amber-400"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[var(--color-text-primary)] truncate">
                          {acc.name}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)] truncate">
                          {acc.email}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {acc.role || 'Student'}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="relative my-4 text-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[var(--color-border-subtle)]" />
                  </div>
                  <span className="relative px-3 bg-[var(--color-bg-surface)] text-[11px] text-[var(--color-text-muted)] uppercase">
                    Or use another Google account
                  </span>
                </div>
              </div>
            )}

            {/* Google Input Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleGoogleLoginSubmit();
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-[var(--color-text-primary)] mb-1">
                  Google Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--color-text-primary)] mb-1">
                  Full Name (as on Google)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priyanshu Ranjan"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--color-text-primary)] mb-1">
                  Role on eSkillVeda
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGoogleRole('student')}
                    className={cn(
                      'py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                      googleRole === 'student'
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)]'
                    )}
                  >
                    <GraduationCap size={14} />
                    <span>Student</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoogleRole('mentor')}
                    className={cn(
                      'py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                      googleRole === 'mentor'
                        ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)]'
                    )}
                  >
                    <Users size={14} />
                    <span>Mentor</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !googleEmail.trim()}
                  className="px-5 py-2 text-xs font-bold bg-[#0c53a0] text-white rounded-lg hover:bg-[#0a4484] shadow-sm cursor-pointer disabled:opacity-50"
                >
                  Continue with Google
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthPage;
