import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';
import { useAuth } from '../../contexts/AuthContext.jsx';
import '../../styles/index.css';
import { FaGithub, FaLinkedin, FaGoogle, FaMicrosoft, FaFacebook, FaXTwitter } from 'react-icons/fa6';
import { isConfigured as isFirebaseConfigured } from '../../config/firebase';


const AuthPage = () => {
  // --- State Hooks ---
  const [isSignUpActive, setIsSignUpActive] = useState(false);
  
  // Form input states - isolated to prevent state collisions and browser autofill overrides!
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
  
  // UI/Feedback states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // --- Hooks ---
  const { isAuthenticated, login, signup, socialLogin } = useAuth();
  const navigate = useNavigate();
  
  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);
  
  // --- Handlers ---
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
  
  const handleSignUpClick = () => {
    resetState();
    setIsSignUpActive(true);
  };
  
  const handleLoginClick = () => {
    resetState();
    setIsSignUpActive(false);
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
          role: signUpRole 
        });
        setSuccessMessage('Signup successful! Redirecting...');
      } else {
        await login({ 
          email: signInEmail, 
          password: signInPassword 
        });
        setSuccessMessage('Login successful! Redirecting...');
      }
      setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'An error occurred.';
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

      // Only use the typed email if it is explicitly dirty (entered by the user) 
      // AND does not match the default mentor email when attempting a student login
      const isAutofillMentorTrap = activeRole === 'student' && activeEmail.trim().toLowerCase() === 'aneesh@eskillveda.com';
      
      if (isEmailDirty && activeEmail.trim() && !isAutofillMentorTrap) {
        customUserObj = {
          name: activeName.trim() || activeEmail.split('@')[0] || `${provider} User`,
          email: activeEmail.trim(),
          role: activeRole || 'student'
        };
      } else {
        // Fallback dynamically based on the active role selected in the UI!
        if (activeRole === 'mentor') {
          if (provider === 'Google') {
            customUserObj = {
              name: 'Aneesh Jain',
              email: 'aneesh@eskillveda.com',
              role: 'mentor'
            };
          } else if (provider === 'LinkedIn') {
            customUserObj = {
              name: 'Indrani Talukdar',
              email: 'indrani@eskillveda.com',
              role: 'mentor'
            };
          } else if (provider === 'Microsoft') {
            customUserObj = {
              name: 'Sujeet Pandey',
              email: 'sujeet@eskillveda.com',
              role: 'mentor'
            };
          } else {
            customUserObj = {
              name: `${provider} Mentor Preview`,
              email: `${provider.toLowerCase()}_mentor@eskillveda.com`,
              role: 'mentor'
            };
          }
        } else {
          // Student fallback preview!
          if (provider === 'Google') {
            customUserObj = {
              name: 'Aarav Sharma',
              email: 'aarav@eskillveda.com',
              role: 'student'
            };
          } else if (provider === 'LinkedIn') {
            customUserObj = {
              name: 'Rohan Gupta',
              email: 'rohan@eskillveda.com',
              role: 'student'
            };
          } else if (provider === 'Microsoft') {
            customUserObj = {
              name: 'Ananya Iyer',
              email: 'ananya@eskillveda.com',
              role: 'student'
            };
          } else {
            customUserObj = {
              name: `${provider} Student Preview`,
              email: `${provider.toLowerCase()}_student@eskillveda.com`,
              role: 'student'
            };
          }
        }
      }
      
      const res = await socialLogin(provider, customUserObj);
      if (res.success) {
        if (provider === 'Google' && res.mode === 'demo') {
          setSuccessMessage(`Google Auth (Demo Mode) successful as ${res.user.name}! Redirecting...`);
        } else {
          setSuccessMessage(`Successfully authenticated via ${provider} as ${res.user.name}! Redirecting...`);
        }
        setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
      }
    } catch (err) {
      setError(err?.message || `Social login with ${provider} failed.`);
    } finally {
      setLoading(false);
    }
  };
  
  if (isAuthenticated) return null;

  // MODIFIED: Removed 'href' property as these are now for display only
  const socialLinks = [
    { Icon: FaGithub, name: 'GitHub' },
    { Icon: FaLinkedin, name: 'LinkedIn' },
    { Icon: FaGoogle, name: 'Google' },
    { Icon: FaMicrosoft, name: 'Microsoft' },
    { Icon: FaFacebook, name: 'Facebook' },
    { Icon: FaXTwitter, name: 'X (Twitter)' }
  ];

  
  return (
    <div className={`authpage-container ${isSignUpActive ? 'sign-up-mode' : ''}`}>
      <div className="authpage-forms-container">
        <div className="authpage-signin-signup">
          {/* Sign In Form */}
          <form onSubmit={handleSubmit} className="authpage-sign-in-form">
            <h2 className="authpage-auth-title">Login</h2>
            
            <input
              type="email"
              placeholder="Email"
              value={signInEmail}
              onChange={(e) => {
                setSignInEmail(e.target.value);
                setIsSignInEmailDirty(true);
              }}
              required
              disabled={loading || isSignUpActive}
              className="input-field auth-input"
              autoComplete="username"
            />
            
            <input
              type="password"
              placeholder="Password"
              value={signInPassword}
              onChange={(e) => setSignInPassword(e.target.value)}
              required
              disabled={loading || isSignUpActive}
              className="input-field auth-input"
              autoComplete="current-password"
            />
            
            <div className="role-selector-container">
              <span className="role-selector-label">I want to login as a:</span>
              <div className="role-options">
                <button
                  type="button"
                  className={`role-option-btn ${signInRole === 'student' ? 'active' : ''}`}
                  onClick={() => setSignInRole('student')}
                  disabled={loading || isSignUpActive}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={`role-option-btn ${signInRole === 'mentor' ? 'active' : ''}`}
                  onClick={() => setSignInRole('mentor')}
                  disabled={loading || isSignUpActive}
                >
                  Mentor
                </button>
              </div>
            </div>
            
            {error && <div className="authpage-auth-error">{error}</div>}
            {successMessage && <div className="authpage-auth-success">{successMessage}</div>}
            
            <button type="submit" className="authpage-auth-btn" disabled={loading || isSignUpActive}>
              {loading ? <div className="authpage-spinner"></div> : 'Login'}
            </button>
            
            <div className="social-login-section">
              <div className="social-login-text">
                Or Login with:
                {!isFirebaseConfigured && (
                  <span style={{ fontSize: '0.75rem', color: '#f59e0b', marginLeft: '5px', fontWeight: 'bold' }}>
                    (Demo Mode)
                  </span>
                )}
              </div>
              <div className="social-login-icons">
                {socialLinks.map((link, index) => {
                  const keyClass = link.name.toLowerCase().replace(/ \(/g, '-').replace(/\)/g, '');
                  return (
                    <div
                      key={index}
                      className={`social-login-link ${keyClass}`}
                      onClick={() => handleSocialLogin(link.name)}
                      aria-label={link.name}
                      title={`Log in with ${link.name}`}
                    >
                      <link.Icon size={24} />
                    </div>
                  );
                })}
              </div>
            </div>

          </form>
          
          {/* Sign Up Form */}
          <form onSubmit={handleSubmit} className="authpage-sign-up-form">
            <h2 className="authpage-auth-title">Sign Up</h2>
            
            <input
              type="text"
              placeholder="Full Name"
              value={signUpName}
              onChange={(e) => setSignUpName(e.target.value)}
              required
              disabled={loading || !isSignUpActive}
              className="input-field auth-input"
            />
            
            <input
              type="email"
              placeholder="Email"
              value={signUpEmail}
              onChange={(e) => {
                setSignUpEmail(e.target.value);
                setIsSignUpEmailDirty(true);
              }}
              required
              disabled={loading || !isSignUpActive}
              className="input-field auth-input"
              autoComplete="username"
            />
            
            <input
              type="password"
              placeholder="Password"
              value={signUpPassword}
              onChange={(e) => setSignUpPassword(e.target.value)}
              required
              disabled={loading || !isSignUpActive}
              className="input-field auth-input"
              autoComplete="new-password"
            />
            
            <input
              type="password"
              placeholder="Confirm Password"
              value={signUpConfirmPassword}
              onChange={(e) => setSignUpConfirmPassword(e.target.value)}
              required
              disabled={loading || !isSignUpActive}
              className="input-field auth-input"
              autoComplete="new-password"
            />
            
            <div className="role-selector-container">
              <span className="role-selector-label">I want to join as a:</span>
              <div className="role-options">
                <button
                  type="button"
                  className={`role-option-btn ${signUpRole === 'student' ? 'active' : ''}`}
                  onClick={() => setSignUpRole('student')}
                  disabled={loading || !isSignUpActive}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={`role-option-btn ${signUpRole === 'mentor' ? 'active' : ''}`}
                  onClick={() => setSignUpRole('mentor')}
                  disabled={loading || !isSignUpActive}
                >
                  Mentor
                </button>
              </div>
            </div>
            
            {error && <div className="authpage-auth-error">{error}</div>}
            {successMessage && <div className="authpage-auth-success">{successMessage}</div>}
            
            <button type="submit" className="authpage-auth-btn" disabled={loading || !isSignUpActive}>
              {loading ? <div className="authpage-spinner"></div> : 'Sign Up'}
            </button>
            
            <div className="social-login-section">
              <div className="social-login-text">
                Or Signup with:
                {!isFirebaseConfigured && (
                  <span style={{ fontSize: '0.75rem', color: '#f59e0b', marginLeft: '5px', fontWeight: 'bold' }}>
                    (Demo Mode)
                  </span>
                )}
              </div>
              <div className="social-login-icons">
                {socialLinks.map((link, index) => {
                  const keyClass = link.name.toLowerCase().replace(/ \(/g, '-').replace(/\)/g, '');
                  return (
                    <div
                      key={index}
                      className={`social-login-link ${keyClass}`}
                      onClick={() => handleSocialLogin(link.name)}
                      aria-label={link.name}
                      title={`Sign up with ${link.name}`}
                    >
                      <link.Icon size={24} />
                    </div>
                  );
                })}
              </div>
            </div>

          </form>
        </div>
      </div>

      <div className="authpage-panels-container">
        <div className="authpage-panel authpage-left-panel">
          <div className="authpage-content">
            <h2>New here?</h2>
            <p>Join us today to Explore our AI Powered Platform</p>
            <button className="authpage-auth-btn authpage-transparent" onClick={handleSignUpClick}>
              Sign Up
            </button>
          </div>
        </div>
        <div className="authpage-panel authpage-right-panel">
          <div className="authpage-content">
            <h2>One of Us?</h2>
            <p>Login to Access Your Dashboard & Our Tools</p>
            <button className="authpage-auth-btn authpage-transparent" onClick={handleLoginClick}>
               Login
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AuthPage;
