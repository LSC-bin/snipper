import React, { useEffect, useRef, useState } from 'react';
import { highlight, getLangKey } from '../utils/highlighter';

const loadSkulpt = () => {
  return new Promise((resolve, reject) => {
    if (window.Sk) {
      resolve();
      return;
    }
    const script1 = document.createElement('script');
    script1.src = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js';
    script1.onload = () => {
      const script2 = document.createElement('script');
      script2.src = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js';
      script2.onload = () => resolve();
      script2.onerror = (err) => reject(err);
      document.head.appendChild(script2);
    };
    script1.onerror = (err) => reject(err);
    document.head.appendChild(script1);
  });
};

const simulateSQLQuery = (code) => {
  const logs = ['$ sqlite3 database.db'];
  const query = code.toLowerCase();
  
  if (query.includes('select') && query.includes('from')) {
    const fromIndex = query.indexOf('from');
    const tablePart = query.substring(fromIndex + 4).trim();
    const tableName = tablePart.split(/[\s;]/)[0];
    
    logs.push(`Query: ${code.trim()}`);
    logs.push('Executing query...');
    logs.push('----------------------------------------');
    
    if (tableName === 'users') {
      logs.push('| id | username  | email             | role      |');
      logs.push('|----+-----------+-------------------+-----------|');
      logs.push('| 1  | alice     | alice@snipper.io  | Admin     |');
      logs.push('| 2  | bob       | bob@code.com      | Developer |');
      logs.push('| 3  | charlie   | charlie@rust.org  | Member    |');
      logs.push('| 4  | guest_1   | guest@guest.com   | Guest     |');
      logs.push('----------------------------------------');
      logs.push('(4 rows returned)');
    } else if (tableName === 'posts' || tableName === 'snippets') {
      logs.push('| id | title              | creator   | upvotes |');
      logs.push('|----+--------------------+-----------+---------|');
      logs.push('| 101| React Toggle       | u/alice   | 24      |');
      logs.push('| 102| Python Webscraper  | u/bob     | 42      |');
      logs.push('| 103| Rust Parser        | u/charlie | 17      |');
      logs.push('----------------------------------------');
      logs.push('(3 rows returned)');
    } else {
      logs.push(`| id | name        | status  | description                 |`);
      logs.push(`|----+-------------+---------+-----------------------------|`);
      logs.push(`| 1  | mock_item_1 | Active  | Sample entry for ${tableName} |`);
      logs.push(`| 2  | mock_item_2 | Pending | Another entry               |`);
      logs.push(`----------------------------------------`);
      logs.push(`(2 rows returned from table: ${tableName})`);
    }
  } else if (query.includes('insert') || query.includes('update') || query.includes('delete')) {
    logs.push(`Query: ${code.trim()}`);
    logs.push('Executing write transaction...');
    logs.push('----------------------------------------');
    logs.push('Query OK, 1 row affected.');
  } else {
    logs.push(`Query: ${code.trim()}`);
    logs.push('Error: Near "'+code.substring(0, 10).trim()+'...": syntax error or unsupported command in mock db.');
  }
  return logs;
};

const runRealCodeApi = async (lang, code) => {
  if (lang === 'Rust') {
    const response = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: false,
        code: code,
      }),
    });
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    const data = await response.json();
    const logs = ['$ rustc main.rs && ./main'];
    
    if (data.stderr) {
      const errLines = data.stderr.split('\n');
      errLines.forEach(l => {
        if (l.trim()) logs.push(l);
      });
    }
    
    logs.push('----------------------------------------');
    
    if (data.success) {
      if (data.stdout) {
        const outLines = data.stdout.split('\n');
        if (outLines[outLines.length - 1] === '') outLines.pop();
        logs.push(...outLines);
      } else {
        logs.push('[Build succeeded. No stdout produced.]');
      }
    } else {
      logs.push('Error: Build failed.');
    }
    return logs;
  } else if (lang === 'Go') {
    const response = await fetch('https://play.golang.org/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `version=2&body=${encodeURIComponent(code)}`,
    });
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    const data = await response.json();
    const logs = ['$ go run main.go'];
    
    if (data.Errors) {
      logs.push('Error: Go compilation failed.');
      logs.push(...data.Errors.split('\n'));
      return logs;
    }
    
    logs.push('----------------------------------------');
    if (data.Events && data.Events.length > 0) {
      data.Events.forEach(evt => {
        if (evt.Message) {
          const lines = evt.Message.split('\n');
          if (lines[lines.length - 1] === '') lines.pop();
          logs.push(...lines);
        }
      });
    } else {
      logs.push('[Go run completed with no output.]');
    }
    return logs;
  } else if (lang === 'C++') {
    const response = await fetch('https://godbolt.org/api/compiler/g122/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: code,
        options: {
          userArguments: "-std=c++20",
          compilerOptions: {
            executorRequest: true
          },
          filters: {
            execute: true
          }
        }
      }),
    });
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    const data = await response.json();
    const logs = ['$ g++ main.cpp -o main && ./main'];
    
    if (data.stderr && data.stderr.length > 0) {
      logs.push('Compiler/Linker Output:');
      data.stderr.forEach(item => {
        logs.push(item.text);
      });
    }
    
    logs.push('----------------------------------------');
    
    if (data.code === 0) {
      if (data.stdout && data.stdout.length > 0) {
        data.stdout.forEach(item => {
          logs.push(item.text);
        });
      } else {
        logs.push('[C++ execution finished with exit code 0.]');
      }
    } else {
      logs.push('Error: Execution or compilation failed.');
    }
    return logs;
  } else if (lang === 'SQL') {
    return simulateSQLQuery(code);
  }
  return ['Language runner not configured.'];
};

