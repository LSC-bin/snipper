import React, { useState, useEffect } from 'react';

export default function PostCard({ 
  snippet, 
  onVote, 
  onOpenModal, 
  showToast, 
  isDark, 
  savedSnippets, 
  onToggleSave, 
  onUserClick,
  hiddenSnippets,
  onToggleHide
}) {
  const isSaved = savedSnippets ? savedSnippets.has(snippet.id) : false;
  const isHidden = hiddenSnippets ? hiddenSnippets.has(snippet.id) : false;
  const isUp = snippet.voted === 'up';
  const isDown = snippet.voted === 'down';

  // 아바타 색상 제너레이터
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151'];
  let hash = 0;
  const name = snippet.creator || '';
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const avatarColor = colors[Math.abs(hash) % colors.length];
  const initial = name.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data && e.data.type === 'OPEN_MODAL' && e.data.snippetId === snippet.id) {
        onOpenModal(snippet);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [snippet, onOpenModal]);

  const handleShare = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`https://snipper.dev/snippets/${snippet.id}`).then(() => {
      showToast('Post share link copied to clipboard!');
    });
  };

  const handleSave = (e) => {
    e.stopPropagation();
    if (onToggleSave) {
      onToggleSave(snippet.id);
    }
  };

  const handleHide = (e) => {
    e.stopPropagation();
    if (onToggleHide) {
      onToggleHide(snippet.id);
    }
  };

  return (
    <div className="post-card" onDoubleClick={() => onOpenModal(snippet)}>
      <div className="post-content">
        {snippet.language === 'HTML/CSS/JS' && (
          <div className="post-card-preview-area">
            <iframe 
              title="Snippet Preview"
              className="card-preview-iframe" 
              sandbox="allow-scripts"
              srcDoc={`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8">
                  <style>
                    * { box-sizing: border-box; }
                    body {
                      margin: 0;
                      padding: 16px;
                      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      min-height: 100vh;
                      background-color: transparent;
                      color: ${isDark ? '#ffffff' : '#000000'};
                      overflow: hidden;
                    }
                    ${snippet.css || ''}
                  </style>
                </head>
                <body>
                  ${snippet.html || ''}
                  <script>
                    try {
                      ${snippet.js || ''}
                    } catch (e) {
                      console.error(e);
                    }
                    
                    document.addEventListener('dblclick', function() {
                      window.parent.postMessage({ type: 'OPEN_MODAL', snippetId: '${snippet.id}' }, '*');
                    });
                  </script>
                </body>
                </html>
              `}
            />
          </div>
        )}
        <div className="post-header">
          <div 
            className="user-avatar-initial" 
            style={{
              backgroundColor: avatarColor, 
              color: '#ffffff', 
              width: '18px', 
              height: '18px', 
              fontSize: '8px', 
              fontWeight: 700, 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginRight: '4px'
            }}
          >
            {initial}
          </div>
          <span 
            className="post-author" 
            onClick={(e) => {
              e.stopPropagation();
              if (onUserClick) onUserClick(snippet.creator);
            }}
            style={{ cursor: 'pointer' }}
          >
            u/{snippet.creator}
          </span>
          <span className="snippet-category">{snippet.category}</span>
          <span 
            className="snippet-tag" 
            style={{
              backgroundColor: 'var(--accent-light)', 
              color: 'var(--accent-primary)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '1px 6px', 
              fontWeight: 600, 
              fontSize: '10px', 
              marginLeft: '4px'
            }}
          >
            {snippet.language || 'HTML/CSS/JS'}
          </span>
          <span>· {snippet.timestamp}</span>
        </div>
        <h3 className="post-title">{snippet.title}</h3>
        <p className="post-desc">{snippet.description}</p>
        <div className="snippet-tags" style={{ marginBottom: '12px', gap: '4px' }}>
          {snippet.tags.map(tag => (
            <span key={tag} className="snippet-tag">#{tag}</span>
          ))}
        </div>
        <div className="post-footer">
          <div className="post-voting-pill">
            <button 
              className={`vote-btn up ${isUp ? 'active' : ''}`} 
              aria-label="Upvote"
              onClick={(e) => {
                e.stopPropagation();
                onVote(snippet.id, 'up');
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
            </button>
            <span className={`vote-score ${isUp ? 'up' : (isDown ? 'down' : '')}`}>
              {snippet.upvotes}
            </span>
            <button 
              className={`vote-btn down ${isDown ? 'active' : ''}`} 
              aria-label="Downvote"
              onClick={(e) => {
                e.stopPropagation();
                onVote(snippet.id, 'down');
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div className="post-action-item btn-comments-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            <span>{snippet.comments.length} {snippet.comments.length === 1 ? 'Comment' : 'Comments'}</span>
          </div>
          <div className="post-action-item btn-share-post" onClick={handleShare}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            <span>Share</span>
          </div>
          <div className={`post-action-item btn-save-post ${isSaved ? 'active' : ''}`} onClick={handleSave}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </div>
          <div className={`post-action-item btn-hide-post ${isHidden ? 'active' : ''}`} onClick={handleHide}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
            <span>{isHidden ? 'Unhide' : 'Hide'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
