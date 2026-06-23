import React, { useState, useEffect } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import PostCard from './PostCard';

export default function ProfileView({ 
  targetUser, 
  currentUser, 
  snippets, 
  savedSnippets, 
  onToggleSave,
  onVote, 
  onOpenModal, 
  onBack, 
  showToast, 
  isDark,
  followingCreators,
  onFollowToggle,
  onStartChat,
  viewHistory,
  hiddenSnippets,
  onToggleHide
}) {
  const [bio, setBio] = useState('');
  const [techStacks, setTechStacks] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [editTechs, setEditTechs] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'submissions' | 'comments' | 'saved' | 'history' | 'hidden' | 'upvoted' | 'downvoted'
  const [profileLoading, setProfileLoading] = useState(true);

  const isMe = currentUser === targetUser;

  // Firestore에서 프로필 정보(bio, techStacks, followers, following) 로드
  useEffect(() => {
    if (!targetUser) return;
    setProfileLoading(true);
    const docRef = doc(db, 'users', targetUser);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setBio(data.bio || 'No bio written yet.');
        setTechStacks(data.techStacks || []);
        setFollowers(data.followers || []);
        setFollowing(data.following || []);
      } else {
        setBio('No bio written yet.');
        setTechStacks([]);
        setFollowers([]);
        setFollowing([]);
      }
      setProfileLoading(false);
    }, (err) => {
      console.error("Error subscribing to user profile:", err);
      setProfileLoading(false);
    });

    setActiveTab('overview');
    setEditMode(false);
    return () => unsubscribe();
  }, [targetUser]);

  // 에디트 모드 활성화 시 필드 값 바인딩
  const handleStartEdit = () => {
    setEditBio(bio === 'No bio written yet.' ? '' : bio);
    setEditTechs(techStacks.join(', '));
    setEditMode(true);
  };

  // 프로필 정보 업데이트 저장
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const finalBio = editBio.trim();
    const finalTechs = editTechs
      ? editTechs.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    try {
      const docRef = doc(db, 'users', targetUser);
      await setDoc(docRef, {
        bio: finalBio,
        techStacks: finalTechs
      }, { merge: true });

      setBio(finalBio || 'No bio written yet.');
      setTechStacks(finalTechs);
      setEditMode(false);
      showToast('Profile updated successfully!');
    } catch (err) {
      console.error("Error saving profile:", err);
      showToast('Failed to save profile.');
    }
  };

  // --- 타임스탬프 파싱 및 비교 헬퍼 ---
  const getSnippetTime = (s) => {
    if (!s.createdAt) return 0;
    if (typeof s.createdAt.toDate === 'function') {
      return s.createdAt.toDate().getTime();
    }
    if (s.createdAt instanceof Date) {
      return s.createdAt.getTime();
    }
    if (s.createdAt.seconds) {
      return s.createdAt.seconds * 1000;
    }
    return new Date(s.createdAt).getTime() || 0;
  };

  const getCommentTime = (c, snippet) => {
    if (c.createdAt) return c.createdAt;
    const snippetTime = getSnippetTime(snippet);
    if (!c.timestamp || c.timestamp === 'Just now') {
      return Date.now();
    }
    const match = c.timestamp.match(/^(\d+)([mhdw])\s+ago$/);
    if (match) {
      const val = parseInt(match[1], 10);
      const unit = match[2];
      let ms = 0;
      if (unit === 'm') ms = val * 60 * 1000;
      else if (unit === 'h') ms = val * 60 * 60 * 1000;
      else if (unit === 'd') ms = val * 24 * 60 * 60 * 1000;
      else if (unit === 'w') ms = val * 7 * 24 * 60 * 60 * 1000;
      return Date.now() - ms;
    }
    return snippetTime;
  };

  // --- 각 탭별 데이터 쿼리/정렬 헬퍼 ---
  const getSubmissions = () => {
    return snippets
      .filter(s => s.creator === targetUser)
      .sort((a, b) => getSnippetTime(b) - getSnippetTime(a));
  };

  const getComments = () => {
    const list = [];
    snippets.forEach(s => {
      if (s.comments && Array.isArray(s.comments)) {
        s.comments.forEach(c => {
          const cleanAuthor = c.author ? c.author.replace(/^u\//, '') : '';
          if (cleanAuthor === targetUser) {
            list.push({
              type: 'comment',
              comment: c,
              snippet: s,
              createdAt: getCommentTime(c, s)
            });
          }
        });
      }
    });
    return list.sort((a, b) => b.createdAt - a.createdAt);
  };

  const getOverview = () => {
    const subs = getSubmissions().map(s => ({
      type: 'submission',
      snippet: s,
      createdAt: getSnippetTime(s)
    }));
    const comms = getComments();
    const merged = [...subs, ...comms];
    return merged.sort((a, b) => b.createdAt - a.createdAt);
  };

  const getSaved = () => {
    return snippets
      .filter(s => savedSnippets && savedSnippets.has(s.id))
      .sort((a, b) => getSnippetTime(b) - getSnippetTime(a));
  };

  const getHistory = () => {
    if (!viewHistory || !Array.isArray(viewHistory)) return [];
    const snippetMap = new Map(snippets.map(s => [s.id, s]));
    return viewHistory
      .map(id => snippetMap.get(id))
      .filter(Boolean);
  };

  const getHidden = () => {
    return snippets
      .filter(s => hiddenSnippets && hiddenSnippets.has(s.id))
      .sort((a, b) => getSnippetTime(b) - getSnippetTime(a));
  };

  const getUpvoted = () => {
    return snippets
      .filter(s => s.voters && s.voters[targetUser] === 'up')
      .sort((a, b) => getSnippetTime(b) - getSnippetTime(a));
  };

  const getDownvoted = () => {
    return snippets
      .filter(s => s.voters && s.voters[targetUser] === 'down')
      .sort((a, b) => getSnippetTime(b) - getSnippetTime(a));
  };

  const getActiveData = () => {
    switch (activeTab) {
      case 'overview':
        return getOverview();
      case 'submissions':
        return getSubmissions();
      case 'comments':
        return getComments();
      case 'saved':
        return isMe ? getSaved() : [];
      case 'history':
        return isMe ? getHistory() : [];
      case 'hidden':
        return isMe ? getHidden() : [];
      case 'upvoted':
        return isMe ? getUpvoted() : [];
      case 'downvoted':
        return isMe ? getDownvoted() : [];
      default:
        return getOverview();
    }
  };

  const list = getActiveData();

  // 아바타 색상 제너레이터
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151'];
  let hash = 0;
  for (let i = 0; i < targetUser.length; i++) {
    hash = targetUser.charCodeAt(i) + ((hash << 5) - hash);
  }
  const avatarColor = colors[Math.abs(hash) % colors.length];

  return (
    <div className="profile-container">
      {/* Back to Feed Navigation */}
      <div className="profile-back-bar" style={{ marginBottom: '20px' }}>
        <button onClick={onBack} className="btn-back-to-feed">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to Feed
        </button>
      </div>

      {/* Main Profile Card Header */}
      <div className="profile-header-card">
        <div className="profile-avatar-row">
          <div 
            className="profile-avatar" 
            style={{ 
              backgroundColor: avatarColor, 
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              fontWeight: 800,
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
            }}
          >
            {targetUser.charAt(0).toUpperCase()}
          </div>
          <div className="profile-main-meta">
            <h2 className="profile-username">u/{targetUser}</h2>
            <div className="profile-stats-row">
              <span className="profile-stat-badge">Karma {154 + getSubmissions().length * 10}</span>
              <span className="profile-stat-badge">{getSubmissions().length} Submissions</span>
              <span className="profile-stat-badge">{followers.length} Followers</span>
              <span className="profile-stat-badge">{following.length} Following</span>
            </div>
          </div>
          {isMe ? (
            !editMode && (
              <button className="btn-edit-profile-trigger" onClick={handleStartEdit}>
                Edit Profile
              </button>
            )
          ) : (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              <button 
                className="btn-secondary"
                onClick={() => onStartChat(targetUser)}
                style={{
                  padding: '6px 16px',
                  fontSize: '12px'
                }}
              >
                Message
              </button>
              <button 
                className={`btn-follow ${followingCreators.has(targetUser) ? 'following' : ''}`}
                onClick={() => onFollowToggle(targetUser)}
                style={{
                  padding: '6px 16px',
                  fontSize: '12px'
                }}
              >
                {followingCreators.has(targetUser) ? 'Following' : 'Follow'}
              </button>
            </div>
          )}
        </div>

        {/* Profile Details (Bio & Tech Stacks) */}
        {!editMode ? (
          <div className="profile-details-display">
            <p className="profile-bio-text">{bio}</p>
            {techStacks.length > 0 && (
              <div className="profile-tech-stacks">
                {techStacks.map(tech => (
                  <span key={tech} className="profile-tech-badge">
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form className="profile-edit-form" onSubmit={handleSaveProfile}>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label htmlFor="editBioInput" className="form-label" style={{ fontSize: '12px', fontWeight: 600 }}>Biography</label>
              <textarea 
                id="editBioInput"
                className="form-textarea"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell the community about yourself..."
                style={{ minHeight: '80px', fontSize: '13px' }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="editTechsInput" className="form-label" style={{ fontSize: '12px', fontWeight: 600 }}>Tech Stack (comma separated)</label>
              <input 
                id="editTechsInput"
                type="text" 
                className="form-input"
                value={editTechs}
                onChange={(e) => setEditTechs(e.target.value)}
                placeholder="e.g. React, Go, PyTorch"
                style={{ fontSize: '13px' }}
              />
            </div>
            <div className="form-submit-row" style={{ gap: '8px', justifyContent: 'flex-start' }}>
              <button type="submit" className="btn-primary" style={{ padding: '6px 16px', fontSize: '12px' }}>Save Changes</button>
              <button type="button" className="btn-secondary" onClick={() => setEditMode(false)} style={{ padding: '6px 16px', fontSize: '12px' }}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="profile-tabs-header">
        <button 
          className={`profile-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`profile-tab-btn ${activeTab === 'submissions' ? 'active' : ''}`}
          onClick={() => setActiveTab('submissions')}
        >
          Submissions
        </button>
        <button 
          className={`profile-tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          Comments
        </button>
        {isMe && (
          <>
            <button 
              className={`profile-tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
              onClick={() => setActiveTab('saved')}
            >
              Saved
            </button>
            <button 
              className={`profile-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              History
            </button>
            <button 
              className={`profile-tab-btn ${activeTab === 'hidden' ? 'active' : ''}`}
              onClick={() => setActiveTab('hidden')}
            >
              Hidden
            </button>
            <button 
              className={`profile-tab-btn ${activeTab === 'upvoted' ? 'active' : ''}`}
              onClick={() => setActiveTab('upvoted')}
            >
              Upvoted
            </button>
            <button 
              className={`profile-tab-btn ${activeTab === 'downvoted' ? 'active' : ''}`}
              onClick={() => setActiveTab('downvoted')}
            >
              Downvoted
            </button>
          </>
        )}
      </div>

      {/* Profile Feed Stack */}
      <div className="profile-feed-stack">
        {profileLoading ? (
          <div className="empty-state" style={{ display: 'block', marginTop: '24px' }}>
            <h3>Loading profile...</h3>
          </div>
        ) : list.length === 0 ? (
          <div className="empty-state" style={{ display: 'block', marginTop: '24px' }}>
            <h3>No items found here</h3>
            <p>
              {activeTab === 'overview' 
                ? 'No recent activity on this profile.'
                : activeTab === 'submissions' 
                  ? 'This user has not submitted any code snippets yet.' 
                  : activeTab === 'comments'
                    ? 'This user has not left any comments yet.'
                    : activeTab === 'saved' 
                      ? 'Your saved library is empty. Click Save on any post to keep it here.' 
                      : activeTab === 'history'
                        ? 'Your viewing history is empty. Double-click snippets in the feed to open them.'
                        : activeTab === 'hidden'
                          ? 'No hidden posts. Click Hide on posts to move them here.'
                          : activeTab === 'upvoted'
                            ? 'You have not upvoted any posts yet.'
                            : 'You have not downvoted any posts yet.'}
            </p>
          </div>
        ) : (
          <div className="posts-list-stack">
            {list.map((item, index) => {
              if (item.type === 'comment') {
                const { comment, snippet } = item;
                return (
                  <div 
                    key={`comment-${index}`} 
                    className="profile-comment-tile"
                    onClick={() => onOpenModal(snippet)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="comment-tile-header">
                      <span className="comment-tile-meta">
                        Commented on <span className="comment-tile-post-link">{snippet.title}</span> in <span className="comment-tile-category">{snippet.category}</span> · {comment.timestamp}
                      </span>
                    </div>
                    <p className="comment-tile-text">{comment.text}</p>
                  </div>
                );
              }

              const snippet = item.type === 'submission' ? item.snippet : item;
              return (
                <PostCard
                  key={snippet.id}
                  snippet={{
                    ...snippet,
                    voted: snippet.voters?.[currentUser] || null
                  }}
                  onVote={onVote}
                  onOpenModal={onOpenModal}
                  showToast={showToast}
                  isDark={isDark}
                  savedSnippets={savedSnippets}
                  onToggleSave={onToggleSave}
                  hiddenSnippets={hiddenSnippets}
                  onToggleHide={onToggleHide}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
