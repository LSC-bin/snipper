import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import PostCard from './PostCard';

export default function ExploreView({
  snippets,
  currentUser,
  savedSnippets,
  onToggleSave,
  onVote,
  onOpenModal,
  onTagClick,
  onUserClick,
  isDark
}) {
  const [creators, setCreators] = useState([]);
  const [loadingCreators, setLoadingCreators] = useState(true);

  // Firestore에서 유저 리더보드 데이터 실시간 구독
  useEffect(() => {
    const q = collection(db, 'users');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ name: doc.id, ...doc.data() });
      });

      // 기본 더미 데이터와 결합하여 랭킹의 썰렁함 방지
      const defaultCreators = [
        { name: 'sys_admin', karma: 1200, bio: 'System architect & open source lover.', techStacks: ['Rust', 'Docker', 'Kubernetes'], followers: [], following: [] },
        { name: 'py_crawler', karma: 840, bio: 'Web scraper and automation expert.', techStacks: ['Python', 'Selenium', 'BeautifulSoup'], followers: [], following: [] },
        { name: 'db_master', karma: 650, bio: 'SQL optimization and PostgreSQL fanatic.', techStacks: ['PostgreSQL', 'Go', 'Redis'], followers: [], following: [] },
        { name: 'rustacean', karma: 420, bio: 'Concurrently building fast apps.', techStacks: ['Rust', 'Wasm', 'WebGPU'], followers: [], following: [] }
      ];

      // db 유저 데이터와 default 유저 데이터 병합 (name 기준)
      const mergedMap = new Map();
      defaultCreators.forEach(c => mergedMap.set(c.name, c));
      list.forEach(u => {
        const existing = mergedMap.get(u.name) || {};
        // karma 점수는 Firestore에 저장된 것이 없으면 스니펫 개수로 대강 보정
        const userSnippets = snippets.filter(s => s.creator === u.name);
        const calculatedKarma = 154 + userSnippets.length * 10 + userSnippets.reduce((acc, s) => acc + ((s.upvotes || 0) - 1) * 5, 0);

        mergedMap.set(u.name, {
          ...existing,
          ...u,
          karma: u.karma || calculatedKarma
        });
      });

      const sortedCreators = Array.from(mergedMap.values()).sort((a, b) => (b.karma || 0) - (a.karma || 0));
      setCreators(sortedCreators);
      setLoadingCreators(false);
    }, (err) => {
      console.warn("Firestore leaderboard offline fallback active:", err);
      // 오프라인 폴백
      setCreators([
        { name: 'sys_admin', karma: 1200, bio: 'System architect & open source lover.', techStacks: ['Rust', 'Docker', 'Kubernetes'], followers: [] },
        { name: 'py_crawler', karma: 840, bio: 'Web scraper and automation expert.', techStacks: ['Python', 'Selenium', 'BeautifulSoup'], followers: [] },
        { name: 'db_master', karma: 650, bio: 'SQL optimization and PostgreSQL fanatic.', techStacks: ['PostgreSQL', 'Go', 'Redis'], followers: [] },
        { name: 'rustacean', karma: 420, bio: 'Concurrently building fast apps.', techStacks: ['Rust', 'Wasm', 'WebGPU'], followers: [] }
      ]);
      setLoadingCreators(false);
    });

    return () => unsubscribe();
  }, [snippets]);

  // 오늘의 추천 스니펫 계산: (Upvotes * 1.5) + (Comments * 2) 가 높은 순
  const getFeaturedSnippets = () => {
    return [...snippets]
      .map(s => ({
        ...s,
        score: (s.upvotes || 0) * 1.5 + (s.comments?.length || 0) * 2
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
  };

  const featured = getFeaturedSnippets();

  // 트렌딩 태그 집계
  const getTrendingTags = () => {
    const tagCounts = {};
    snippets.forEach(s => {
      if (s.tags && Array.isArray(s.tags)) {
        s.tags.forEach(tag => {
          const cleanTag = tag.trim().replace(/^#/, '');
          if (cleanTag) {
            tagCounts[cleanTag] = (tagCounts[cleanTag] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  };

  const trendingTags = getTrendingTags();

  return (
    <div className="explore-container">
      {/* 1. Featured Section */}
      <section className="explore-section">
        <h2 className="explore-section-title">🔥 Featured Code Snippets</h2>
        <p className="explore-section-subtitle">The most interactive and highly rated code shares today.</p>
        
        {featured.length === 0 ? (
          <div className="empty-state">
            <h3>No featured posts yet</h3>
            <p>Share some snippets to highlight them here!</p>
          </div>
        ) : (
          <div className="featured-grid">
            {featured.map(snippet => (
              <PostCard 
                key={snippet.id}
                snippet={{
                  ...snippet,
                  voted: snippet.voters?.[currentUser] || null
                }}
                onVote={onVote}
                onOpenModal={onOpenModal}
                showToast={() => {}}
                isDark={isDark}
                savedSnippets={savedSnippets}
                onToggleSave={onToggleSave}
                onUserClick={onUserClick}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Leaderboard & Tags Split Row */}
      <div className="explore-split-row">
        {/* Left: Leaderboard */}
        <div className="explore-card leaderboard-card">
          <div className="card-header">
            <h3 className="card-title">🏆 Creator Leaderboard</h3>
            <span className="card-subtitle">Top contributors ranked by total karma score.</span>
          </div>
          
          <div className="card-body">
            {loadingCreators ? (
              <div className="loading-spinner">Loading rankings...</div>
            ) : (
              <div className="leaderboard-list">
                {creators.map((creator, index) => {
                  let medal = '';
                  if (index === 0) medal = '🥇';
                  else if (index === 1) medal = '🥈';
                  else if (index === 2) medal = '🥉';
                  
                  return (
                    <div key={creator.name} className="leaderboard-item">
                      <div className="leaderboard-rank-col">
                        {medal ? <span className="rank-medal">{medal}</span> : <span className="rank-number">{index + 1}</span>}
                      </div>
                      
                      <div className="leaderboard-avatar-col">
                        <div 
                          className="user-avatar-initial"
                          style={{
                            backgroundColor: index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#b45309' : 'var(--accent-primary)',
                            color: '#ffffff',
                            width: '32px',
                            height: '32px',
                            fontSize: '12px'
                          }}
                        >
                          {creator.name.charAt(0).toUpperCase()}
                        </div>
                      </div>

                      <div className="leaderboard-info-col">
                        <span 
                          className="leaderboard-username" 
                          onClick={() => onUserClick(creator.name)}
                        >
                          u/{creator.name}
                        </span>
                        <p className="leaderboard-bio">{creator.bio || 'Developer on r/Snipper'}</p>
                      </div>

                      <div className="leaderboard-score-col">
                        <span className="leaderboard-karma">{creator.karma} Karma</span>
                        <span className="leaderboard-stats">
                          {(creator.followers || []).length} Followers
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Trending Tags */}
        <div className="explore-card tags-card">
          <div className="card-header">
            <h3 className="card-title">⚡ Trending Technologies</h3>
            <span className="card-subtitle">Frequently discussed languages and topics.</span>
          </div>

          <div className="card-body">
            {trendingTags.length === 0 ? (
              <div className="empty-state">
                <p>No active tags found. Post code with tags to list them!</p>
              </div>
            ) : (
              <div className="trending-tags-cloud">
                {trendingTags.map(tag => (
                  <button 
                    key={tag.name} 
                    className="trending-tag-badge"
                    onClick={() => onTagClick(tag.name)}
                  >
                    <span className="tag-symbol">#</span>
                    <span className="tag-name">{tag.name}</span>
                    <span className="tag-count">{tag.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
