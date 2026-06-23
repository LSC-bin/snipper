import React, { useState, useEffect, useRef } from 'react';
import CodeEditor from './CodeEditor';
import { getLangKey } from '../utils/highlighter';

export default function SubmitModal({ isOpen, onClose, onSubmit, isDark, currentUser }) {
  const iframeRef = useRef(null);

  // 폼 상태 변수
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Code Share');
  const [language, setLanguage] = useState('HTML/CSS/JS');
  const [creator, setCreator] = useState(currentUser ? `u/${currentUser}` : 'u/guest_coder');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCreator(`u/${currentUser}`);
    } else {
      setCreator('u/guest_coder');
    }
  }, [currentUser]);

  // 코드 입력 에디터 상태 변수
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [generalCode, setGeneralCode] = useState('');
  
  const [certified, setCertified] = useState(false);

  const isWeb = language === 'HTML/CSS/JS';

  // 폼 초기화 헬퍼
  const handleReset = (e) => {
    if (e) e.preventDefault();
    setTitle('');
    setCategory('Code Share');
    setLanguage('HTML/CSS/JS');
    setCreator(currentUser ? `u/${currentUser}` : 'u/guest_coder');
    setTags('');
    setDescription('');
    setHtmlCode('');
    setCssCode('');
    setJsCode('');
    setGeneralCode('');
    setCertified(false);
  };

  // 실시간 프리뷰 렌더링 업데이트
  useEffect(() => {
    if (isOpen && isWeb && iframeRef.current) {
      const iframe = iframeRef.current;
      const htmlVal = htmlCode;
      const cssVal = cssCode;
      const jsVal = jsCode;
      
      iframe.srcdoc = `
        <!DOCTYPE html>
        <html lang="en">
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
            ${cssVal}
          </style>
        </head>
        <body>
          ${htmlVal}
          <script>
            window.onerror = function(msg, url, line) {
              console.error("Iframe preview error: " + msg + " line: " + line);
              return true;
            };
            
            try {
              ${jsVal}
            } catch (e) {
              console.error(e);
            }
          <\/script>
        </body>
        </html>
      `;
    }
  }, [isOpen, isWeb, htmlCode, cssCode, jsCode, isDark]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!certified) return;

    let finalCreator = creator.trim();
    if (!finalCreator.startsWith('u/')) {
      finalCreator = 'u/' + finalCreator;
    }
    // u/ 접두사를 UI 표현과 분리하여 저장하기 위해 제거
    finalCreator = finalCreator.replace(/^u\//, '');

    const tagArray = tags
      ? tags.split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean)
      : [language.toLowerCase()];

    const newSnippet = {
      id: `USR${Date.now()}`,
      title: title.trim(),
      category,
      language,
      description: description.trim(),
      tags: tagArray,
      creator: finalCreator,
      timestamp: 'Just now',
      upvotes: 1, // 스니펫 생성 시 자동 본인 추천
      voted: 'up',
      comments: [],
      html: isWeb ? htmlCode : '',
      css: isWeb ? cssCode : '',
      js: isWeb ? jsCode : '',
      code: isWeb ? '' : generalCode
    };

    onSubmit(newSnippet);
    handleReset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop active" onClick={(e) => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className="modal-content submit-modal-content">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Create New Post</h2>
            <p className="modal-desc" style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Share useful code snippets and tips with the developer community. New submissions will appear at the top of the feed for voting.
            </p>
          </div>
          <button className="close-modal-btn" aria-label="Close" onClick={onClose} type="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <div className={`submit-split-layout ${!isWeb ? 'swap-columns' : ''}`}>
          {/* Left Column: Live Preview or Code Editor depending on Language */}
          <div className="submit-left-pane">
            {isWeb ? (
              <div className="preview-pane submit-preview-pane">
                <div className="iframe-container">
                  <iframe 
                    ref={iframeRef}
                    title="Submit Form Live Preview"
                    className="snippet-iframe"
                  />
                </div>
              </div>
            ) : (
              <div id="generalEditorFields">
                <div className="form-group">
                  <span id="generalCodeLabel" style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                    {language === 'Text' ? 'Body Content (Optional)' : `${language} Code Body *`}
                  </span>
                  <CodeEditor 
                    value={generalCode}
                    onChange={setGeneralCode}
                    lang={getLangKey(language)}
                    placeholder={
                      language === 'Text' 
                        ? 'Write your post content here...' 
                        : `Write your ${language} code here...`
                    }
                    required={language !== 'Text'}
                    className="submit-general-textarea"
                  />
                </div>
              </div>
            )}
          </div>
          
          {/* Right Pane: Form Controls */}
          <div className="submit-form-pane">
            <form className="submit-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="submitTitle" className="form-label">Post Title *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    id="submitTitle" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. BeautifulSoup News Crawler" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="submitCategory" className="form-label">Category *</label>
                  <select 
                    className="form-select" 
                    id="submitCategory"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="Code Share">Code Share</option>
                    <option value="Tips & Tutorials">Tips & Tutorials</option>
                    <option value="Q&A">Q&A</option>
                    <option value="Discussions">Discussions</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="submitLanguage" className="form-label">Language/Type *</label>
                  <select 
                    className="form-select" 
                    id="submitLanguage"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    required
                  >
                    <option value="HTML/CSS/JS">HTML/CSS/JS</option>
                    <option value="Python">Python</option>
                    <option value="Rust">Rust</option>
                    <option value="SQL">SQL</option>
                    <option value="Go">Go</option>
                    <option value="C++">C++</option>
                    <option value="Text">Text (No Code)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="submitCreator" className="form-label">Username *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    id="submitCreator" 
                    value={creator}
                    readOnly
                    style={{ backgroundColor: 'var(--bg-secondary)', cursor: 'default' }}
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="submitTags" className="form-label">Tags (comma separated)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  id="submitTags" 
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. crawler, news, python" 
                />
              </div>

              <div className="form-group">
                <label htmlFor="submitDesc" className="form-label">Description *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  id="submitDesc" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe what this snippet does or the context of your question..." 
                  required 
                />
              </div>

              {/* HTML/CSS/JS 전용 삼중 에디터 필드 */}
              {isWeb && (
                <div id="webEditorFields">
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label">HTML Code *</label>
                    <CodeEditor 
                      value={htmlCode}
                      onChange={setHtmlCode}
                      lang="html"
                      placeholder="<div className='toggle-switch'></div>"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label">CSS Code *</label>
                    <CodeEditor 
                      value={cssCode}
                      onChange={setCssCode}
                      lang="css"
                      placeholder=".toggle-switch { width: 40px; height: 20px; }"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label">JavaScript Code (Optional)</label>
                    <CodeEditor 
                      value={jsCode}
                      onChange={setJsCode}
                      lang="js"
                      placeholder="// Add interactive script here if needed..."
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginTop: '8px' }}>
                <input 
                  type="checkbox" 
                  id="humanCertified" 
                  checked={certified}
                  onChange={(e) => setCertified(e.target.checked)}
                  style={{ marginTop: '3px' }} 
                  required 
                />
                <label htmlFor="humanCertified" style={{ fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  I certify that this code is written to be clean and practical for humans to use, without cheesy clichés.
                </label>
              </div>

              <div className="form-submit-row" style={{ marginTop: '16px' }}>
                <button type="button" className="btn-secondary" onClick={handleReset}>Reset Form</button>
                <button type="submit" className="btn-primary" disabled={!certified}>Submit Post</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
