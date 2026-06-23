import React, { useEffect, useRef, useState } from 'react';
import { highlight, getLangKey } from '../utils/highlighter';

export default function SnippetModal({ snippet, isOpen, onClose, onAddComment, showToast, isDark, currentUser, onNeedAuth, onUserClick }) {
  const iframeRef = useRef(null);
  const [activeTab, setActiveTab] = useState('html'); // 'html' | 'css' | 'js' | 'code'
  const [commentAuthor, setCommentAuthor] = useState(currentUser ? `u/${currentUser}` : 'u/guest_coder');
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCommentAuthor(`u/${currentUser}`);
    } else {
      setCommentAuthor('u/guest_coder');
    }
  }, [currentUser]);

  const isWeb = snippet && snippet.language === 'HTML/CSS/JS';

  // 스니펫이 변경될 때 탭 초기화
  useEffect(() => {
    if (snippet) {
      if (snippet.language === 'HTML/CSS/JS') {
        setActiveTab('html');
      } else {
        setActiveTab('code');
      }
    }
  }, [snippet]);

  // iframe 프리뷰 업데이트
  useEffect(() => {
    if (isOpen && snippet && isWeb && iframeRef.current) {
      const iframe = iframeRef.current;
      const htmlContent = snippet.html || '';
      const cssContent = snippet.css || '';
      const jsContent = snippet.js || '';
      
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html lang="ko">
        <head>
          <meta charset="UTF-8">
          <style>
            * { box-sizing: border-box; }
            body {
              margin: 0;
              padding: 24px;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background-color: transparent;
              color: ${isDark ? '#ffffff' : '#000000'};
              overflow: hidden;
            }
            ${cssContent}
          </style>
        </head>
        <body>
          ${htmlContent}
          <script>
            window.onerror = function(msg, url, line) {
              console.error("Iframe preview error: " + msg + " line: " + line);
              return true;
            };
            
            try {
              ${jsContent}
            } catch (e) {
              console.error(e);
            }
          </script>
        </body>
        </html>
      `);
      doc.close();
    }
  }, [isOpen, snippet, isWeb, isDark]);

  if (!isOpen || !snippet) return null;

  // 표시할 코드 및 하이라이트 언어 선정
  let currentCode = '';
  let langKey = 'general';

  if (isWeb) {
    if (activeTab === 'html') {
      currentCode = snippet.html || '';
      langKey = 'html';
    } else if (activeTab === 'css') {
      currentCode = snippet.css || '';
      langKey = 'css';
    } else if (activeTab === 'js') {
      currentCode = snippet.js || '/* This component does not require additional JavaScript. */';
      langKey = 'js';
    }
  } else {
    currentCode = snippet.code || '';
    langKey = getLangKey(snippet.language);
  }

  const highlightedCode = highlight(currentCode, langKey);

  const handleCopyCode = () => {
    if (currentCode) {
      navigator.clipboard.writeText(currentCode).then(() => {
        const label = isWeb ? activeTab.toUpperCase() : (snippet.language === 'Text' || snippet.language === '텍스트' ? 'Body' : snippet.language);
        showToast(`${label} copied to clipboard!`);
      });
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    const textTrimmed = commentText.trim();
    if (!textTrimmed) return;

    let authorVal = commentAuthor.trim();
    if (!authorVal.startsWith('u/')) {
      authorVal = 'u/' + authorVal;
    }

    const newComment = {
      author: authorVal,
      text: textTrimmed,
      timestamp: 'Just now',
      createdAt: Date.now()
    };

    onAddComment(snippet.id, newComment);
    setCommentText('');
    showToast('Comment posted successfully!');
  };

  return (
    <div className="modal-backdrop active" onClick={(e) => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <div className="modal-meta-row">
              <span className="snippet-category">{snippet.category}</span>
              <span 
                className="snippet-creator"
                onClick={() => {
                  onClose();
                  if (onUserClick) onUserClick(snippet.creator);
                }}
                style={{ cursor: 'pointer', textDecoration: 'underline' }}
              >
                u/{snippet.creator}
              </span>
            </div>
            <h2 className="modal-title">{snippet.title}</h2>
            <p className="modal-desc">{snippet.description}</p>
          </div>
          <button className="close-modal-btn" aria-label="Close" onClick={onClose}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <div className="modal-inner-scroll">
          <div className={`modal-body-top ${!isWeb ? 'no-preview' : ''}`}>
            {isWeb && (
              <div className="preview-pane">
                <div className="pane-header">
                  <span>Live Interactive Preview</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Sandboxed</span>
                </div>
                <div className="iframe-container">
                  <iframe 
                    ref={iframeRef}
                    title="Live Preview"
                    className="snippet-iframe"
                  />
                </div>
              </div>
            )}

            <div className="code-pane">
              <div className="tabs-container">
                <div className="code-tabs">
                  {isWeb ? (
                    <>
                      <button 
                        className={`code-tab-btn ${activeTab === 'html' ? 'active' : ''}`}
                        onClick={() => setActiveTab('html')}
                      >
                        HTML
                      </button>
                      <button 
                        className={`code-tab-btn ${activeTab === 'css' ? 'active' : ''}`}
                        onClick={() => setActiveTab('css')}
                      >
                        CSS
                      </button>
                      <button 
                        className={`code-tab-btn ${activeTab === 'js' ? 'active' : ''}`}
                        onClick={() => setActiveTab('js')}
                      >
                        JavaScript
                      </button>
                    </>
                  ) : (
                    <button className="code-tab-btn active">
                      {snippet.language === 'Text' || snippet.language === '텍스트' ? 'Body' : `${snippet.language} Code`}
                    </button>
                  )}
                </div>
                <button className="btn-copy-code" onClick={handleCopyCode}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  Copy Code
                </button>
              </div>
              
              <div className="code-viewer-wrapper">
                <pre 
                  className="code-pre"
                  dangerouslySetInnerHTML={{ __html: highlightedCode }}
                />
              </div>
            </div>
          </div>

          <div className="modal-comments-section">
            <h3 className="comments-section-title">
              {snippet.comments.length} {snippet.comments.length === 1 ? 'Comment' : 'Comments'}
            </h3>
            
            {currentUser ? (
              <form className="comment-input-form" onSubmit={handleCommentSubmit}>
                <div className="comment-user-row">
                  <span className="user-avatar-initial">
                    {currentUser.charAt(0).toUpperCase()}
                  </span>
                  <input 
                    type="text" 
                    className="form-input comment-user-name-input" 
                    value={commentAuthor}
                    readOnly
                    style={{ backgroundColor: 'var(--bg-secondary)', cursor: 'default' }}
                  />
                </div>
                <textarea 
                  className="form-textarea comment-textarea" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Leave feedback or questions about this snippet..." 
                  required
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>Post Comment</button>
                </div>
              </form>
            ) : (
              <div className="login-prompt-box">
                <p>Log in required to comment.</p>
                <button type="button" className="btn-primary" onClick={onNeedAuth} style={{ padding: '8px 16px', fontSize: '13px' }}>
                  Log In to Comment
                </button>
              </div>
            )}

            <div className="comments-list">
              {snippet.comments.length === 0 ? (
                <div className="comment-item" style={{ borderLeft: 'none' }}>
                  <p className="comment-text" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    No comments yet. Be the first to comment!
                  </p>
                </div>
              ) : (
                snippet.comments.map((comment, index) => (
                  <div key={index} className="comment-item">
                    <div className="comment-meta">
                      <span 
                        className="comment-author"
                        onClick={() => {
                          onClose();
                          const cleanAuthor = comment.author.replace(/^u\//, '');
                          if (onUserClick) onUserClick(cleanAuthor);
                        }}
                        style={{ cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        {comment.author}
                      </span>
                      <span>· {comment.timestamp}</span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
