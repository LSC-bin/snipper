import React, { useState, useEffect, useRef } from 'react';
import CodeEditor from './CodeEditor';
import { getLangKey } from '../utils/highlighter';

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
};;

export default function SubmitModal({ isOpen, onClose, onSubmit, isDark, currentUser, initialData }) {
  const iframeRef = useRef(null);

  // Active Tab: 'general' (General Post) or 'snippet' (Code Snippet)
  const [activeTab, setActiveTab] = useState('general');

  // Form States (Combined Details)
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [generalContent, setGeneralContent] = useState('');
  const [creator, setCreator] = useState(currentUser ? `u/${currentUser}` : 'u/guest_coder');

  // Terminal Run States
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // Snippet Code States
  const [language, setLanguage] = useState('HTML/CSS/JS');
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [generalCode, setGeneralCode] = useState('');

  // Active Code Tab for HTML/CSS/JS (html, css, js)
  const [activeEditorTab, setActiveEditorTab] = useState('html');

  useEffect(() => {
    if (currentUser) {
      setCreator(`u/${currentUser}`);
    } else {
      setCreator('u/guest_coder');
    }
  }, [currentUser]);

  // Pre-fill states from initialData if present
  useEffect(() => {
    if (isOpen && initialData) {
      if (initialData.activeTab) setActiveTab(initialData.activeTab);
      if (initialData.title) setTitle(initialData.title);
      if (initialData.category) setCategory(initialData.category);
      if (initialData.generalContent) setGeneralContent(initialData.generalContent);
      if (initialData.language) setLanguage(initialData.language);
      if (initialData.html !== undefined) setHtmlCode(initialData.html);
      if (initialData.css !== undefined) setCssCode(initialData.css);
      if (initialData.js !== undefined) setJsCode(initialData.js);
      if (initialData.code !== undefined) setGeneralCode(initialData.code);
    }
  }, [isOpen, initialData]);

  // Reset terminal when language changes
  useEffect(() => {
    setTerminalOutput([]);
    setIsRunning(false);
  }, [language]);

  const isWeb = language === 'HTML/CSS/JS';

  // Reset form helper
  const handleReset = (e) => {
    if (e) e.preventDefault();
    setTitle('');
    setCategory('General');
    setLanguage('HTML/CSS/JS');
    setCreator(currentUser ? `u/${currentUser}` : 'u/guest_coder');
    setGeneralContent('');
    setHtmlCode('');
    setCssCode('');
    setJsCode('');
    setGeneralCode('');
    setActiveEditorTab('html');
    setActiveTab('general');
    setTerminalOutput([]);
    setIsRunning(false);
  };

  // Update iframe preview when code changes
  useEffect(() => {
    if (isOpen && activeTab === 'snippet' && isWeb && iframeRef.current) {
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
  }, [isOpen, activeTab, isWeb, htmlCode, cssCode, jsCode, isDark]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // 1. Validate General Tab Inputs
    if (!title.trim()) {
      setActiveTab('general');
      setTimeout(() => {
        document.getElementById('submitTitle')?.focus();
      }, 50);
      return;
    }
    const contentTrimmed = generalContent.trim();
    if (!contentTrimmed) {
      setActiveTab('general');
      setTimeout(() => {
        document.getElementById('generalContent')?.focus();
      }, 50);
      return;
    }

    // 2. Check if code has been written
    const hasWebCode = htmlCode.trim() !== '' || cssCode.trim() !== '' || jsCode.trim() !== '';
    const hasGeneralCode = generalCode.trim() !== '';
    const hasCode = isWeb ? hasWebCode : hasGeneralCode;

    // 3. Validate Snippet Tab Inputs (if code included)
    // Certification checkbox validation removed

    // Extract hashtags (e.g. #python, #html_tips) from the content
    const hashtagRegex = /#([a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ가-힣_-]+)/g;
    let match;
    const extractedTags = [];
    while ((match = hashtagRegex.exec(contentTrimmed)) !== null) {
      extractedTags.push(match[1].toLowerCase());
    }
    const tagArray = extractedTags.length > 0 
      ? extractedTags 
      : (hasCode ? [language.toLowerCase()] : ['general']);

    let finalCreator = creator.trim();
    if (!finalCreator.startsWith('u/')) {
      finalCreator = 'u/' + finalCreator;
    }
    finalCreator = finalCreator.replace(/^u\//, '');

    let finalCode = '';
    let finalLanguage = '';

    if (hasCode) {
      finalLanguage = language;
      finalCode = isWeb ? '' : generalCode;
    } else {
      // General text post
      finalLanguage = 'Text';
      finalCode = contentTrimmed;
    }

    const newSnippet = {
      id: `USR${Date.now()}`,
      title: title.trim(),
      category,
      language: finalLanguage,
      description: contentTrimmed,
      tags: tagArray,
      creator: finalCreator,
      timestamp: 'Just now',
      upvotes: 1,
      voted: 'up',
      comments: [],
      html: hasCode && isWeb ? htmlCode : '',
      css: hasCode && isWeb ? cssCode : '',
      js: hasCode && isWeb ? jsCode : '',
      code: finalCode
    };

    onSubmit(newSnippet);
    handleReset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop active" onClick={(e) => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className={`modal-content submit-modal-content ${activeTab === 'general' ? 'general-post-mode' : 'snippet-mode'}`}>
        <form className="submit-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%', margin: 0, border: 'none', boxShadow: 'none', padding: 0 }}>
          
          <div className="modal-header" style={{ padding: '20px 24px 10px 24px' }}>
            <div>
              <h2 className="modal-title">Create New Post</h2>
            </div>
            <button className="close-modal-btn" aria-label="Close" onClick={onClose} type="button">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          {/* Post Type Selector Tabs & Category dropdown next to it */}
          <div className="post-type-tabs">
            <div style={{ display: 'flex', gap: '4px' }}>
              <button 
                type="button" 
                className={`post-type-tab-btn ${activeTab === 'general' ? 'active' : ''}`}
                onClick={() => setActiveTab('general')}
              >
                General Post
              </button>
              {category !== 'General' && (
                <button 
                  type="button" 
                  className={`post-type-tab-btn ${activeTab === 'snippet' ? 'active' : ''}`}
                  onClick={() => setActiveTab('snippet')}
                >
                  Code Snippet
                </button>
              )}
            </div>
            
            <div className="header-category-selector" style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '2px' }}>
              <label htmlFor="submitCategory" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Category:</label>
              <select 
                className="form-select" 
                id="submitCategory"
                value={category}
                onChange={(e) => {
                  const val = e.target.value;
                  setCategory(val);
                  if (val === 'General') {
                    setActiveTab('general');
                  }
                }}
                required
                style={{ width: '150px', padding: '4px 8px', fontSize: '12px', height: '28px', cursor: 'pointer' }}
              >
                <option value="General">General</option>
                <option value="Code Share">Code Share</option>
                <option value="Tips & Tutorials">Tips & Tutorials</option>
                <option value="Q&A">Q&A</option>
                <option value="Discussions">Discussions</option>
              </select>
            </div>
          </div>
          
          {/* Scrollable Content Area */}
          <div className="modal-inner-scroll" style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {activeTab === 'general' ? (
              /* General Post Tab */
              <div className="submit-general-layout" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div className="unified-writing-box" style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%' }}>
                  <input 
                    type="text"
                    id="submitTitle"
                    className="unified-title-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter post title..."
                    required
                  />
                  <textarea 
                    id="generalContent" 
                    className="unified-content-textarea"
                    value={generalContent}
                    onChange={(e) => setGeneralContent(e.target.value)}
                    placeholder="Enter post content... (use #tags for tagging)"
                    required 
                  />
                </div>
              </div>
            ) : (
              /* Code Snippet Tab (Active by default, no include toggles) */
              <div className="submit-split-layout" style={{ height: '100%', margin: 0 }}>
                {/* Left Side: Options & Live Preview / Terminal */}
                <div className="submit-form-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div className="editor-tabs" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', height: '41px', alignItems: 'center', padding: '0 16px', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Language:</span>
                      <select 
                        className="form-select borderless-select" 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        style={{ background: 'none', border: 'none', padding: '4px 0', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', outline: 'none' }}
                      >
                        <option value="HTML/CSS/JS">HTML/CSS/JS</option>
                        <option value="Python">Python</option>
                        <option value="Rust">Rust</option>
                        <option value="SQL">SQL</option>
                        <option value="Go">Go</option>
                        <option value="C++">C++</option>
                      </select>
                    </div>

                    {!isWeb && (
                      <button
                        type="button"
                        className="run-code-btn"
                        onClick={() => {
                          setIsRunning(true);
                          if (language === 'Python') {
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
                                  return window.Sk.importMainWithBody("<stdin>", false, generalCode, true);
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
                            runRealCodeApi(language, generalCode)
                              .then(output => {
                                setTerminalOutput(output);
                                setIsRunning(false);
                              })
                              .catch(err => {
                                setTerminalOutput([
                                  `$ ${language === 'Rust' ? 'rustc' : language === 'Go' ? 'go run' : 'g++'} ...`,
                                  `Error: Failed to connect to compile API. ${err.message}`
                                ]);
                                setIsRunning(false);
                              });
                          }
                        }}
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
                    )}
                  </div>

                  {isWeb ? (
                    <div className="iframe-container" style={{ flex: 1, position: 'relative', height: 'calc(100% - 41px)' }}>
                      <iframe 
                        ref={iframeRef}
                        title="Submit Form Live Preview"
                        className="snippet-iframe"
                        style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
                      />
                    </div>
                  ) : (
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
                          Write some code on the right and click "Run Code" to view execution results.
                          <div style={{ fontSize: '11px', marginTop: '12px', color: 'var(--text-muted)' }}>
                            {language === 'SQL' 
                              ? 'Tip: Try querying "users" or "posts" table (e.g. SELECT * FROM users;)'
                              : `Tip: Try using print statements (e.g. print("Hello from ${language}!"))`
                            }
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Right Side: Code Editor (Full Height) */}
                <div className="submit-left-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {isWeb ? (
                    <div className="submit-web-editor-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1, minHeight: 0 }}>
                      {/* Tabbed Editor Selector */}
                      <div className="editor-tabs" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                        <button 
                          type="button"
                          className={`editor-tab-btn ${activeEditorTab === 'html' ? 'active' : ''}`}
                          onClick={() => setActiveEditorTab('html')}
                          style={{ flex: 1, padding: '10px', background: 'none', border: 'none', borderBottom: activeEditorTab === 'html' ? '2px solid var(--accent-primary)' : 'none', color: activeEditorTab === 'html' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
                        >
                          HTML
                        </button>
                        <button 
                          type="button"
                          className={`editor-tab-btn ${activeEditorTab === 'css' ? 'active' : ''}`}
                          onClick={() => setActiveEditorTab('css')}
                          style={{ flex: 1, padding: '10px', background: 'none', border: 'none', borderBottom: activeEditorTab === 'css' ? '2px solid var(--accent-primary)' : 'none', color: activeEditorTab === 'css' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
                        >
                          CSS
                        </button>
                        <button 
                          type="button"
                          className={`editor-tab-btn ${activeEditorTab === 'js' ? 'active' : ''}`}
                          onClick={() => setActiveEditorTab('js')}
                          style={{ flex: 1, padding: '10px', background: 'none', border: 'none', borderBottom: activeEditorTab === 'js' ? '2px solid var(--accent-primary)' : 'none', color: activeEditorTab === 'js' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
                        >
                          JavaScript
                        </button>
                      </div>
                      
                      {/* Active Code Editor */}
                      <div className="submit-editor-section" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                        {activeEditorTab === 'html' && (
                          <CodeEditor 
                            value={htmlCode}
                            onChange={setHtmlCode}
                            lang="html"
                            placeholder="<div class='toggle-switch'></div>"
                            style={{ height: '100%', flex: 1 }}
                          />
                        )}
                        {activeEditorTab === 'css' && (
                          <CodeEditor 
                            value={cssCode}
                            onChange={setCssCode}
                            lang="css"
                            placeholder=".toggle-switch { width: 40px; height: 20px; }"
                            style={{ height: '100%', flex: 1 }}
                          />
                        )}
                        {activeEditorTab === 'js' && (
                          <CodeEditor 
                            value={jsCode}
                            onChange={setJsCode}
                            lang="js"
                            placeholder="// Add interactive script here if needed..."
                            style={{ height: '100%', flex: 1 }}
                          />
                        )}
                      </div>
                    </div>
                  ) : (
                    <div id="generalEditorFields" style={{ height: '100%', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                      <div className="editor-tabs" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                        <div 
                          className="editor-tab-btn active"
                          style={{ 
                            padding: '10px 20px', 
                            borderBottom: '2px solid var(--accent-primary)', 
                            color: 'var(--text-primary)', 
                            fontWeight: 600,
                            fontSize: '12px',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                        >
                          {language} Code
                        </div>
                      </div>
                      <div className="submit-editor-section" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                        <CodeEditor 
                          value={generalCode}
                          onChange={setGeneralCode}
                          lang={getLangKey(language)}
                          placeholder={`Write your ${language} code here...`}
                          style={{ height: '100%', flex: 1 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Shared Footer */}
          <div className="modal-footer" style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--bg-primary)' }}>
            <button type="button" className="btn-secondary" onClick={handleReset}>Reset Form</button>
            <button type="submit" className="btn-primary">Submit Post</button>
          </div>

        </form>
      </div>
    </div>
  );
}
