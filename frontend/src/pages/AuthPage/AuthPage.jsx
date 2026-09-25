import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Button, FormField, Input, Card, Badge } from '../../components/ui';
import { FaGithub, FaLinkedin, FaGoogle, FaMicrosoft } from 'react-icons/fa6';
import { Sparkles, CheckCircle2, ShieldCheck, GraduationCap, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

const AuthPage = () => {
  const [isSignUpActive, setIsSignUpActive] = useState(false);

  // Form input states
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signInRole, setSignInRole] = useState('student');
  const [isSignInEmailDirty, setIsSignInEmailDirty] = useState(false);

  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpRole, setSignUpRole] = useState('student');
  const [isSignUpEmailDirty, setIsSignUpEmailDirty] = useState(false);

  // Feedback states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { isAuthenticated, login, signup, socialLogin } = useAuth();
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
    setSignInRole('student');
    setIsSignInEmailDirty(false);
    setSignUpName('');
    setSignUpEmail('');
    setSignUpPassword('');
    setSignUpConfirmPassword('');
    setSignUpRole('student');
    setIsSignUpEmailDirty(false);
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
          role: signUpRole,
        });
        setSuccessMessage('Signup successful! Redirecting to dashboard...');
      } else {
        await login({
          email: signInEmail,
          password: signInPassword,
        });
        setSuccessMessage('Login successful! Redirecting to dashboard...');
      }
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'An error occurred during authentication.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      let customUserObj = null;
      const activeRole = isSignUpActive ? signUpRole : signInRole;
      const activeEmail = isSignUpActive ? signUpEmail : signInEmail;
      const activeName = isSignUpActive ? signUpName : '';
      const isEmailDirty = isSignUpActive ? isSignUpEmailDirty : isSignInEmailDirty;

      const isAutofillMentorTrap =
        activeRole === 'student' && activeEmail.trim().toLowerCase() === 'aneesh@eskillveda.com';

      if (isEmailDirty && activeEmail.trim() && !isAutofillMentorTrap) {
        customUserObj = {
          name: activeName.trim() || activeEmail.split('@')[0] || `${provider} User`,
          email: activeEmail.trim(),
          role: activeRole || 'student',
        };
      } else {
        if (activeRole === 'mentor') {
          if (provider === 'Google') {
            customUserObj = { name: 'Aneesh Jain', email: 'aneesh@eskillveda.com', role: 'mentor' };
          } else if (provider === 'LinkedIn') {
            customUserObj = { name: 'Indrani Talukdar', email: 'indrani@eskillveda.com', role: 'mentor' };
          } else if (provider === 'Microsoft') {
            customUserObj = { name: 'Sujeet Pandey', email: 'sujeet@eskillveda.com', role: 'mentor' };
          } else {
            customUserObj = { name: `${provider} Mentor`, email: `${provider.toLowerCase()}_mentor@eskillveda.com`, role: 'mentor' };
          }
        } else {
          if (provider === 'Google') {
            customUserObj = { name: 'Aarav Sharma', email: 'aarav@eskillveda.com', role: 'student' };
          } else if (provider === 'LinkedIn') {
            customUserObj = { name: 'Rohan Gupta', email: 'rohan@eskillveda.com', role: 'student' };
          } else if (provider === 'Microsoft') {
            customUserObj = { name: 'Ananya Iyer', email: 'ananya@eskillveda.com', role: 'student' };
          } else {
            customUserObj = { name: `${provider} Student`, email: `${provider.toLowerCase()}_student@eskillveda.com`, role: 'student' };
          }
        }
      }

      await socialLogin(provider, customUserObj);
      setSuccessMessage(`${provider} sign-in successful! Redirecting...`);
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      setError(`Failed to sign in with ${provider}: ` + (err.message || 'Error occurred.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center py-12 px-4 sm:px-6 bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Side: Brand Value Proposition (Hidden on small mobile) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-6 pr-4">
          <div className="inline-flex items-center gap-2">
            <Badge variant="pro" size="md">
              <Sparkles size={13} />
              <span>Next-Gen Platform</span>
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[var(--color-text-primary)] leading-[1.15] m-0">
            Elevate Your Career with Industry Mentors & AI
          </h1>

          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed m-0">
            Join over 25,000+ engineers, students, and mentors across India mastering Generative AI, Full-Stack development, and verified career tracks.
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">Verified Masterclasses</h4>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">Cryptographic certifications and direct mentor code reviews.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <GraduationCap size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">AI Career Studio</h4>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">ATS resume scanner, voice mock interviews, and automated matching.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Users size={16} className="shrink-0" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0">Active Tech Cohorts</h4>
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
                I am joining as a
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => (isSignUpActive ? setSignUpRole('student') : setSignInRole('student'))}
                  className={cn(
                    'py-2 px-3 rounded-[var(--radius-md)] text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                    (isSignUpActive ? signUpRole : signInRole) === 'student'
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  )}
                >
                  <GraduationCap size={14} className="shrink-0" />
                  <span>Student / Learner</span>
                </button>
                <button
                  type="button"
                  onClick={() => (isSignUpActive ? setSignUpRole('mentor') : setSignInRole('mentor'))}
                  className={cn(
                    'py-2 px-3 rounded-[var(--radius-md)] text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5',
                    (isSignUpActive ? signUpRole : signInRole) === 'mentor'
                      ? 'border-[var(--color-accent)] bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  )}
                >
                  <Users size={14} className="shrink-0" />
                  <span>Instructor / Mentor</span>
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

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUpActive && (
                <FormField label="Full Name" required>
                  <Input
                    type="text"
                    placeholder="Enter your name"
                    value={signUpName}
                    onChange={(e) => {
                      setSignUpName(e.target.value);
                      setIsSignUpEmailDirty(true);
                    }}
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
                      setIsSignUpEmailDirty(true);
                    } else {
                      setSignInEmail(e.target.value);
                      setIsSignInEmailDirty(true);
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
                {isSignUpActive ? 'Create Account' : 'Sign In'}
              </Button>
            </form>

            {/* Social Authentication Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--color-border-subtle)]" />
              </div>
              <span className="relative px-3 bg-[var(--color-bg-surface)] text-xs text-[var(--color-text-muted)] uppercase font-semibold">
                Or continue with
              </span>
            </div>

            {/* Social Buttons Grid */}
            <div className="grid grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => handleSocialLogin('Google')}
                disabled={loading}
                title="Sign in with Google"
                className="h-10 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center text-red-500 transition-colors cursor-pointer"
              >
                <FaGoogle size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('LinkedIn')}
                disabled={loading}
                title="Sign in with LinkedIn"
                className="h-10 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center text-blue-600 transition-colors cursor-pointer"
              >
                <FaLinkedin size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('Microsoft')}
                disabled={loading}
                title="Sign in with Microsoft"
                className="h-10 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center text-cyan-600 transition-colors cursor-pointer"
              >
                <FaMicrosoft size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('Github')}
                disabled={loading}
                title="Sign in with GitHub"
                className="h-10 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                <FaGithub size={16} />
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
