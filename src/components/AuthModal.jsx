import React, { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';

export default function AuthModal({ isOpen, onClose, onLoginSuccess, showToast }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 모달이 열릴 때 상태 초기화
  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setNickname('');
      setPassword('');
      setConfirmPassword('');
      setError('');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email.');
      return;
    }

    setLoading(true);

    if (activeTab === 'signup') {
      // 회원가입 로직
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }

      const trimmedNickname = nickname.trim();
      if (!trimmedNickname) {
        setError('Please enter your nickname.');
        setLoading(false);
        return;
      }

      if (trimmedNickname.includes(' ') || trimmedNickname.includes('/')) {
        setError('Nickname cannot contain spaces or slashes (/).');
        setLoading(false);
        return;
      }

      createUserWithEmailAndPassword(auth, trimmedEmail, password)
        .then((userCredential) => {
          // 가입 후 닉네임(displayName) 설정
          updateProfile(userCredential.user, {
            displayName: trimmedNickname
          }).then(() => {
            showToast('Registration complete! Please log in.');
            setActiveTab('login');
            setPassword('');
            setConfirmPassword('');
            setLoading(false);
          }).catch((err) => {
            console.error(err);
            setError('Failed to set nickname.');
            setLoading(false);
          });
        })
        .catch((err) => {
          console.error(err);
          if (err.code === 'auth/email-already-in-use') {
            setError('This email is already in use.');
          } else if (err.code === 'auth/invalid-email') {
            setError('Invalid email format.');
          } else if (err.code === 'auth/weak-password') {
            setError('Password is too weak. (min 6 characters)');
          } else {
            setError('An error occurred during registration.');
          }
          setLoading(false);
        });
    } else {
      // 로그인 로직
      signInWithEmailAndPassword(auth, trimmedEmail, password)
        .then((userCredential) => {
          onLoginSuccess(userCredential.user.displayName || trimmedEmail);
          onClose();
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          if (
            err.code === 'auth/user-not-found' || 
            err.code === 'auth/wrong-password' || 
            err.code === 'auth/invalid-credential'
          ) {
            setError('Incorrect email or password.');
          } else if (err.code === 'auth/invalid-email') {
            setError('Invalid email format.');
          } else {
            setError('An error occurred during login.');
          }
          setLoading(false);
        });
    }
  };

  return (
    <div className="modal-backdrop active" onClick={(e) => e.target.classList.contains('modal-backdrop') && !loading && onClose()}>
      <div className="auth-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            disabled={loading}
            onClick={() => { setActiveTab('login'); setError(''); }}
          >
            Log In
          </button>
          <button 
            type="button" 
            className={`auth-tab-btn ${activeTab === 'signup' ? 'active' : ''}`}
            disabled={loading}
            onClick={() => { setActiveTab('signup'); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Email Address
            </label>
            <input 
              type="email" 
              className="form-input" 
              value={email}
              disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              required 
            />
          </div>

          {activeTab === 'signup' && (
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Nickname
              </label>
              <input 
                type="text" 
                className="form-input" 
                value={nickname}
                disabled={loading}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Community nickname (e.g. user123)"
                required 
              />
            </div>
          )}

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Password
            </label>
            <input 
              type="password" 
              className="form-input" 
              value={password}
              disabled={loading}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={activeTab === 'signup' ? "Min 6 characters" : "Enter your password"}
              required 
            />
          </div>

          {activeTab === 'signup' && (
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Confirm Password
              </label>
              <input 
                type="password" 
                className="form-input" 
                value={confirmPassword}
                disabled={loading}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required 
              />
            </div>
          )}

          {error && (
            <div className="auth-error">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button 
              type="button" 
              className="btn-secondary" 
              style={{ flex: 1, padding: '10px' }}
              disabled={loading}
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ flex: 1, padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              disabled={loading}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                activeTab === 'login' ? 'Log In' : 'Sign Up'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
