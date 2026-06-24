import React, { useState, useEffect, useRef } from 'react';
import { starterSnippets } from './data/snippets';
import PostCard from './components/PostCard';
import SnippetModal from './components/SnippetModal';
import SubmitModal from './components/SubmitModal';
import CssGenerator from './components/CssGenerator';
import AuthModal from './components/AuthModal';
import ProfileView from './components/ProfileView';
import ExploreView from './components/ExploreView';
import NotificationView from './components/NotificationView';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';

import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy, 
  where,
  writeBatch,
  Timestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';


export default function App() {
  // --- STATE ---
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [currentView, setCurrentView] = useState('homeView'); // 'homeView' | 'generatorView' | 'profileView'
  const [currentCategory, setCurrentCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSort, setCurrentSort] = useState('hot'); // 'hot' | 'new'

  const [selectedProfileUser, setSelectedProfileUser] = useState(null);

  // --- AUTH STATE ---
  const [currentUser, setCurrentUser] = useState('guest_coder');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // 우측 상단 유저 아바타 드롭다운 상태 및 Ref
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // 드롭다운 외부 영역 클릭 감지
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    if (isUserDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isUserDropdownOpen]);

  // 로컬 라이브러리 보관함 상태 (SNS 보관 기능)
  const [savedSnippets, setSavedSnippets] = useState(() => {
    try {
      const saved = localStorage.getItem('savedSnippets');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    localStorage.setItem('savedSnippets', JSON.stringify([...savedSnippets]));
  }, [savedSnippets]);

  // 최근 본 게시물 기록 상태
  const [viewHistory, setViewHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('viewHistory');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 숨김 처리된 게시물 상태
  const [hiddenSnippets, setHiddenSnippets] = useState(() => {
    try {
      const saved = localStorage.getItem('hiddenSnippets');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    localStorage.setItem('hiddenSnippets', JSON.stringify([...hiddenSnippets]));
  }, [hiddenSnippets]);

  // Firestore 실시간 스니펫 데이터
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);

  // 모달 제어 상태
  const [activeSnippet, setActiveSnippet] = useState(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [prefilledSubmitData, setPrefilledSubmitData] = useState(null);

  // 스니펫 상세 조회 핸들러 (History 기록 포함)
  const handleOpenSnippet = (snippet) => {
    setViewHistory((prev) => {
      const next = [snippet.id, ...prev.filter(id => id !== snippet.id)];
      const limited = next.slice(0, 30);
      localStorage.setItem('viewHistory', JSON.stringify(limited));
      return limited;
    });
    setActiveSnippet(snippet);
  };

  // 스니펫 숨김/숨김해제 토글 핸들러
  const handleToggleHide = (id) => {
    if (!checkAuth('게시물 숨기기')) return;
    setHiddenSnippets((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast('Post unhidden.');
      } else {
        next.add(id);
        showToast('Post hidden from your feed.');
      }
      return next;
    });
  };

  // Toast 알림 상태
  const [toasts, setToasts] = useState([]);

  // 팔로우 상태
  const [followingCreators, setFollowingCreators] = useState(new Set());

  // Firestore 실시간 팔로잉 목록 리스너 연결
  useEffect(() => {
    if (!currentUser) {
      setFollowingCreators(new Set());
      return;
    }
    const docRef = doc(db, 'users', currentUser);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFollowingCreators(new Set(data.following || []));
      } else {
        setFollowingCreators(new Set());
      }
    }, (err) => {
      console.warn("Firestore user subscription offline fallback active:", err);
    });
    return () => unsubscribe();
  }, [currentUser]);

  // 실시간 알림 상태
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // 활성 채팅방 ID 상태
  const [activeChatId, setActiveChatId] = useState(null);

  // 1:1 대화 시작 핸들러
  const handleStartChat = async (targetUser) => {
    if (!checkAuth('메시지 전송')) return;
    if (currentUser === targetUser) return;

    const sorted = [currentUser, targetUser].sort();
    const chatId = `${sorted[0]}_${sorted[1]}`;

    try {
      const chatDocRef = doc(db, 'chats', chatId);
      await setDoc(chatDocRef, {
        participants: [currentUser, targetUser],
        lastMessageAt: Timestamp.now()
      }, { merge: true });

      setActiveChatId(chatId);
      handleNavigation('chatView');
    } catch (err) {
      console.error("Error starting chat:", err);
      showToast("Failed to initialize conversation.");
    }
  };

  // Firestore 실시간 알림 목록 리스너 연결
  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const q = query(
      collection(db, 'notifications'),
      where('recipient', '==', currentUser),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      let unread = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({ id: doc.id, ...data });
        if (!data.read) unread++;
      });
      setNotifications(list);
      setUnreadCount(unread);
    }, (err) => {
      console.warn("Firestore notifications subscription offline fallback active:", err);
    });
    return () => unsubscribe();
  }, [currentUser]);



  // Firebase Auth 리스너 연결
  useEffect(() => {
    const isFirebaseActive = 
      import.meta.env.VITE_FIREBASE_API_KEY && 
      import.meta.env.VITE_FIREBASE_API_KEY !== 'YOUR_API_KEY';

    if (!isFirebaseActive) {
      setCurrentUser('guest_coder');
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user.displayName || user.email.split('@')[0]);
      } else {
        setCurrentUser((prev) => prev === null ? null : 'guest_coder');
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore 스니펫 실시간 리스너 연결
  useEffect(() => {
    const q = query(collection(db, 'snippets'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });

      // 데이터가 없는 초기 구동인 경우 starterSnippets를 Firestore에 업로드
      if (list.length === 0 && starterSnippets.length > 0) {
        initializeFirestoreWithStarters();
      } else {
        setSnippets(list);
        setLoading(false);
      }
    }, (error) => {
      console.warn("Firestore offline fallback activated:", error);
      // Firebase 연결 에러 시 로컬 폴백 지원
      setSnippets(starterSnippets.map(s => ({ ...s, createdAt: new Date() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const initializeFirestoreWithStarters = async () => {
    try {
      const batch = writeBatch(db);
      starterSnippets.forEach((snippet) => {
        const docRef = doc(db, 'snippets', snippet.id);
        batch.set(docRef, {
          ...snippet,
          createdAt: Timestamp.now(),
          voters: {}
        });
      });
      await batch.commit();
      console.log("Firestore initialized with starters.");
    } catch (err) {
      console.error("Error seeding starters:", err);
    }
  };

  const handleLoginSuccess = (displayName) => {
    showToast(`Welcome, u/${displayName}!`);
  };

  const handleLogout = () => {
    signOut(auth).then(() => {
      setCurrentUser(null);
      showToast('Logged out successfully.');
    }).catch((err) => {
      console.error(err);
      showToast('Failed to log out.');
    });
  };

  const checkAuth = (actionName = 'this action') => {
    // ⚠️ 기능 점검 모드: 로그인 없이도 u/guest_coder 계정으로 자동 세션을 지정하여 통과합니다.
    if (!currentUser) {
      setCurrentUser('guest_coder');
      showToast('Automatically logged in as guest_coder for inspection mode.');
    }
    return true;
  };

  const handleQuickPostClick = () => {
    if (!checkAuth('글 쓰기')) return;
    setIsSubmitOpen(true);
  };


  // --- THEME SYNC ---
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    showToast(`Switched to ${nextTheme === 'dark' ? 'dark' : 'light'} mode.`);
  };

  // --- TOAST FUNCTION ---
  const showToast = (message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // --- KARMA 점수 계산 ---
  const calculateKarma = () => {
    let karma = 154;
    snippets.forEach((s) => {
      if (s.creator === currentUser) {
        karma += 10 + ((s.upvotes || 0) - 1) * 5;
      }
    });
    return karma;
  };

  // --- VOTE ACTION HANDLER (Firestore) ---
  const handleVote = async (id, type) => {
    if (!checkAuth('추천/비추천')) return;

    const docRef = doc(db, 'snippets', id);
    const snippet = snippets.find((s) => s.id === id);
    if (!snippet) return;

    const voters = snippet.voters || {};
    const originalVote = voters[currentUser];
    let nextVote = originalVote;
    let upvotesDiff = 0;

    if (originalVote === type) {
      nextVote = null;
      upvotesDiff = type === 'up' ? -1 : 1;
    } else {
      if (originalVote) {
        upvotesDiff = originalVote === 'up' ? -2 : 2;
      } else {
        upvotesDiff = type === 'up' ? 1 : -1;
      }
      nextVote = type;
    }

    const updatedVoters = { ...voters };
    if (nextVote) {
      updatedVoters[currentUser] = nextVote;
    } else {
      delete updatedVoters[currentUser];
    }

    try {
      await updateDoc(docRef, {
        voters: updatedVoters,
        upvotes: (snippet.upvotes || 0) + upvotesDiff
      });

      // 알림 생성: 내 글이 아니면서 'up' 추천을 누를 때
      const nextUpvotes = (snippet.upvotes || 0) + upvotesDiff;
      if (snippet.creator && snippet.creator !== currentUser && type === 'up') {
        const milestones = [5, 10, 20, 50, 100];
        if (milestones.includes(nextUpvotes)) {
          const notiRef = doc(collection(db, 'notifications'));
          await setDoc(notiRef, {
            recipient: snippet.creator,
            sender: currentUser,
            type: 'upvote_milestone',
            targetId: id,
            targetTitle: snippet.title,
            read: false,
            createdAt: Timestamp.now()
          });
        }
      }
    } catch (err) {
      console.error("Error voting:", err);
      showToast("Failed to process vote.");
    }

    // 모달창이 열려있으면 activeSnippet 정보도 최신화
    if (activeSnippet && activeSnippet.id === id) {
      setActiveSnippet((prev) => {
        if (prev) {
          return {
            ...prev,
            voters: updatedVoters,
            upvotes: (prev.upvotes || 0) + upvotesDiff,
            voted: nextVote
          };
        }
        return prev;
      });
    }
  };

  // --- COMMENT ADD ACTION HANDLER (Firestore) ---
  const handleAddComment = async (id, newComment) => {
    const docRef = doc(db, 'snippets', id);
    const snippet = snippets.find((s) => s.id === id);
    if (!snippet) return;

    const updatedComments = [...(snippet.comments || []), newComment];

    try {
      await updateDoc(docRef, {
        comments: updatedComments
      });

      // 알림 생성: 타인의 글에 댓글을 달았을 경우에만 알림 쏘기
      if (snippet.creator && snippet.creator !== currentUser) {
        const notiRef = doc(collection(db, 'notifications'));
        await setDoc(notiRef, {
          recipient: snippet.creator,
          sender: currentUser,
          type: 'comment',
          targetId: id,
          targetTitle: snippet.title,
          read: false,
          createdAt: Timestamp.now()
        });
      }

      // 모달 데이터 갱신
      setActiveSnippet((prev) => {
        if (prev && prev.id === id) {
          return {
            ...prev,
            comments: updatedComments
          };
        }
        return prev;
      });
    } catch (err) {
      console.error("Error adding comment:", err);
      showToast("Failed to add comment.");
    }
  };

  // --- SUBMIT SNIPPET ACTION HANDLER (Firestore) ---
  const handleSubmitSnippet = async (newSnippet) => {
    try {
      const docRef = doc(collection(db, 'snippets'));
      const snippetWithId = {
        ...newSnippet,
        id: docRef.id,
        createdAt: Timestamp.now(),
        voters: { [currentUser]: 'up' }
      };

      await setDoc(docRef, snippetWithId);
      
      showToast('Post submitted successfully!');
      setCurrentCategory('All');
      setSearchQuery('');
      setCurrentView('homeView');
    } catch (err) {
      console.error("Error submitting snippet:", err);
      showToast("Failed to submit post.");
    }
  };

  // --- FOLLOW CREATOR TOGGLE ---
  const handleFollowToggle = async (creator) => {
    if (!checkAuth('팔로우')) return;
    if (currentUser === creator) return;

    const isFollowing = followingCreators.has(creator);
    const myDocRef = doc(db, 'users', currentUser);
    const targetDocRef = doc(db, 'users', creator);

    try {
      const batch = writeBatch(db);

      if (isFollowing) {
        batch.update(myDocRef, {
          following: arrayRemove(creator)
        });
        batch.update(targetDocRef, {
          followers: arrayRemove(currentUser)
        });
        showToast(`Unfollowed u/${creator}.`);
      } else {
        batch.set(myDocRef, {
          following: arrayUnion(creator)
        }, { merge: true });
        batch.set(targetDocRef, {
          followers: arrayUnion(currentUser)
        }, { merge: true });

        // 팔로우 알림 생성
        const notiRef = doc(collection(db, 'notifications'));
        batch.set(notiRef, {
          recipient: creator,
          sender: currentUser,
          type: 'follow',
          targetId: currentUser,
          targetTitle: '',
          read: false,
          createdAt: Timestamp.now()
        });
        showToast(`Followed u/${creator}!`);
      }

      await batch.commit();
    } catch (err) {
      console.error("Error toggling follow:", err);
      showToast("Failed to process follow relation.");
    }
  };

  // --- MARK ALL NOTIFICATIONS AS READ ---
  const handleMarkAllNotificationsAsRead = async () => {
    const unreadNotis = notifications.filter(n => !n.read);
    if (unreadNotis.length === 0) return;

    try {
      const batch = writeBatch(db);
      unreadNotis.forEach(n => {
        const ref = doc(db, 'notifications', n.id);
        batch.update(ref, { read: true });
      });
      await batch.commit();
    } catch (err) {
      console.error("Error marking notifications as read:", err);
    }
  };

  // --- NOTIFICATION CLICK ROUTING ---
  const handleNotificationClick = async (noti) => {
    // 읽음 업데이트
    if (!noti.read) {
      try {
        await updateDoc(doc(db, 'notifications', noti.id), { read: true });
      } catch (err) {
        console.error("Error updating notification read state:", err);
      }
    }

    // 대상 라우팅
    if (noti.type === 'comment' || noti.type === 'upvote_milestone') {
      const targetSnippet = snippets.find(s => s.id === noti.targetId);
      if (targetSnippet) {
        handleOpenSnippet({
          ...targetSnippet,
          voted: targetSnippet.voters?.[currentUser] || null
        });
      } else {
        showToast("This snippet has been removed.");
      }
    } else if (noti.type === 'follow') {
      handleNavigation('profileView', noti.sender);
    }
  };

  // --- TOGGLE SAVE SNIPPET ---
  const handleToggleSave = (id) => {
    const nextSaved = new Set(savedSnippets);
    if (nextSaved.has(id)) {
      nextSaved.delete(id);
      showToast('Post removed from your library.');
    } else {
      nextSaved.add(id);
      showToast('Post saved to your library!');
    }
    setSavedSnippets(nextSaved);
  };

  // --- NAVIGATION ACTION ---
  const handleNavigation = (viewId, param = null) => {
    if (viewId === 'submitView') {
      if (!checkAuth('글 쓰기')) return;
      setIsSubmitOpen(true);
      return;
    }
    setCurrentView(viewId);
    if (viewId === 'profileView') {
      setSelectedProfileUser(param);
    } else {
      setSelectedProfileUser(null);
    }
    if (viewId === 'homeView' && param !== null) {
      setCurrentCategory(param);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- FILTER & SORT LOGIC ---
  const getFilteredAndSortedFeed = () => {
    // 1. Filter
    const filtered = snippets.filter((snippet) => {
      // 숨김 처리된 포스트는 피드에서 제외
      if (hiddenSnippets.has(snippet.id)) return false;

      const matchesCategory = currentCategory === 'All' || snippet.category === currentCategory;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        snippet.title.toLowerCase().includes(searchLower) ||
        snippet.description.toLowerCase().includes(searchLower) ||
        snippet.tags.some((tag) => tag.toLowerCase().includes(searchLower));

      return matchesCategory && matchesSearch;
    });

    // 2. Sort
    if (currentSort === 'hot') {
      return filtered.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
    }
    // 최신순 정렬 (Firebase Timestamp 대조)
    return filtered.sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
  };

  const feedList = getFilteredAndSortedFeed().map((s) => ({
    ...s,
    voted: s.voters?.[currentUser] || null
  }));

  // --- RENDER HELPERS ---
  const renderRightSidebar = () => {
    return (
      <div className="feed-info-column">
        <div className="info-widget">
          <div className="widget-header">About r/Snipper</div>
          <div className="widget-body">
            <p className="widget-desc">
              A code-sharing social network contributed purely by developers. Upvote useful snippets!
            </p>

            <div className="widget-stats">
              <div className="w-stat">
                <div className="w-stat-num">54.2k</div>
                <div className="w-stat-label">Members</div>
              </div>
              <div className="w-stat">
                <div className="w-stat-num">{snippets.length}</div>
                <div className="w-stat-label">Posts</div>
              </div>
              <div className="w-stat">
                <div className="w-stat-num">{new Set(snippets.map(s => s.creator)).size}</div>
                <div className="w-stat-label">Contributors</div>
              </div>
            </div>

            <div className="widget-rules">
              <div className="rule-item">1. No generic AI clichés</div>
              <div className="rule-item">2. Only copyable & practical code</div>
              <div className="rule-item">3. Productive feedback in comments</div>
            </div>
          </div>
        </div>

        {/* Top Creators Widget */}
        <div className="info-widget creator-widget">
          <div className="widget-header">🏆 Top Creators</div>
          <div className="widget-body" style={{ padding: '12px 16px' }}>
            <div className="creator-list">
              {[
                { name: 'sys_admin', karma: '1.2k', color: '#3b82f6', char: 'S' },
                { name: 'py_crawler', karma: '840', color: '#10b981', char: 'P' },
                { name: 'db_master', karma: '650', color: '#f59e0b', char: 'D' },
                { name: 'rustacean', karma: '420', color: '#8b5cf6', char: 'R' }
              ].map((creator) => (
                <div key={creator.name} className="creator-item">
                  <div className="creator-left">
                    <div
                      className="user-avatar-initial"
                      style={{
                        backgroundColor: creator.color,
                        color: '#ffffff',
                        width: '24px',
                        height: '24px',
                        fontSize: '10px'
                      }}
                    >
                      {creator.char}
                    </div>
                    <div className="creator-info">
                      <span className="creator-name">u/{creator.name}</span>
                      <span className="creator-karma">Karma {creator.karma}</span>
                    </div>
                  </div>
                  {currentUser !== creator.name && (
                    <button
                      className={`btn-follow ${followingCreators.has(creator.name) ? 'following' : ''}`}
                      onClick={() => handleFollowToggle(creator.name)}
                    >
                      {followingCreators.has(creator.name) ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // --- RENDER ---
  return (
    <div className="app-layout">
      {/* Left Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <a
            href="#"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              setCurrentCategory('All');
              handleNavigation('homeView');
            }}
          >
            <div className="logo-dot"></div>
            <span>r/Snipper</span>
          </a>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Menu</div>
          <ul className="sidebar-nav-list">
            <li>
              <span
                className={`sidebar-nav-item ${currentView === 'exploreView' ? 'active' : ''}`}
                onClick={() => handleNavigation('exploreView')}
              >
                Explore & Ranks
              </span>
            </li>
            <li>
              <span
                className={`sidebar-nav-item ${currentView === 'notificationView' ? 'active' : ''}`}
                onClick={() => handleNavigation('notificationView')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="nav-badge-red">{unreadCount}</span>
                )}
              </span>
            </li>
            <li>
              <span
                className={`sidebar-nav-item ${currentView === 'chatView' ? 'active' : ''}`}
                onClick={() => {
                  setActiveChatId(null);
                  handleNavigation('chatView');
                }}
              >
                Direct Messages
              </span>
            </li>
            <li>
              <span
                className={`sidebar-nav-item ${currentView === 'generatorView' ? 'active' : ''}`}
                onClick={() => handleNavigation('generatorView')}
              >
                CSS Generator
              </span>
            </li>
            <li>
              <span
                className="sidebar-nav-item"
                onClick={() => handleNavigation('submitView')}
              >
                Post New Snippet
              </span>
            </li>
          </ul>

          <div className="nav-section-title">Categories</div>
          <ul className="sidebar-nav-list">
            {['General', 'Code Share', 'Tips & Tutorials', 'Q&A', 'Discussions'].map((cat) => (
              <li key={cat}>
                <span
                  className={`sidebar-nav-item ${
                    currentView === 'homeView' && currentCategory === cat ? 'active' : ''
                  }`}
                  onClick={() => handleNavigation('homeView', cat)}
                >
                  {cat}
                </span>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Profile Card on Sidebar Removed */}
        {!currentUser && (
          <div className="sidebar-login-promo">
            <p>Log in to vote on snippets and share your own code!</p>
            <button className="btn-login-trigger" onClick={() => setIsAuthOpen(true)}>
              Log In / Sign Up
            </button>
          </div>
        )}

        {/* Sidebar Settings Footer */}
        <div className="sidebar-footer">
          <button 
            className="settings-icon-btn" 
            onClick={() => handleNavigation('settingsView')} 
            aria-label="Settings"
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              transition: 'all 0.15s ease'
            }}
            title="Settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="settings-gear-icon">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="content-wrapper">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="search-bar-container top-search">
            <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (currentView !== 'homeView') {
                  setCurrentView('homeView');
                }
              }}
              placeholder="Search posts by keyword or tag..."
            />
          </div>

          <div className="top-bar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 id="pageTitleDisplay" style={{ display: 'none' }}>
              {currentView === 'homeView'
                ? currentCategory === 'All'
                  ? 'All Feed'
                  : `Feed - ${currentCategory}`
                : currentView === 'profileView'
                  ? `User Profile - u/${selectedProfileUser}`
                  : 'CSS Generator'}
            </h2>
            {currentUser && (
              <div ref={dropdownRef} style={{ position: 'relative', display: 'flex' }}>
                <div 
                  className="user-avatar-initial top-bar-avatar" 
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  onDoubleClick={() => {
                    setIsUserDropdownOpen(false);
                    handleNavigation('profileView', currentUser);
                  }}
                  style={{ 
                    backgroundColor: 'var(--accent-primary)', 
                    color: '#ffffff', 
                    width: '32px', 
                    height: '32px', 
                    fontSize: '13px', 
                    cursor: 'pointer',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    transition: 'opacity 0.15s ease'
                  }}
                  title={`Click to manage account, Double click to view profile for u/${currentUser}`}
                >
                  {currentUser.charAt(0).toUpperCase()}
                </div>
                
                {isUserDropdownOpen && (
                  <div className="top-bar-dropdown">
                    <div className="dropdown-user-info">
                      <div 
                        className="dropdown-username"
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          handleNavigation('profileView', currentUser);
                        }}
                      >
                        u/{currentUser}
                      </div>
                      <div className="dropdown-user-karma">Karma {calculateKarma()}</div>
                    </div>
                    <div 
                      className="dropdown-item" 
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        handleNavigation('settingsView');
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                      </svg>
                      Manage Account
                    </div>
                    <div 
                      className="dropdown-item logout" 
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        handleLogout();
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Log Out
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Main Content Sections */}
        <main className={currentView === 'generatorView' ? 'generator-wide-layout' : ''}>
          {currentView === 'homeView' ? (
            <section className="view-section active">
              <div className="feed-layout">
                {/* Left Side: Posts Feed */}
                <div className="feed-posts-column">
                  <div className="quick-post-bar" onClick={handleQuickPostClick}>
                    <div
                      className="user-avatar-initial"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: '#ffffff',
                        width: '32px',
                        height: '32px',
                        fontSize: '13px'
                      }}
                    >
                      {currentUser ? currentUser.charAt(0).toUpperCase() : '?'}
                    </div>
                    <input
                      type="text"
                      className="quick-post-input"
                      placeholder={currentUser ? `u/${currentUser}, what code do you want to share? (Click to post)` : "Log in to share your own code snippets."}
                      readOnly
                    />
                    <button className="quick-post-btn" aria-label="Share Code">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="6 2 18 2 18 6 6 6 6 2"></polygon>
                        <rect x="3" y="6" width="18" height="16" rx="2"></rect>
                        <line x1="10" y1="12" x2="14" y2="12"></line>
                      </svg>
                    </button>
                  </div>

                  <section className="featured-section">
                    <div className="section-header" style={{ marginBottom: '12px', paddingBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <div className="feed-sort-tabs">
                          <button
                            className={`sort-tab-btn ${currentSort === 'hot' ? 'active' : ''}`}
                            onClick={() => setCurrentSort('hot')}
                          >
                            <svg className="tab-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>
                            </svg>
                            Hot
                          </button>
                          <button
                            className={`sort-tab-btn ${currentSort === 'new' ? 'active' : ''}`}
                            onClick={() => setCurrentSort('new')}
                          >
                            <svg className="tab-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10"></circle>
                              <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            New
                          </button>
                        </div>
                        <div className="results-count">
                          {feedList.length} posts total
                        </div>
                      </div>
                    </div>

                    {loading ? (
                      <div className="empty-state" style={{ display: 'block', marginTop: '24px' }}>
                        <h3>Loading data...</h3>
                        <p>Fetching real-time database. Please wait a moment.</p>
                      </div>
                    ) : feedList.length === 0 ? (
                      <div className="empty-state" style={{ display: 'block', marginTop: '24px' }}>
                        <h3>No posts found</h3>
                        <p>Adjust your search query or select another category. You can also be the first to post!</p>
                        <button className="btn-primary" onClick={() => setIsSubmitOpen(true)}>
                          Submit New Snippet
                        </button>
                      </div>
                    ) : (
                      <div className="posts-list-stack">
                        {feedList.map((snippet) => (
                          <PostCard
                            key={snippet.id}
                            snippet={{
                              ...snippet,
                              voted: snippet.voters?.[currentUser] || null
                            }}
                            onVote={handleVote}
                            onOpenModal={handleOpenSnippet}
                            showToast={showToast}
                            isDark={theme === 'dark'}
                            savedSnippets={savedSnippets}
                            onToggleSave={handleToggleSave}
                            onUserClick={(username) => handleNavigation('profileView', username)}
                            hiddenSnippets={hiddenSnippets}
                            onToggleHide={handleToggleHide}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Side: Community Info Widget */}
                {renderRightSidebar()}
              </div>
            </section>
          ) : currentView === 'profileView' ? (
            <section className="view-section active">
              <div className="feed-layout">
                {/* Left Side: Profile View */}
                <div className="feed-posts-column">
                  <ProfileView 
                    targetUser={selectedProfileUser}
                    currentUser={currentUser}
                    snippets={snippets}
                    savedSnippets={savedSnippets}
                    onToggleSave={handleToggleSave}
                    onVote={handleVote}
                    onOpenModal={handleOpenSnippet}
                    onBack={() => handleNavigation('homeView')}
                    showToast={showToast}
                    isDark={theme === 'dark'}
                    followingCreators={followingCreators}
                    onFollowToggle={handleFollowToggle}
                    onStartChat={handleStartChat}
                    viewHistory={viewHistory}
                    hiddenSnippets={hiddenSnippets}
                    onToggleHide={handleToggleHide}
                  />
                </div>
                {/* Right Side: Community Info Widget */}
                {renderRightSidebar()}
              </div>
            </section>
          ) : currentView === 'exploreView' ? (
            <section className="view-section active">
              <ExploreView
                snippets={snippets}
                currentUser={currentUser}
                savedSnippets={savedSnippets}
                onToggleSave={handleToggleSave}
                onVote={handleVote}
                onOpenModal={handleOpenSnippet}
                onTagClick={(tag) => {
                  setSearchQuery(tag);
                  handleNavigation('homeView');
                }}
                onUserClick={(username) => handleNavigation('profileView', username)}
                isDark={theme === 'dark'}
              />
            </section>
          ) : currentView === 'notificationView' ? (
            <section className="view-section active">
              <NotificationView
                notifications={notifications}
                onNotificationClick={handleNotificationClick}
                onMarkAllAsRead={handleMarkAllNotificationsAsRead}
                currentUser={currentUser}
                isDark={theme === 'dark'}
              />
            </section>
          ) : currentView === 'chatView' ? (
            <section className="view-section active" style={{ height: 'calc(100vh - 120px)' }}>
              <ChatView
                currentUser={currentUser}
                initialActiveChatId={activeChatId}
                showToast={showToast}
                isDark={theme === 'dark'}
              />
            </section>
          ) : currentView === 'settingsView' ? (
            <section className="view-section active">
              <SettingsView
                currentUser={currentUser}
                theme={theme}
                toggleTheme={toggleTheme}
                onNeedAuth={() => setIsAuthOpen(true)}
                showToast={showToast}
              />
            </section>
          ) : (
            <section className="view-section active">
              <CssGenerator 
                showToast={showToast} 
                isDark={theme === 'dark'} 
                onShare={(data) => {
                  setPrefilledSubmitData(data);
                  setIsSubmitOpen(true);
                }}
              />
            </section>
          )}
        </main>

        {/* Footer */}
        <footer>
          <p>
            r/Snipper &copy; 2026. A social space for developers to share and discuss snippets. All copyable code is free to use even in commercial services.
          </p>
        </footer>
      </div>

      {/* Snippet Details Modal */}
      <SnippetModal
        snippet={activeSnippet}
        isOpen={activeSnippet !== null}
        onClose={() => setActiveSnippet(null)}
        onAddComment={handleAddComment}
        showToast={showToast}
        isDark={theme === 'dark'}
        currentUser={currentUser}
        onNeedAuth={() => setIsAuthOpen(true)}
        onUserClick={(username) => handleNavigation('profileView', username)}
      />

      {/* Submit Snippet Modal */}
      <SubmitModal
        isOpen={isSubmitOpen}
        onClose={() => {
          setIsSubmitOpen(false);
          setPrefilledSubmitData(null);
        }}
        onSubmit={handleSubmitSnippet}
        isDark={theme === 'dark'}
        currentUser={currentUser}
        initialData={prefilledSubmitData}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        showToast={showToast}
      />

      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <svg className="toast-success-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