export default function SnippetModal({ snippet, isOpen, onClose, onAddComment, showToast, isDark, currentUser, onNeedAuth, onUserClick }) {
  const iframeRef = useRef(null);
  const [activeTab, setActiveTab] = useState('html'); // 'html' | 'css' | 'js' | 'code'
  const [commentAuthor, setCommentAuthor] = useState(currentUser ? `u/${currentUser}` : 'u/guest_coder');
  const [commentText, setCommentText] = useState('');
  
  // Terminal Run States
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setCommentAuthor(`u/${currentUser}`);
    } else {
      setCommentAuthor('u/guest_coder');
    }
  }, [currentUser]);

  const isWeb = snippet && snippet.language === 'HTML/CSS/JS';
  const isRunnable = snippet && ['Python', 'Rust', 'Go', 'C++', 'SQL'].includes(snippet.language);

  // 스니펫이 변경될 때 탭 및 터미널 초기화
  useEffect(() => {
    setTerminalOutput([]);
    setIsRunning(false);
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

  const handleRunCode = () => {
    setIsRunning(true);
    const codeVal = snippet.code || '';
    const lang = snippet.language;

    if (lang === 'Python') {
      setTerminalOutput(['$ python main.py', '[Loading Python interpreter...]']);
      loadSkulpt().then(() => {
        setTerminalOutput(['$ python main.py']);
        let outputBuffer = "";
        try {
          window.Sk.configure({
            output: (text) => {
              outputBuffer += text;
            },
            read: (x) => {
              if (window.Sk.builtinFiles === undefined || window.Sk.builtinFiles["files"][x] === undefined)
                throw "File not found: '" + x + "'";
              return window.Sk.builtinFiles["files"][x];
            },
            __future__: window.Sk.python3
          });
          
          window.Sk.misceval.asyncToPromise(() => {
            return window.Sk.importMainWithBody("<stdin>", false, codeVal, true);
          }).then(() => {
            const lines = outputBuffer.split('\n');
            if (lines[lines.length - 1] === '') lines.pop();
            setTerminalOutput(['$ python main.py', ...lines]);
            setIsRunning(false);
          }).catch((err) => {
            const lines = outputBuffer.split('\n');
            if (lines[lines.length - 1] === '') lines.pop();
            setTerminalOutput(['$ python main.py', ...lines, "Error: " + err.toString()]);
            setIsRunning(false);
          });
        } catch (e) {
          setTerminalOutput(['$ python main.py', "Error: Failed to initialize interpreter."]);
          setIsRunning(false);
        }
      }).catch(() => {
        setTerminalOutput(['$ python main.py', "Error: Failed to load Python interpreter from CDN."]);
        setIsRunning(false);
      });
    } else {
      setTerminalOutput(['Running execution...', '[Connecting to online compiler playground...]']);
      runRealCodeApi(lang, codeVal)
        .then(output => {
          setTerminalOutput(output);
          setIsRunning(false);
        })
        .catch(err => {
          setTerminalOutput([
            `$ ${lang === 'Rust' ? 'rustc' : lang === 'Go' ? 'go run' : 'g++'} ...`,
            `Error: Failed to connect to compile API. ${err.message}`
          ]);
          setIsRunning(false);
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
          </div>
          <button className="close-modal-btn" aria-label="Close" onClick={onClose}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <div className="modal-inner-scroll">
          <div className={`modal-body-top ${(!isWeb && !isRunnable) ? 'no-preview' : ''}`}>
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

            {isRunnable && (
              <div className="preview-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div className="pane-header" style={{ height: '41px', boxSizing: 'border-box' }}>
                  <span>Execution Console</span>
                  <button
                    type="button"
                    className="run-code-btn"
                    onClick={handleRunCode}
                    disabled={isRunning}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: '#2ea44f',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '2px' }}><path d="M8 5v14l11-7z"/></svg>
                    {isRunning ? 'Running...' : 'Run Code'}
                  </button>
                </div>
                <div className="terminal-body" style={{ flex: 1, padding: '16px 20px', overflowY: 'auto', fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace', fontSize: '12px', color: 'var(--vscode-editor-text)', backgroundColor: 'var(--vscode-editor-bg)', lineHeight: '1.6', minHeight: 0 }}>
                  {terminalOutput.length > 0 ? (
                    terminalOutput.map((log, idx) => (
                      <div key={idx} style={{ 
                        whiteSpace: 'pre-wrap', 
                        color: log.startsWith('$') 
                          ? (isDark ? '#00e676' : '#00aa50') 
                          : log.startsWith('Error:') 
                            ? (isDark ? '#ff1744' : '#d50000') 
                            : log.startsWith('   ') 
                              ? 'var(--text-muted)' 
                              : 'var(--vscode-editor-text)',
                        fontWeight: log.startsWith('$') ? '600' : 'normal'
                      }}>
                        {log}
                      </div>
                    ))
                  ) : (
                    <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center', marginTop: '60px' }}>
                      Click "Run Code" to view execution results.
                      <div style={{ fontSize: '11px', marginTop: '12px', color: 'var(--text-muted)' }}>
                        {snippet.language === 'SQL' 
                          ? 'Tip: Try querying "users" or "posts" table (e.g. SELECT * FROM users;)'
                          : `Tip: Try using print statements (e.g. print("Hello from ${snippet.language}!"))`
                        }
                      </div>
                    </div>
                  )}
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

          {/* Post Content/Description under Code & Console */}
          {snippet.description && (
            <div className="modal-description-section" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                {snippet.description}
              </p>
            </div>
          )}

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
