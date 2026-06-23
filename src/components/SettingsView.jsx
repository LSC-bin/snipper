import React, { useState, useEffect } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function SettingsView({
  currentUser,
  theme,
  toggleTheme,
  onNeedAuth,
  showToast
}) {
  const [bio, setBio] = useState('');
  const [techStacks, setTechStacks] = useState([]);
  const [editBio, setEditBio] = useState('');
  const [editTechs, setEditTechs] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);

  // 알림 환경 설정 (LocalStorage 영속 저장)
  const [emailNoti, setEmailNoti] = useState(() => {
    return localStorage.getItem('settings_email_noti') !== 'false';
  });
  const [pushNoti, setPushNoti] = useState(() => {
    return localStorage.getItem('settings_push_noti') !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('settings_email_noti', emailNoti);
  }, [emailNoti]);

  useEffect(() => {
    localStorage.setItem('settings_push_noti', pushNoti);
  }, [pushNoti]);

  const isGuest = currentUser === 'guest_coder';

  // Firestore에서 내 프로필 로드
  useEffect(() => {
    if (!currentUser) return;
    const docRef = doc(db, 'users', currentUser);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setBio(data.bio || '');
        setTechStacks(data.techStacks || []);
        setEditBio(data.bio || '');
        setEditTechs((data.techStacks || []).join(', '));
      }
      setLoadingProfile(false);
    }, (err) => {
      console.warn("Firestore settings profile subscription error:", err);
      setLoadingProfile(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 프로필 정보 업데이트 저장
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isGuest) {
      showToast("Cannot modify profile for temporary guest account.");
      return;
    }

    const finalBio = editBio.trim();
    const finalTechs = editTechs
      ? editTechs.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    try {
      const docRef = doc(db, 'users', currentUser);
      await setDoc(docRef, {
        bio: finalBio,
        techStacks: finalTechs
      }, { merge: true });

      showToast("Profile settings saved successfully!");
    } catch (err) {
      console.error("Error saving settings profile:", err);
      showToast("Failed to save profile settings.");
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2 className="settings-title">⚙️ Settings & Privacy</h2>
        <p className="settings-subtitle">Manage your personal settings, app preferences, and account privacy.</p>
      </div>

      {/* Guest Warning Banner */}
      {isGuest && (
        <div className="alert alert-warning">
          <div className="alert-icon">⚠️</div>
          <div className="alert-content">
            <strong>Guest Account Active</strong>
            <p>You are browsing u/guest_coder. Sign up or log in to permanently save your bio, technical tags, followers, and code library.</p>
            <button className="btn-primary alert-action-btn" onClick={onNeedAuth}>
              Log In / Sign Up
            </button>
          </div>
        </div>
      )}

      <div className="settings-sections-stack">
        {/* Section 1: Profile Customization */}
        <div className="settings-card">
          <div className="card-header">
            <h3>👤 Developer Profile</h3>
            <span>Edit details displayed on your developer profile card.</span>
          </div>
          
          <div className="card-body">
            {loadingProfile ? (
              <div className="loading-spinner">Loading profile configuration...</div>
            ) : (
              <form onSubmit={handleSaveProfile} className="settings-form">
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-input"
                    value={`u/${currentUser}`}
                    disabled
                    style={{ backgroundColor: 'var(--bg-secondary)', cursor: 'not-allowed' }}
                  />
                  <span className="form-help-text">Username cannot be changed after registration.</span>
                </div>

                <div className="form-group">
                  <label htmlFor="settingsBio" className="form-label">Biography</label>
                  <textarea
                    id="settingsBio"
                    className="form-textarea"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Tell the developer community about yourself..."
                    disabled={isGuest}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="settingsTechs" className="form-label">Tech Stack (comma separated)</label>
                  <input
                    id="settingsTechs"
                    type="text"
                    className="form-input"
                    value={editTechs}
                    onChange={(e) => setEditTechs(e.target.value)}
                    placeholder="e.g. React, Go, WebGL"
                    disabled={isGuest}
                  />
                  <span className="form-help-text">Add technologies you work with, separated by commas.</span>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isGuest}
                  style={{ alignSelf: 'flex-start', marginTop: '8px' }}
                >
                  Save Profile Settings
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Section 2: App Preferences */}
        <div className="settings-card">
          <div className="card-header">
            <h3>🎨 App Preferences</h3>
            <span>Customize your reading and user interface preferences.</span>
          </div>

          <div className="card-body">
            <div className="preferences-list">
              {/* Theme Toggle row */}
              <div className="pref-item-row">
                <div className="pref-meta">
                  <span className="pref-title">Dark Theme</span>
                  <span className="pref-desc">Toggle darker background theme for low light environments.</span>
                </div>
                <div className="pref-action">
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={theme === 'dark'}
                      onChange={toggleTheme}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>

              {/* Email Notifications row */}
              <div className="pref-item-row">
                <div className="pref-meta">
                  <span className="pref-title">Email Notifications</span>
                  <span className="pref-desc">Receive digest notifications and newsletters via email.</span>
                </div>
                <div className="pref-action">
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={emailNoti}
                      onChange={(e) => setEmailNoti(e.target.checked)}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>

              {/* Push Notifications row */}
              <div className="pref-item-row">
                <div className="pref-meta">
                  <span className="pref-title">Browser Push Notifications</span>
                  <span className="pref-desc">Receive real-time desktop popups when followed or commented.</span>
                </div>
                <div className="pref-action">
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={pushNoti}
                      onChange={(e) => setPushNoti(e.target.checked)}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
