document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let userSnippets = [];
  try {
    const saved = localStorage.getItem('userSnippets');
    if (saved) {
      userSnippets = JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to parse user snippets from localStorage', e);
  }

  // Load starter snippets (provided globally by snippets.js)
  const starter = window.starterSnippets || [];
  
  // Restore saved votes/comments/voted state for starter snippets from localStorage
  let starterVotes = {};
  try {
    const savedVotes = localStorage.getItem('starterVotes');
    if (savedVotes) {
      starterVotes = JSON.parse(savedVotes);
    }
  } catch (e) {}

  starter.forEach(s => {
    if (starterVotes[s.id]) {
      s.voted = starterVotes[s.id].voted;
      s.upvotes = starterVotes[s.id].upvotes;
      s.comments = starterVotes[s.id].comments || [];
    }
  });

  // Combine: User submissions first, then starter snippets
  let allSnippets = [...userSnippets, ...starter];

  let currentView = 'homeView';
  let currentCategory = 'All';
  let searchQuery = '';
  let currentSort = 'hot'; // 'hot' | 'new'
  
  // Modal State
  let activeSnippet = null;
  let activeCodeTab = 'html'; // 'html' | 'css' | 'js'

  // Generator State
  let activeGenerator = 'button'; // 'button' | 'card'

  // --- UI SELECTORS ---
  const views = document.querySelectorAll('.view-section');
  const navLinks = document.querySelectorAll('.sidebar-nav-item');
  const logoLink = document.getElementById('logoLink');
  const navSubmitBtn = document.getElementById('navSubmitBtn');
  const themeToggle = document.getElementById('themeToggle');
  const pageTitleDisplay = document.getElementById('pageTitleDisplay');
  const widgetCreateBtn = document.getElementById('widgetCreateBtn');
  
  // Grid/List elements
  const homeFeedGrid = document.getElementById('homeFeedGrid');
  const statsCount = document.getElementById('statsCount');
  const statsUserCount = document.getElementById('statsUserCount');
  const feedResultsCount = document.getElementById('feedResultsCount');
  const feedSearch = document.getElementById('feedSearch');
  const feedEmptyState = document.getElementById('feedEmptyState');

  // Modal elements
  const snippetModal = document.getElementById('snippetModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const submitModal = document.getElementById('submitModal');
  const closeSubmitModalBtn = document.getElementById('closeSubmitModalBtn');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalCreator = document.getElementById('modalCreator');
  const modalCategory = document.getElementById('modalCategory');
  const modalPreviewIframe = document.getElementById('modalPreviewIframe');
  const modalCodeDisplay = document.getElementById('modalCodeDisplay');
  const btnCopySnippetCode = document.getElementById('btnCopySnippetCode');
  const modalTabButtons = document.querySelectorAll('.code-tab-btn');
  
  // Comments elements
  const modalCommentsTitle = document.getElementById('modalCommentsTitle');
  const modalCommentsList = document.getElementById('modalCommentsList');
  const modalCommentForm = document.getElementById('modalCommentForm');
  const commentAuthor = document.getElementById('commentAuthor');
  const commentText = document.getElementById('commentText');

  // Submission Form elements
  const submitSnippetForm = document.getElementById('submitSnippetForm');
  const submitLanguage = document.getElementById('submitLanguage');
  const webEditorFields = document.getElementById('webEditorFields');
  const generalEditorFields = document.getElementById('generalEditorFields');
  const submitGeneralCode = document.getElementById('submitGeneralCode');
  const generalCodeLabel = document.getElementById('generalCodeLabel');
  const submitHTML = document.getElementById('submitHTML');
  const submitCSS = document.getElementById('submitCSS');
  const submitJS = document.getElementById('submitJS');


  // Toast Container
  const toastContainer = document.getElementById('toastContainer');

  // --- GENERATOR SELECTORS ---
  const genTabButtons = document.querySelectorAll('.gen-tab-btn');
  const btnControls = document.getElementById('btnControls');
  const cardControls = document.getElementById('cardControls');
  
  const genButtonPreview = document.getElementById('genButtonPreview');
  const genCardPreview = document.getElementById('genCardPreview');
  
  const genHTMLCode = document.getElementById('genHTMLCode');
  const genCSSCode = document.getElementById('genCSSCode');
  const btnCopyGenHTML = document.getElementById('btnCopyGenHTML');
  const btnCopyGenCSS = document.getElementById('btnCopyGenCSS');

  // Button Sliders & Pickers
  const btnPaddingY = document.getElementById('btnPaddingY');
  const btnPaddingX = document.getElementById('btnPaddingX');
  const btnRadius = document.getElementById('btnRadius');
  const btnBorderWidth = document.getElementById('btnBorderWidth');
  const btnFontSize = document.getElementById('btnFontSize');
  const btnBgColor = document.getElementById('btnBgColor');
  const btnBgColorText = document.getElementById('btnBgColorText');
  const btnTextColor = document.getElementById('btnTextColor');
  const btnTextColorText = document.getElementById('btnTextColorText');
  const btnBorderColor = document.getElementById('btnBorderColor');
  const btnBorderColorText = document.getElementById('btnBorderColorText');

  // Card Sliders & Pickers
  const cardWidth = document.getElementById('cardWidth');
  const cardPadding = document.getElementById('cardPadding');
  const cardRadius = document.getElementById('cardRadius');
  const cardShadowBlur = document.getElementById('cardShadowBlur');
  const cardBgColor = document.getElementById('cardBgColor');
  const cardBgColorText = document.getElementById('cardBgColorText');
  const cardHeadingColor = document.getElementById('cardHeadingColor');
  const cardHeadingColorText = document.getElementById('cardHeadingColorText');
  const cardBorderColor = document.getElementById('cardBorderColor');
  const cardBorderColorText = document.getElementById('cardBorderColorText');


  // --- INIT FUNCTIONS ---
  function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    showToast(`${newTheme === 'dark' ? '다크' : '라이트'} 모드로 전환되었습니다.`);
    
    // Refresh iframe styling background theme color if a modal is open
    if (activeSnippet) {
      updateIframePreview(activeSnippet);
    }
    // Refresh submit preview if submit modal is open
    if (submitModal && submitModal.classList.contains('active')) {
      updateSubmitPreview();
    }
    // Re-render feed to update all card previews theme styles
    if (currentView === 'homeView') {
      renderFeed();
    }
  }

  themeToggle.addEventListener('click', toggleTheme);

  // --- ROUTING / VIEW FUNCTIONS ---
  function navigateTo(viewId, categoryId = null) {
    if (viewId === 'submitView') {
      openSubmitModal();
      return;
    }
    currentView = viewId;
    if (categoryId !== null) {
      currentCategory = categoryId;
    }
    
    // Update navigation active states
    navLinks.forEach(link => {
      const target = link.getAttribute('data-target');
      const cat = link.getAttribute('data-category');
      
      if (target === 'homeView' && cat) {
        if (viewId === 'homeView' && cat === currentCategory) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      } else {
        if (target === viewId && !cat) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      }
    });

    // Set page title
    if (pageTitleDisplay) {
      if (viewId === 'homeView') {
        pageTitleDisplay.textContent = currentCategory === 'All' ? '전체 피드' : `스니펫 피드 - ${currentCategory}`;
      } else if (viewId === 'generatorView') {
        pageTitleDisplay.textContent = 'CSS 생성 도구';
      } else if (viewId === 'submitView') {
        pageTitleDisplay.textContent = '새 스니펫 포스팅';
      }
    }

    // Update section visibility
    views.forEach(view => {
      if (view.id === viewId) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Trigger specific rendering/updates on view load
    if (viewId === 'homeView') {
      updateStats();
      renderFeed();
    } else if (viewId === 'generatorView') {
      updateGeneratorPreview();
    }
  }

  // Bind navigation links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const target = link.getAttribute('data-target');
      const category = link.getAttribute('data-category');
      navigateTo(target, category);
    });
  });

  logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    currentCategory = 'All';
    navigateTo('homeView');
  });

  navSubmitBtn.addEventListener('click', () => navigateTo('submitView'));
  if (widgetCreateBtn) {
    widgetCreateBtn.addEventListener('click', () => navigateTo('submitView'));
  }
  const emptyStateSubmitBtn = document.getElementById('emptyStateSubmitBtn');
  if (emptyStateSubmitBtn) {
    emptyStateSubmitBtn.addEventListener('click', () => navigateTo('submitView'));
  }

  // --- STATS & RENDER LOGIC ---
  function updateStats() {
    statsCount.textContent = allSnippets.length;
    statsUserCount.textContent = userSnippets.length;
  }

  function updateUserProfile() {
    const karmaBadge = document.querySelector('#sidebarUserCard .sidebar-user-badge');
    if (karmaBadge) {
      let karma = 154 + (userSnippets.length * 10);
      userSnippets.forEach(s => {
        if (s.upvotes) karma += (s.upvotes - 1) * 5;
      });
      karmaBadge.textContent = `Karma ${karma}`;
    }
  }

  function createSnippetCard(snippet) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    // Upvote / Downvote active states
    const isUp = snippet.voted === 'up';
    const isDown = snippet.voted === 'down';

    // Format tags
    const tagsHTML = snippet.tags
      .map(tag => `<span class="snippet-tag">#${tag}</span>`)
      .join('');

    // Dynamic avatar color and initials based on creator
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151'];
    let hash = 0;
    const name = snippet.creator || '';
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const avatarColor = colors[Math.abs(hash) % colors.length];
    const initial = name.charAt(0).toUpperCase() || 'U';

    card.innerHTML = `
      <div class="post-content">
        ${snippet.language === 'HTML/CSS/JS' ? `
        <div class="post-card-preview-area">
          <iframe class="card-preview-iframe" sandbox="allow-scripts"></iframe>
        </div>
        ` : ''}
        <div class="post-header">
          <div class="user-avatar-initial" style="background-color: ${avatarColor}; color: #ffffff; width: 18px; height: 18px; font-size: 8px; font-weight: 700; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 4px;">${initial}</div>
          <span class="post-author">u/${snippet.creator}</span>
          <span class="snippet-category">${snippet.category}</span>
          <span class="snippet-tag" style="background-color: var(--accent-light); color: var(--accent-primary); border-radius: var(--radius-sm); padding: 1px 6px; font-weight: 600; font-size: 10px; margin-left: 4px;">${snippet.language || 'HTML/CSS/JS'}</span>
          <span>· ${snippet.timestamp}</span>
        </div>
        <h3 class="post-title">${escapeHTML(snippet.title)}</h3>
        <p class="post-desc">${escapeHTML(snippet.description)}</p>
        <div class="snippet-tags" style="margin-bottom: 12px; gap: 4px;">
          ${tagsHTML}
        </div>
        <div class="post-footer">
          <div class="post-voting-pill">
            <button class="vote-btn up ${isUp ? 'active' : ''}" aria-label="추천">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
            </button>
            <span class="vote-score ${isUp ? 'up' : (isDown ? 'down' : '')}">${snippet.upvotes}</span>
            <button class="vote-btn down ${isDown ? 'active' : ''}" aria-label="비추천">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div class="post-action-item btn-comments-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            <span>댓글 ${snippet.comments.length}개</span>
          </div>
          <div class="post-action-item btn-share-post">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            <span>공유</span>
          </div>
          <div class="post-action-item btn-save-post">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            <span>저장</span>
          </div>
        </div>
      </div>
    `;

    // Vote button handlers
    const upBtn = card.querySelector('.vote-btn.up');
    const downBtn = card.querySelector('.vote-btn.down');
    const scoreVal = card.querySelector('.vote-score');

    upBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleVote(snippet, 'up', scoreVal, upBtn, downBtn);
    });

    downBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleVote(snippet, 'down', scoreVal, upBtn, downBtn);
    });

    // Share & Save Handlers
    card.querySelector('.btn-share-post').addEventListener('click', (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(`https://snipzy.dev/snippets/${snippet.id}`).then(() => {
        showToast('포스트 공유 링크가 복사되었습니다!');
      });
    });

    card.querySelector('.btn-save-post').addEventListener('click', (e) => {
      e.stopPropagation();
      const txt = e.currentTarget.querySelector('span');
      if (txt.textContent === '저장') {
        txt.textContent = '저장됨';
        showToast('게시물이 개인 보관함에 저장되었습니다!');
      } else {
        txt.textContent = '저장';
        showToast('게시물 저장이 취소되었습니다.');
      }
    });

    // Body click opens modal
    card.querySelector('.post-content').addEventListener('click', () => openModal(snippet));

    return card;
  }

  function initCardPreview(card, snippet) {
    if (snippet.language === 'HTML/CSS/JS') {
      const iframe = card.querySelector('.card-preview-iframe');
      if (iframe) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        iframe.srcdoc = `
          <!DOCTYPE html>
          <html lang="ko">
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
              ${snippet.css}
            </style>
          </head>
          <body>
            ${snippet.html}
            <script>
              try {
                ${snippet.js || ''}
              } catch (e) {
                console.error(e);
              }
            <\/script>
          </body>
          </html>
        `;
      }
    }
  }

  function handleVote(snippet, type, scoreEl, upBtn, downBtn) {
    const originalVote = snippet.voted;
    
    if (originalVote === type) {
      // Toggle off
      snippet.voted = null;
      snippet.upvotes += (type === 'up' ? -1 : 1);
    } else {
      // Set new vote
      if (originalVote) {
        // Toggle original vote off first
        snippet.upvotes += (originalVote === 'up' ? -1 : 1);
      }
      snippet.voted = type;
      snippet.upvotes += (type === 'up' ? 1 : -1);
    }

    saveSnippetsState(snippet);
    updateUserProfile();

    // Update display values
    scoreEl.textContent = snippet.upvotes;
    
    if (snippet.voted === 'up') {
      scoreEl.className = 'vote-score up';
      upBtn.classList.add('active');
      downBtn.classList.remove('active');
    } else if (snippet.voted === 'down') {
      scoreEl.className = 'vote-score down';
      upBtn.classList.remove('active');
      downBtn.classList.add('active');
    } else {
      scoreEl.className = 'vote-score';
      upBtn.classList.remove('active');
      downBtn.classList.remove('active');
    }
  }

  function saveSnippetsState(snippet) {
    const userIndex = userSnippets.findIndex(s => s.id === snippet.id);
    if (userIndex !== -1) {
      userSnippets[userIndex] = snippet;
      localStorage.setItem('userSnippets', JSON.stringify(userSnippets));
    } else {
      // Save default starter state updates to starterVotes cache
      let starterVotes = {};
      try {
        const savedVotes = localStorage.getItem('starterVotes');
        if (savedVotes) starterVotes = JSON.parse(savedVotes);
      } catch (e) {}
      
      starterVotes[snippet.id] = {
        voted: snippet.voted,
        upvotes: snippet.upvotes,
        comments: snippet.comments
      };
      localStorage.setItem('starterVotes', JSON.stringify(starterVotes));
    }
  }

  function getSortedSnippets() {
    const list = [...allSnippets];
    if (currentSort === 'hot') {
      return list.sort((a, b) => b.upvotes - a.upvotes);
    }
    // 'new' sorting: user submissions first, then starters
    return list;
  }

  function renderFeed() {
    homeFeedGrid.innerHTML = '';
    
    // Filter logic
    const sorted = getSortedSnippets();
    const filtered = sorted.filter(snippet => {
      const matchesCategory = currentCategory === 'All' || snippet.category === currentCategory;
      
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = searchQuery === '' || 
        snippet.title.toLowerCase().includes(searchLower) ||
        snippet.description.toLowerCase().includes(searchLower) ||
        snippet.tags.some(tag => tag.toLowerCase().includes(searchLower));
        
      return matchesCategory && matchesSearch;
    });

    feedResultsCount.textContent = `총 ${filtered.length}개의 게시물`;

    if (filtered.length === 0) {
      feedEmptyState.style.display = 'block';
      homeFeedGrid.style.display = 'none';
    } else {
      feedEmptyState.style.display = 'none';
      homeFeedGrid.style.display = 'flex';
      filtered.forEach(snippet => {
        const card = createSnippetCard(snippet);
        homeFeedGrid.appendChild(card);
        initCardPreview(card, snippet);
      });
    }
  }

  // Search Event Listener
  if (feedSearch) {
    feedSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderFeed();
    });
  }


  // --- DETAILED MODAL LOGIC ---
  function openModal(snippet) {
    activeSnippet = snippet;
    
    modalTitle.textContent = snippet.title;
    modalDesc.textContent = snippet.description;
    modalCreator.textContent = `작성자: u/${snippet.creator}`;
    modalCategory.textContent = snippet.category;

    const modalBodyTop = document.querySelector('.modal-body-top');
    const isWeb = snippet.language === 'HTML/CSS/JS';

    if (isWeb) {
      if (modalBodyTop) modalBodyTop.classList.remove('no-preview');
      activeCodeTab = 'html';
      
      // show all code tab buttons
      modalTabButtons.forEach(btn => btn.style.display = 'block');
      
      // Set tab active state
      modalTabButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === 'html') {
          btn.classList.add('active');
          btn.textContent = 'HTML';
        } else if (btn.getAttribute('data-tab') === 'css') {
          btn.classList.remove('active');
          btn.textContent = 'CSS';
        } else if (btn.getAttribute('data-tab') === 'js') {
          btn.classList.remove('active');
          btn.textContent = 'JavaScript';
        }
      });
      updateIframePreview(snippet);
    } else {
      if (modalBodyTop) modalBodyTop.classList.add('no-preview');
      activeCodeTab = 'code';
      
      // hide other buttons, show only one and set its label to the snippet's language name
      modalTabButtons.forEach(btn => {
        const tab = btn.getAttribute('data-tab');
        if (tab === 'html') {
          btn.style.display = 'block';
          btn.classList.add('active');
          btn.textContent = snippet.language === '텍스트' ? '본문' : `${snippet.language} 코드`;
        } else {
          btn.style.display = 'none';
          btn.classList.remove('active');
        }
      });
    }

    updateCodeViewer();
    renderCommentsList(snippet);

    snippetModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock scroll background
  }

  function closeModal() {
    snippetModal.classList.remove('active');
    activeSnippet = null;
    document.body.style.overflow = '';
  }

  closeModalBtn.addEventListener('click', closeModal);
  snippetModal.addEventListener('click', (e) => {
    // Avoid closing if clicking inside modal content (checks backdrop)
    if (e.target === snippetModal) closeModal();
  });

  function openSubmitModal() {
    if (submitModal) {
      submitModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      updateSubmitPreview();
    }
  }

  function closeSubmitModal() {
    if (submitModal) {
      submitModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (closeSubmitModalBtn) {
    closeSubmitModalBtn.addEventListener('click', closeSubmitModal);
  }
  if (submitModal) {
    submitModal.addEventListener('click', (e) => {
      if (e.target === submitModal) closeSubmitModal();
    });
  }

  // Modal Code Tabs
  modalTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modalTabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCodeTab = btn.getAttribute('data-tab');
      updateCodeViewer();
    });
  });

  function updateCodeViewer() {
    if (!activeSnippet) return;
    
    let code = '';
    let lang = 'general';
    const isWeb = activeSnippet.language === 'HTML/CSS/JS';
    if (isWeb) {
      if (activeCodeTab === 'html') {
        code = activeSnippet.html;
        lang = 'html';
      } else if (activeCodeTab === 'css') {
        code = activeSnippet.css;
        lang = 'css';
      } else if (activeCodeTab === 'js') {
        code = activeSnippet.js || '/* 이 컴포넌트는 추가 자바스크립트가 필요하지 않습니다. */';
        lang = 'js';
      }
    } else {
      code = activeSnippet.code || '';
      lang = getLangKey(activeSnippet.language);
    }

    modalCodeDisplay.innerHTML = highlight(code, lang);
  }

  function updateIframePreview(snippet) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    const doc = modalPreviewIframe.contentDocument || modalPreviewIframe.contentWindow.document;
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
          ${snippet.css}
        </style>
      </head>
      <body>
        ${snippet.html}
        <script>
          window.onerror = function(msg, url, line) {
            console.error("Iframe preview error: " + msg + " line: " + line);
            return true;
          };
          
          try {
            ${snippet.js || ''}
          } catch (e) {
            console.error(e);
          }
        </script>
      </body>
      </html>
    `);
    doc.close();
  }
  
  function updateSubmitPreview() {
    const iframe = document.getElementById('submitPreviewIframe');
    if (!iframe) return;

    const htmlVal = submitHTML ? submitHTML.value : '';
    const cssVal = submitCSS ? submitCSS.value : '';
    const jsVal = submitJS ? submitJS.value : '';
    const lang = submitLanguage ? submitLanguage.value : 'HTML/CSS/JS';

    const layout = document.querySelector('.submit-split-layout');
    const submitPreviewPane = document.querySelector('.submit-preview-pane');
    if (lang === 'HTML/CSS/JS') {
      if (layout) layout.classList.remove('swap-columns');
      if (submitPreviewPane) submitPreviewPane.classList.remove('hidden');
      if (generalEditorFields) generalEditorFields.classList.add('hidden');
      
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      iframe.srcdoc = `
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
              ${jsVal || ''}
            } catch (e) {
              console.error(e);
            }
          <\/script>
        </body>
        </html>
      `;
    } else {
      if (layout) layout.classList.add('swap-columns');
      if (submitPreviewPane) submitPreviewPane.classList.add('hidden');
      if (generalEditorFields) generalEditorFields.classList.remove('hidden');
    }
  }


  // Modal Code Copy Action
  btnCopySnippetCode.addEventListener('click', () => {
    if (!activeSnippet) return;
    
    let code = '';
    const isWeb = activeSnippet.language === 'HTML/CSS/JS';
    if (isWeb) {
      if (activeCodeTab === 'html') code = activeSnippet.html;
      else if (activeCodeTab === 'css') code = activeSnippet.css;
      else if (activeCodeTab === 'js') code = activeSnippet.js;
    } else {
      code = activeSnippet.code || '';
    }

    if (code) {
      navigator.clipboard.writeText(code).then(() => {
        const label = isWeb ? activeCodeTab.toUpperCase() : (activeSnippet.language === '텍스트' ? '본문' : activeSnippet.language);
        showToast(`${label} 내용이 복사되었습니다!`);
      }).catch(err => {
        console.error('Failed to copy to clipboard', err);
      });
    }
  });

  // --- COMMENTS HANDLERS ---
  function renderCommentsList(snippet) {
    modalCommentsTitle.textContent = `댓글 ${snippet.comments.length}개`;
    modalCommentsList.innerHTML = '';

    if (snippet.comments.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'comment-item';
      empty.style.borderLeft = 'none';
      empty.innerHTML = `<p class="comment-text" style="color: var(--text-muted); font-style: italic;">아직 댓글이 없습니다. 첫 번째 댓글을 작성해 보세요!</p>`;
      modalCommentsList.appendChild(empty);
      return;
    }

    snippet.comments.forEach(comment => {
      const item = document.createElement('div');
      item.className = 'comment-item';
      item.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${escapeHTML(comment.author)}</span>
          <span>· ${comment.timestamp}</span>
        </div>
        <p class="comment-text">${escapeHTML(comment.text)}</p>
      `;
      modalCommentsList.appendChild(item);
    });
  }

  modalCommentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeSnippet) return;

    let authorVal = commentAuthor.value.trim();
    const textVal = commentText.value.trim();

    if (!textVal) return;

    // Ensure format matches u/name
    if (!authorVal.startsWith('u/')) {
      authorVal = 'u/' + authorVal;
    }

    const newComment = {
      author: authorVal,
      text: textVal,
      timestamp: '방금 전'
    };

    activeSnippet.comments.push(newComment);
    saveSnippetsState(activeSnippet);

    // Refresh UI
    renderCommentsList(activeSnippet);
    commentText.value = '';
    
    renderFeed();

    showToast('댓글이 성공적으로 등록되었습니다!');
  });


  // --- SUBMIT SNIPPET FORM ---
  if (submitLanguage) {
    submitLanguage.addEventListener('change', () => {
      const lang = submitLanguage.value;
      const layout = document.querySelector('.submit-split-layout');
      const submitPreviewPane = document.querySelector('.submit-preview-pane');
      if (lang === 'HTML/CSS/JS') {
        if (layout) layout.classList.remove('swap-columns');
        webEditorFields.classList.remove('hidden');
        generalEditorFields.classList.add('hidden');
        if (submitPreviewPane) submitPreviewPane.classList.remove('hidden');
        
        document.getElementById('submitHTML').required = true;
        document.getElementById('submitCSS').required = true;
        submitGeneralCode.required = false;
      } else {
        if (layout) layout.classList.add('swap-columns');
        webEditorFields.classList.add('hidden');
        generalEditorFields.classList.remove('hidden');
        if (submitPreviewPane) submitPreviewPane.classList.add('hidden');
        
        document.getElementById('submitHTML').required = false;
        document.getElementById('submitCSS').required = false;
        
        if (lang === '텍스트') {
          submitGeneralCode.required = false;
          generalCodeLabel.textContent = '본문 내용 (선택)';
          submitGeneralCode.placeholder = '여기에 포스트 본문 내용을 작성해 주세요...';
        } else {
          submitGeneralCode.required = true;
          generalCodeLabel.textContent = `${lang} 코드 본문 *`;
          submitGeneralCode.placeholder = `여기에 ${lang} 코드를 작성해 주세요...`;
        }
      }
      updateSubmitPreview();
      
      // Update general code editor language and highlight
      editorLangs.submitGeneralCode = getLangKey(lang);
      if (submitGeneralCode && submitGeneralCode._updateHighlight) {
        submitGeneralCode._updateHighlight();
      }
    });
  }

  if (submitHTML) submitHTML.addEventListener('input', updateSubmitPreview);
  if (submitCSS) submitCSS.addEventListener('input', updateSubmitPreview);
  if (submitJS) submitJS.addEventListener('input', updateSubmitPreview);

  if (submitSnippetForm) {
    submitSnippetForm.addEventListener('reset', () => {
      setTimeout(() => {
        updateSubmitPreview();
        if (submitHTML && submitHTML._updateHighlight) submitHTML._updateHighlight();
        if (submitCSS && submitCSS._updateHighlight) submitCSS._updateHighlight();
        if (submitJS && submitJS._updateHighlight) submitJS._updateHighlight();
        if (submitGeneralCode && submitGeneralCode._updateHighlight) submitGeneralCode._updateHighlight();
      }, 0);
    });
  }

  // --- VS CODE-LIKE EDITOR ENHANCEMENTS FOR TEXTAREAS ---
  const codeEditors = document.querySelectorAll('.code-editor-field');
  codeEditors.forEach(textarea => {
    textarea.addEventListener('keydown', (e) => {
      // 1. Tab Indentation & Shift+Tab Outdent
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        
        if (e.shiftKey) {
          // Shift+Tab: remove 2 spaces of indentation if possible
          const beforeCursor = value.substring(0, start);
          const lineStart = beforeCursor.lastIndexOf('\n') + 1;
          const currentLine = value.substring(lineStart, start);
          
          if (currentLine.startsWith('  ')) {
            textarea.value = value.substring(0, lineStart) + currentLine.substring(2) + value.substring(start);
            textarea.selectionStart = textarea.selectionEnd = Math.max(lineStart, start - 2);
          } else if (currentLine.startsWith(' ')) {
            textarea.value = value.substring(0, lineStart) + currentLine.substring(1) + value.substring(start);
            textarea.selectionStart = textarea.selectionEnd = Math.max(lineStart, start - 1);
          }
        } else {
          // Normal Tab: insert 2 spaces
          textarea.value = value.substring(0, start) + '  ' + value.substring(end);
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }
        textarea.dispatchEvent(new Event('input'));
        return;
      }
      
      // 2. Overtype closing characters
      const closingChars = ['}', ']', ')', '"', "'", '`'];
      if (closingChars.includes(e.key)) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        
        if (start === end && value.substring(start, start + 1) === e.key) {
          e.preventDefault();
          textarea.selectionStart = textarea.selectionEnd = start + 1;
          return;
        }
      }

      // 3. HTML Tag Auto-closing
      if (e.key === '>') {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        
        if (start === end) {
          const beforeCursor = value.substring(0, start);
          const lastOpenAngle = beforeCursor.lastIndexOf('<');
          
          if (lastOpenAngle !== -1) {
            const textBetween = beforeCursor.substring(lastOpenAngle + 1);
            if (!textBetween.includes('>')) {
              if (!textBetween.startsWith('/')) {
                const match = textBetween.match(/^([a-zA-Z0-9\-]+)/);
                if (match) {
                  const tagName = match[1];
                  const voidTags = [
                    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 
                    'link', 'meta', 'param', 'source', 'track', 'wbr'
                  ];
                  
                  if (!voidTags.includes(tagName.toLowerCase())) {
                    e.preventDefault();
                    const closingTag = `</${tagName}>`;
                    textarea.value = value.substring(0, start) + '>' + closingTag + value.substring(start);
                    textarea.selectionStart = textarea.selectionEnd = start + 1;
                    textarea.dispatchEvent(new Event('input'));
                    return;
                  }
                }
              }
            }
          }
        }
      }
      
      // 3. Auto-closing brackets / quotes
      const pairs = {
        '{': '}',
        '[': ']',
        '(': ')',
        '"': '"',
        "'": "'",
        '`': '`'
      };
      if (pairs[e.key] !== undefined) {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        const openChar = e.key;
        const closeChar = pairs[openChar];
        
        // Wrap selection if any, else insert pair and place cursor inside
        if (start !== end) {
          textarea.value = value.substring(0, start) + openChar + value.substring(start, end) + closeChar + value.substring(end);
          textarea.selectionStart = start + 1;
          textarea.selectionEnd = end + 1;
        } else {
          textarea.value = value.substring(0, start) + openChar + closeChar + value.substring(end);
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        }
        textarea.dispatchEvent(new Event('input'));
        return;
      }
      
      // 4. Auto-indent on Enter
      if (e.key === 'Enter') {
        const start = textarea.selectionStart;
        const value = textarea.value;
        
        const beforeCursor = value.substring(0, start);
        const lines = beforeCursor.split('\n');
        const currentLine = lines[lines.length - 1];
        
        const match = currentLine.match(/^([ \t]*)/);
        let indent = match ? match[1] : '';
        
        const charBefore = beforeCursor.trim().slice(-1);
        let extraIndent = '';
        if (charBefore === '{' || charBefore === '[' || charBefore === '(' || charBefore === ':') {
          extraIndent = '  ';
        }
        
        const charAfter = value.substring(start, start + 1);
        const isBetweenPair = (charBefore === '{' && charAfter === '}') || 
                              (charBefore === '[' && charAfter === ']') || 
                              (charBefore === '(' && charAfter === ')');
                              
        if (isBetweenPair) {
          e.preventDefault();
          textarea.value = value.substring(0, start) + '\n' + indent + extraIndent + '\n' + indent + value.substring(start);
          textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length;
          textarea.dispatchEvent(new Event('input'));
          return;
        } else if (indent || extraIndent) {
          e.preventDefault();
          textarea.value = value.substring(0, start) + '\n' + indent + extraIndent + value.substring(start);
          textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length;
          textarea.dispatchEvent(new Event('input'));
          return;
        }
      }
      
      // 5. Backspace deletion of matching pairs
      if (e.key === 'Backspace') {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        
        if (start === end && start > 0) {
          const charBefore = value.substring(start - 1, start);
          const charAfter = value.substring(start, start + 1);
          
          const isPair = (charBefore === '{' && charAfter === '}') || 
                         (charBefore === '[' && charAfter === ']') || 
                         (charBefore === '(' && charAfter === ')') || 
                         (charBefore === '"' && charAfter === '"') || 
                         (charBefore === "'" && charAfter === "'") || 
                         (charBefore === '`' && charAfter === '`');
                         
          if (isPair) {
            e.preventDefault();
            textarea.value = value.substring(0, start - 1) + value.substring(start + 1);
            textarea.selectionStart = textarea.selectionEnd = start - 1;
            textarea.dispatchEvent(new Event('input'));
            return;
          }
        }
      }
    });
  });

  submitSnippetForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('submitTitle').value.trim();
    const category = document.getElementById('submitCategory').value;
    const description = document.getElementById('submitDesc').value.trim();
    const tagsString = document.getElementById('submitTags').value.trim();
    let creator = document.getElementById('submitCreator').value.trim();
    const language = submitLanguage ? submitLanguage.value : 'HTML/CSS/JS';
    
    const html = document.getElementById('submitHTML').value;
    const css = document.getElementById('submitCSS').value;
    const js = document.getElementById('submitJS').value;
    const generalCode = submitGeneralCode ? submitGeneralCode.value : '';

    if (!creator.startsWith('u/')) {
      creator = 'u/' + creator;
    }
    // Remove u/ prefix for core data saving to let u/ be formatted in card UI
    const finalCreator = creator.replace(/^u\//, '');

    const tags = tagsString ? tagsString.split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean) : [language.toLowerCase()];

    const newSnippet = {
      id: `USR${Date.now()}`,
      title,
      category,
      language,
      description,
      tags,
      creator: finalCreator,
      timestamp: '방금 전',
      upvotes: 1, // Self-upvote on post creation
      voted: 'up',
      comments: [],
      html: language === 'HTML/CSS/JS' ? html : '',
      css: language === 'HTML/CSS/JS' ? css : '',
      js: language === 'HTML/CSS/JS' ? js : '',
      code: language === 'HTML/CSS/JS' ? '' : generalCode
    };

    // Prepend user submissions
    userSnippets.unshift(newSnippet);
    localStorage.setItem('userSnippets', JSON.stringify(userSnippets));
    
    // Re-combine snippets list
    allSnippets = [...userSnippets, ...starter];

    // Reset Form
    submitSnippetForm.reset();
    if (submitLanguage) {
      submitLanguage.value = 'HTML/CSS/JS';
      submitLanguage.dispatchEvent(new Event('change'));
    }

    updateUserProfile();
    showToast('게시물이 성공적으로 등록되었습니다!');

    // Switch view to Feed to see results
    currentCategory = 'All';
    searchQuery = '';
    if (feedSearch) feedSearch.value = '';
    
    closeSubmitModal();
    navigateTo('homeView');
  });


  // --- INTERACTIVE CSS GENERATOR ---
  
  // Generator Tab Switching
  genTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      genTabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGenerator = btn.getAttribute('data-generator');
      
      if (activeGenerator === 'button') {
        btnControls.style.display = 'flex';
        cardControls.style.display = 'none';
        genButtonPreview.style.display = 'inline-flex';
        genCardPreview.style.display = 'none';
      } else {
        btnControls.style.display = 'none';
        cardControls.style.display = 'flex';
        genButtonPreview.style.display = 'none';
        genCardPreview.style.display = 'block';
      }

      updateGeneratorPreview();
    });
  });

  // Sync Color Picker
  function setupColorSync(pickerId, textId) {
    const picker = document.getElementById(pickerId);
    const textInput = document.getElementById(textId);
    
    picker.addEventListener('input', (e) => {
      textInput.value = e.target.value.toUpperCase();
      updateGeneratorPreview();
    });

    textInput.addEventListener('input', (e) => {
      const val = e.target.value;
      if (/^#[0-9A-F]{6}$/i.test(val)) {
        picker.value = val;
        updateGeneratorPreview();
      }
    });
  }

  setupColorSync('btnBgColor', 'btnBgColorText');
  setupColorSync('btnTextColor', 'btnTextColorText');
  setupColorSync('btnBorderColor', 'btnBorderColorText');
  setupColorSync('cardBgColor', 'cardBgColorText');
  setupColorSync('cardHeadingColor', 'cardHeadingColorText');
  setupColorSync('cardBorderColor', 'cardBorderColorText');

  // Sliders input listeners
  const allSliders = [
    btnPaddingY, btnPaddingX, btnRadius, btnBorderWidth, btnFontSize,
    cardWidth, cardPadding, cardRadius, cardShadowBlur
  ];

  allSliders.forEach(slider => {
    slider.addEventListener('input', (e) => {
      const valId = 'val' + e.target.id.charAt(0).toUpperCase() + e.target.id.slice(1);
      const valDisplay = document.getElementById(valId);
      if (valDisplay) {
        valDisplay.textContent = e.target.value + 'px';
      }
      updateGeneratorPreview();
    });
  });

  function updateGeneratorPreview() {
    if (activeGenerator === 'button') {
      const padY = btnPaddingY.value;
      const padX = btnPaddingX.value;
      const radius = btnRadius.value;
      const borderW = btnBorderWidth.value;
      const fontSz = btnFontSize.value;
      const bgCol = btnBgColor.value;
      const textCol = btnTextColor.value;
      const borderCol = btnBorderColor.value;

      genButtonPreview.style.padding = `${padY}px ${padX}px`;
      genButtonPreview.style.borderRadius = `${radius}px`;
      genButtonPreview.style.border = `${borderW}px solid ${borderCol}`;
      genButtonPreview.style.fontSize = `${fontSz}px`;
      genButtonPreview.style.backgroundColor = bgCol;
      genButtonPreview.style.color = textCol;

      const htmlCode = `<button class="custom-btn">
  클릭 액션
</button>`;

      const cssCode = `.custom-btn {
  background-color: ${bgCol};
  color: ${textCol};
  font-family: system-ui, -apple-system, sans-serif;
  font-size: ${fontSz}px;
  font-weight: 500;
  padding: ${padY}px ${padX}px;
  border: ${borderW}px solid ${borderCol};
  border-radius: ${radius}px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.custom-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.custom-btn:active {
  transform: translateY(1px);
}`;

      genHTMLCode.textContent = htmlCode;
      genCSSCode.textContent = cssCode;

    } else {
      const width = cardWidth.value;
      const padding = cardPadding.value;
      const radius = cardRadius.value;
      const shadowBlur = cardShadowBlur.value;
      const bgCol = cardBgColor.value;
      const headingCol = cardHeadingColor.value;
      const borderCol = cardBorderColor.value;

      genCardPreview.style.width = `${width}px`;
      genCardPreview.style.padding = `${padding}px`;
      genCardPreview.style.borderRadius = `${radius}px`;
      genCardPreview.style.backgroundColor = bgCol;
      genCardPreview.style.border = `1px solid ${borderCol}`;
      
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const shadowColor = isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.05)';
      genCardPreview.style.boxShadow = `0 ${shadowBlur / 2}px ${shadowBlur}px ${shadowColor}`;
      
      const genCardTitle = document.getElementById('genCardTitle');
      const genCardText = document.getElementById('genCardText');
      genCardTitle.style.color = headingCol;
      genCardText.style.color = headingCol + 'CC';

      const htmlCode = `<div class="custom-card">
  <span class="card-badge">스니펫</span>
  <h3>커스텀 정보 카드</h3>
  <p>왼쪽의 슬라이더 조절바로 이 카드 컴포넌트의 크기와 스타일을 실시간으로 변경해 보세요.</p>
  <a href="#">자세히 보기 &rarr;</a>
</div>`;

      const cssCode = `.custom-card {
  background-color: ${bgCol};
  border: 1px solid ${borderCol};
  border-radius: ${radius}px;
  padding: ${padding}px;
  max-width: ${width}px;
  box-shadow: 0 ${(shadowBlur/2)}px ${shadowBlur}px ${shadowColor};
  font-family: system-ui, -apple-system, sans-serif;
}

.card-badge {
  display: inline-block;
  background-color: rgba(0, 112, 243, 0.1);
  color: #0070f3;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.custom-card h3 {
  margin: 0 0 8px 0;
  color: ${headingCol};
  font-size: 18px;
}

.custom-card p {
  margin: 0 0 20px 0;
  color: ${headingCol}CC;
  font-size: 14px;
  line-height: 1.5;
}

.custom-card a {
  font-size: 14px;
  font-weight: 500;
  color: #0070f3;
  text-decoration: none;
}

.custom-card a:hover {
  text-decoration: underline;
}`;

      genHTMLCode.textContent = htmlCode;
      genCSSCode.textContent = cssCode;
    }
  }

  // Generator Code Copy Handlers
  btnCopyGenHTML.addEventListener('click', () => {
    navigator.clipboard.writeText(genHTMLCode.textContent).then(() => {
      showToast('HTML 코드가 복사되었습니다!');
    });
  });

  btnCopyGenCSS.addEventListener('click', () => {
    navigator.clipboard.writeText(genCSSCode.textContent).then(() => {
      showToast('CSS 코드가 복사되었습니다!');
    });
  });


  // --- TOAST NOTIFICATIONS ---
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <svg class="toast-success-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>${escapeHTML(message)}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 2700);
  }

  // --- HELPERS ---
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- SNS INTERACTION LISTENERS ---
  
  // Quick Post Bar click to post
  const quickPostBar = document.getElementById('quickPostBar');
  if (quickPostBar) {
    quickPostBar.addEventListener('click', () => {
      navigateTo('submitView');
    });
  }

  // Feed Sorting Tabs Click
  document.querySelectorAll('.feed-sort-tabs').forEach(container => {
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.sort-tab-btn');
      if (!btn) return;
      
      const sort = btn.getAttribute('data-sort');
      currentSort = sort;
      
      // Sync sorting tab highlight
      container.querySelectorAll('.sort-tab-btn').forEach(b => {
        if (b.getAttribute('data-sort') === sort) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
      
      // Re-render
      if (currentView === 'homeView') {
        renderFeed();
      }
    });
  });

  // Top Creators Follow Button toggles
  document.querySelectorAll('.btn-follow').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const user = btn.getAttribute('data-user');
      const isFollowing = btn.classList.contains('following');
      
      document.querySelectorAll(`.btn-follow[data-user="${user}"]`).forEach(otherBtn => {
        if (!isFollowing) {
          otherBtn.classList.add('following');
          otherBtn.textContent = '팔로잉';
        } else {
          otherBtn.classList.remove('following');
          otherBtn.textContent = '팔로우';
        }
      });

      if (!isFollowing) {
        showToast(`u/${user}님을 팔로우했습니다!`);
      } else {
        showToast(`u/${user} 팔로우를 취소했습니다.`);
      }
    });
  });

  // --- CODE EDITOR SYNTAX HIGHLIGHTING IMPLEMENTATION ---
  
  function getLangKey(langValue) {
    if (langValue === 'HTML/CSS/JS') return 'html';
    if (langValue === '텍스트') return 'text';
    return 'general';
  }

  const syntaxRules = {
    html: [
      { type: 'comment', regex: /<!--[\s\S]*?-->/, test: /^<!--/ },
      { type: 'tag', regex: /<\/?[a-zA-Z0-9\-:]+/, test: /^<\/?[a-zA-Z0-9\-:]+$/ },
      { type: 'attr', regex: /\b[a-zA-Z0-9\-:]+(?=\s*=)/, test: /^[a-zA-Z0-9\-:]+$/ },
      { type: 'string', regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/, test: /^["']/ }
    ],
    css: [
      { type: 'comment', regex: /\/\*[\s\S]*?\*\//, test: /^\/\*/ },
      { type: 'property', regex: /\b[a-zA-Z0-9\-]+(?=\s*:)/, test: /^[a-zA-Z0-9\-]+$/ },
      { type: 'number', regex: /\b\d+(?:px|em|rem|%|s|ms|deg|vh|vw|pt)?\b|#[0-9a-fA-F]{3,6}\b/, test: /^[\d#]/ },
      { type: 'keyword', regex: /\b(?:important|center|absolute|relative|fixed|block|inline|flex|grid|none|bold|normal|uppercase|lowercase|capitalize|pointer|default|solid|dashed|dotted|sans-serif|monospace|inherit|initial|unset)\b/, test: /^(?:important|center|absolute|relative|fixed|block|inline|flex|grid|none|bold|normal|uppercase|lowercase|capitalize|pointer|default|solid|dashed|dotted|sans-serif|monospace|inherit|initial|unset)$/ },
      { type: 'string', regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/, test: /^["']/ }
    ],
    js: [
      { type: 'comment', regex: /\/\/.*|\/\*[\s\S]*?\*\//, test: /^\/\/|^\/\*/ },
      { type: 'string', regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/, test: /^["'`]/ },
      { type: 'keyword', regex: /\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|export|import|from|new|this|typeof|instanceof|in|of|try|catch|finally|throw|async|await|default|null|undefined|true|false)\b/, test: /^(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|export|import|from|new|this|typeof|instanceof|in|of|try|catch|finally|throw|async|await|default|null|undefined|true|false)$/ },
      { type: 'number', regex: /\b\d+(?:\.\d+)?\b/, test: /^\d+(?:\.\d+)?$/ },
      { type: 'function', regex: /\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\()/, test: /^[a-zA-Z_$][a-zA-Z0-9_$]*$/ }
    ],
    general: [
      { type: 'comment', regex: /\/\/.*|#.*|\/\*[\s\S]*?\*\//, test: /^\/\/|^#|^\/\*/ },
      { type: 'string', regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/, test: /^["']/ },
      { type: 'keyword', regex: /\b(?:def|fn|func|function|import|from|as|class|struct|impl|return|if|elif|else|while|for|in|try|except|catch|throw|break|continue|and|or|not|is|let|mut|pub|static|const|select|from|where|insert|into|update|delete|create|table|int|float|str|void|bool|true|false|None|nil)\b/, test: /^(?:def|fn|func|function|import|from|as|class|struct|impl|return|if|elif|else|while|for|in|try|except|catch|throw|break|continue|and|or|not|is|let|mut|pub|static|const|select|from|where|insert|into|update|delete|create|table|int|float|str|void|bool|true|false|None|nil)$/ },
      { type: 'number', regex: /\b\d+(?:\.\d+)?\b/, test: /^\d+(?:\.\d+)?$/ },
      { type: 'function', regex: /\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\()/, test: /^[a-zA-Z_$][a-zA-Z0-9_$]*$/ }
    ]
  };

  const syntaxSearches = {};
  for (const lang in syntaxRules) {
    syntaxSearches[lang] = new RegExp(
      '(' + syntaxRules[lang].map(r => r.regex.source).join(')|(') + ')',
      'g'
    );
  }

  function highlight(code, lang) {
    const rules = syntaxRules[lang];
    const search = syntaxSearches[lang];
    
    if (!rules || !search || !code) return escapeHTML(code);
    
    const tokens = [];
    // 1. Replace matched code parts with placeholders
    const placeholderCode = code.replace(search, (match) => {
      const index = tokens.length;
      tokens.push(match);
      return `\x00${index}\x00`;
    });
    
    // 2. Escape HTML special characters
    const escaped = escapeHTML(placeholderCode);
    
    // 3. Restore and wrap tokens with syntax highlight spans
    return escaped.replace(/\x00(\d+)\x00/g, (match, indexStr) => {
      const index = parseInt(indexStr, 10);
      const token = tokens[index];
      const matchedRule = rules.find(r => r.test.test(token));
      if (matchedRule) {
        const tagType = matchedRule.type === 'property' ? 'attr' : matchedRule.type;
        return `<span class="hl-${tagType}">${escapeHTML(token)}</span>`;
      }
      return escapeHTML(token);
    });
  }

  const editorLangs = {
    submitHTML: 'html',
    submitCSS: 'css',
    submitJS: 'js',
    submitGeneralCode: 'general'
  };

  function initHighlightEditor(textareaId, highlightId) {
    const textarea = document.getElementById(textareaId);
    const highlightOverlay = document.getElementById(highlightId);
    if (!textarea || !highlightOverlay) return;
    
    function updateHighlight() {
      const code = textarea.value;
      const lang = editorLangs[textareaId] || 'general';
      const highlighted = highlight(code, lang) + '\n'; // extra newline handles textarea typing bottom layout offset
      highlightOverlay.innerHTML = highlighted;
    }
    
    textarea.addEventListener('input', updateHighlight);
    
    textarea.addEventListener('scroll', () => {
      highlightOverlay.scrollTop = textarea.scrollTop;
      highlightOverlay.scrollLeft = textarea.scrollLeft;
    });
    
    // Initial run
    updateHighlight();
    
    // Expose update function to trigger manually
    textarea._updateHighlight = updateHighlight;
  }

  // Initialize Highlight Editors
  initHighlightEditor('submitHTML', 'submitHTMLHighlight');
  initHighlightEditor('submitCSS', 'submitCSSHighlight');
  initHighlightEditor('submitJS', 'submitJSHighlight');
  initHighlightEditor('submitGeneralCode', 'submitGeneralCodeHighlight');

  // --- RUN APP ---
  initTheme();
  updateUserProfile();
  navigateTo('homeView');
});
