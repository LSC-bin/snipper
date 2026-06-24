import React, { useState, useEffect } from 'react';
import CodeEditor from './CodeEditor';

export default function CssGenerator({ showToast, isDark, onShare }) {
  const [activeGen, setActiveGen] = useState('button'); // 'button' | 'card' | 'input' | 'badge'
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Editable HTML, CSS & JS states
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');

  // Key to force re-mount the preview wrapper DOM on HTML change (clears old listeners)
  const [previewKey, setPreviewKey] = useState(0);

  // =========================================================================
  // Button State Variables
  // =========================================================================
  const [btnPaddingY, setBtnPaddingY] = useState(10);
  const [btnPaddingX, setBtnPaddingX] = useState(20);
  const [btnRadius, setBtnRadius] = useState(6);
  const [btnBorderWidth, setBtnBorderWidth] = useState(1);
  const [btnFontSize, setBtnFontSize] = useState(14);
  const [btnBgColor, setBtnBgColor] = useState('#0070F3');
  const [btnTextColor, setBtnTextColor] = useState('#FFFFFF');
  const [btnBorderColor, setBtnBorderColor] = useState('#0070F3');
  const [btnHoverY, setBtnHoverY] = useState(-2);
  const [btnHoverShadow, setBtnHoverShadow] = useState(8);
  const [btnActiveY, setBtnActiveY] = useState(1);
  const [btnHasShadow, setBtnHasShadow] = useState(true);

  // =========================================================================
  // Card State Variables
  // =========================================================================
  const [cardWidth, setCardWidth] = useState(320);
  const [cardPadding, setCardPadding] = useState(24);
  const [cardRadius, setCardRadius] = useState(10);
  const [cardShadowBlur, setCardShadowBlur] = useState(12);
  const [cardBgColor, setCardBgColor] = useState('#FFFFFF');
  const [cardHeadingColor, setCardHeadingColor] = useState('#000000');
  const [cardTextColor, setCardTextColor] = useState('#666666');
  const [cardBorderColor, setCardBorderColor] = useState('#EAEAEA');
  const [cardHoverLift, setCardHoverLift] = useState(-4);

  // =========================================================================
  // Input State Variables
  // =========================================================================
  const [inputHeight, setInputHeight] = useState(40);
  const [inputPaddingX, setInputPaddingX] = useState(12);
  const [inputRadius, setInputRadius] = useState(6);
  const [inputBgColor, setInputBgColor] = useState('#FAFAFA');
  const [inputTextColor, setInputTextColor] = useState('#000000');
  const [inputBorderColor, setInputBorderColor] = useState('#EAEAEA');
  const [inputFocusBorderColor, setInputFocusBorderColor] = useState('#0070F3');
  const [inputFocusShadow, setInputFocusShadow] = useState(4);
  const [inputPlaceholderColor, setInputPlaceholderColor] = useState('#888888');

  // =========================================================================
  // Badge State Variables
  // =========================================================================
  const [badgePaddingY, setBadgePaddingY] = useState(4);
  const [badgePaddingX, setBadgePaddingX] = useState(10);
  const [badgeRadius, setBadgeRadius] = useState(9999);
  const [badgeFontSize, setBadgeFontSize] = useState(12);
  const [badgeBgColor, setBadgeBgColor] = useState('#E1F5FE');
  const [badgeTextColor, setBadgeTextColor] = useState('#0288D1');
  const [badgeBorderColor, setBadgeBorderColor] = useState('#E1F5FE');
  const [badgeBorderWidth, setBadgeBorderWidth] = useState(0);

  // Sync state values when theme switches
  useEffect(() => {
    if (isDark) {
      if (cardBgColor === '#FFFFFF') setCardBgColor('#111111');
      if (cardHeadingColor === '#000000') setCardHeadingColor('#FFFFFF');
      if (cardTextColor === '#666666') setCardTextColor('#888888');
      if (cardBorderColor === '#EAEAEA') setCardBorderColor('#333333');
      if (inputBgColor === '#FAFAFA') setInputBgColor('#0A0A0A');
      if (inputTextColor === '#000000') setInputTextColor('#FFFFFF');
      if (inputBorderColor === '#EAEAEA') setInputBorderColor('#333333');
    } else {
      if (cardBgColor === '#111111') setCardBgColor('#FFFFFF');
      if (cardHeadingColor === '#FFFFFF') setCardHeadingColor('#000000');
      if (cardTextColor === '#888888') setCardTextColor('#666666');
      if (cardBorderColor === '#333333') setCardBorderColor('#EAEAEA');
      if (inputBgColor === '#0A0A0A') setInputBgColor('#FAFAFA');
      if (inputTextColor === '#FFFFFF') setInputTextColor('#000000');
      if (inputBorderColor === '#333333') setInputBorderColor('#EAEAEA');
    }
  }, [isDark]);

  // =========================================================================
  // Presets Handlers
  // =========================================================================
  const applyPreset = (type, presetName) => {
    setIsCustomMode(false);
    if (type === 'button') {
      switch (presetName) {
        case 'vercel':
          setBtnBgColor('#000000');
          setBtnTextColor('#FFFFFF');
          setBtnBorderColor('#000000');
          setBtnBorderWidth(1);
          setBtnRadius(6);
          setBtnFontSize(14);
          setBtnPaddingY(10);
          setBtnPaddingX(18);
          setBtnHoverY(-2);
          setBtnHoverShadow(6);
          setBtnActiveY(0);
          setBtnHasShadow(true);
          break;
        case 'glass':
          setBtnBgColor('rgba(255, 255, 255, 0.08)');
          setBtnTextColor(isDark ? '#FFFFFF' : '#000000');
          setBtnBorderColor('rgba(128, 128, 128, 0.25)');
          setBtnBorderWidth(1);
          setBtnRadius(10);
          setBtnFontSize(14);
          setBtnPaddingY(10);
          setBtnPaddingX(20);
          setBtnHoverY(-1);
          setBtnHoverShadow(4);
          setBtnActiveY(1);
          setBtnHasShadow(false);
          break;
        case 'brutalist':
          setBtnBgColor('#FACC15'); // Yellow-400
          setBtnTextColor('#000000');
          setBtnBorderColor('#000000');
          setBtnBorderWidth(2);
          setBtnRadius(0);
          setBtnFontSize(15);
          setBtnPaddingY(12);
          setBtnPaddingX(22);
          setBtnHoverY(-3);
          setBtnHoverShadow(0);
          setBtnActiveY(1);
          setBtnHasShadow(true);
          break;
        case 'minimal':
          setBtnBgColor('transparent');
          setBtnTextColor(isDark ? '#FFFFFF' : '#000000');
          setBtnBorderColor(isDark ? '#FFFFFF' : '#000000');
          setBtnBorderWidth(1.5);
          setBtnRadius(9999);
          setBtnFontSize(13);
          setBtnPaddingY(8);
          setBtnPaddingX(16);
          setBtnHoverY(0);
          setBtnHoverShadow(0);
          setBtnActiveY(1);
          setBtnHasShadow(false);
          break;
        default:
          break;
      }
    } else if (type === 'card') {
      switch (presetName) {
        case 'modern':
          setCardBgColor(isDark ? '#0A0A0A' : '#FFFFFF');
          setCardBorderColor(isDark ? '#222222' : '#EAEAEA');
          setCardRadius(12);
          setCardPadding(24);
          setCardShadowBlur(20);
          setCardHeadingColor(isDark ? '#FFFFFF' : '#000000');
          setCardTextColor(isDark ? '#888888' : '#666666');
          setCardHoverLift(-6);
          break;
        case 'vercel':
          setCardBgColor(isDark ? '#000000' : '#FFFFFF');
          setCardBorderColor(isDark ? '#333333' : '#EAEAEA');
          setCardRadius(6);
          setCardPadding(20);
          setCardShadowBlur(0);
          setCardHeadingColor(isDark ? '#FFFFFF' : '#000000');
          setCardTextColor(isDark ? '#888888' : '#666666');
          setCardHoverLift(0);
          break;
        case 'brutalist':
          setCardBgColor('#FFFFFF');
          setCardBorderColor('#000000');
          setCardRadius(0);
          setCardPadding(24);
          setCardShadowBlur(0);
          setCardHeadingColor('#000000');
          setCardTextColor('#333333');
          setCardHoverLift(-4);
          break;
        case 'glass':
          setCardBgColor('rgba(255, 255, 255, 0.05)');
          setCardBorderColor('rgba(128, 128, 128, 0.2)');
          setCardRadius(16);
          setCardPadding(28);
          setCardShadowBlur(15);
          setCardHeadingColor(isDark ? '#FFFFFF' : '#000000');
          setCardTextColor(isDark ? '#BBBBBB' : '#555555');
          setCardHoverLift(-2);
          break;
        default:
          break;
      }
    } else if (type === 'input') {
      switch (presetName) {
        case 'vercel':
          setInputBgColor(isDark ? '#0A0A0A' : '#FAFAFA');
          setInputBorderColor(isDark ? '#222222' : '#EAEAEA');
          setInputRadius(6);
          setInputHeight(40);
          setInputPaddingX(12);
          setInputTextColor(isDark ? '#FFFFFF' : '#000000');
          setInputPlaceholderColor('#888888');
          setInputFocusBorderColor('#000000');
          setInputFocusShadow(0);
          break;
        case 'glass':
          setInputBgColor('rgba(255, 255, 255, 0.04)');
          setInputBorderColor('rgba(128, 128, 128, 0.2)');
          setInputRadius(10);
          setInputHeight(44);
          setInputPaddingX(16);
          setInputTextColor(isDark ? '#FFFFFF' : '#000000');
          setInputPlaceholderColor('#777777');
          setInputFocusBorderColor('#0070F3');
          setInputFocusShadow(6);
          break;
        case 'brutalist':
          setInputBgColor('#FFFFFF');
          setInputBorderColor('#000000');
          setInputRadius(0);
          setInputHeight(44);
          setInputPaddingX(14);
          setInputTextColor('#000000');
          setInputPlaceholderColor('#555555');
          setInputFocusBorderColor('#FACC15');
          setInputFocusShadow(0);
          break;
        case 'minimal':
          setInputBgColor('transparent');
          setInputBorderColor('transparent');
          setInputRadius(0);
          setInputHeight(36);
          setInputPaddingX(4);
          setInputTextColor(isDark ? '#FFFFFF' : '#000000');
          setInputPlaceholderColor('#888888');
          setInputFocusBorderColor('var(--accent-primary)');
          setInputFocusShadow(0);
          break;
        default:
          break;
      }
    } else if (type === 'badge') {
      switch (presetName) {
        case 'soft':
          setBadgeBgColor(isDark ? 'rgba(2, 136, 209, 0.15)' : '#E1F5FE');
          setBadgeTextColor(isDark ? '#29B6F6' : '#0288D1');
          setBadgeBorderColor(isDark ? 'rgba(2, 136, 209, 0.2)' : '#E1F5FE');
          setBadgeBorderWidth(0);
          setBadgeRadius(9999);
          setBadgeFontSize(11);
          setBadgePaddingY(3);
          setBadgePaddingX(9);
          break;
        case 'solid':
          setBadgeBgColor('#000000');
          setBadgeTextColor('#FFFFFF');
          setBadgeBorderColor('#000000');
          setBadgeBorderWidth(0);
          setBadgeRadius(4);
          setBadgeFontSize(11);
          setBadgePaddingY(3);
          setBadgePaddingX(8);
          break;
        case 'outline':
          setBadgeBgColor('transparent');
          setBadgeTextColor(isDark ? '#FFFFFF' : '#000000');
          setBadgeBorderColor(isDark ? '#FFFFFF' : '#000000');
          setBadgeBorderWidth(1);
          setBadgeRadius(9999);
          setBadgeFontSize(11);
          setBadgePaddingY(3);
          setBadgePaddingX(9);
          break;
        case 'brutalist':
          setBadgeBgColor('#FACC15');
          setBadgeTextColor('#000000');
          setBadgeBorderColor('#000000');
          setBadgeBorderWidth(1.5);
          setBadgeRadius(0);
          setBadgeFontSize(12);
          setBadgePaddingY(4);
          setBadgePaddingX(10);
          break;
        default:
          break;
      }
    }
  };

  // Helper function to update slider values and automatically drop custom code mode
  const updateSlider = (setter, val) => {
    setter(val);
    setIsCustomMode(false);
  };

  // =========================================================================
  // Generate HTML, CSS & JS templates (Only runs in Slider Mode)
  // =========================================================================
  useEffect(() => {
    if (isCustomMode) return;
    if (activeGen === 'button') {
      const shadowStyle = btnHasShadow
        ? (btnHoverShadow === 0 
            ? `box-shadow: 4px 4px 0px 0px #000000;` 
            : `box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);`)
        : 'box-shadow: none;';
        
      const hoverShadowStyle = btnHasShadow
        ? (btnHoverShadow === 0 
            ? `box-shadow: 2px 2px 0px 0px #000000;` 
            : `box-shadow: 0 ${Math.abs(btnHoverY) * 2}px ${btnHoverShadow}px rgba(0,0,0,0.15);`)
        : 'box-shadow: none;';

      const css = `.custom-btn {
  background-color: ${btnBgColor};
  color: ${btnTextColor};
  font-family: system-ui, -apple-system, sans-serif;
  font-size: ${btnFontSize}px;
  font-weight: 600;
  padding: ${btnPaddingY}px ${btnPaddingX}px;
  border: ${btnBorderWidth}px solid ${btnBorderColor};
  border-radius: ${btnRadius}px;
  ${shadowStyle}
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
}

.custom-btn:hover {
  transform: translateY(${btnHoverY}px);
  ${hoverShadowStyle}
}

.custom-btn:active {
  transform: translateY(${btnActiveY}px);
  box-shadow: none;
}`;
      setCssCode(css);
      setHtmlCode(`<button class="custom-btn">\n  Click Action\n</button>`);
      setJsCode(`// Ripple effect & click scaler
const btn = document.querySelector('.custom-btn');
if (btn) {
  btn.addEventListener('click', () => {
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      btn.style.transform = 'none';
    }, 150);
  });
}`);
    }
  }, [
    isCustomMode,
    activeGen,
    btnPaddingY,
    btnPaddingX,
    btnRadius,
    btnBorderWidth,
    btnFontSize,
    btnBgColor,
    btnTextColor,
    btnBorderColor,
    btnHoverY,
    btnHoverShadow,
    btnActiveY,
    btnHasShadow
  ]);

  useEffect(() => {
    if (isCustomMode) return;
    if (activeGen === 'card') {
      const shadowVal = cardShadowBlur === 0
        ? (cardBorderColor === '#000000' ? `box-shadow: 6px 6px 0px 0px #000000;` : `box-shadow: none;`)
        : `box-shadow: 0 ${(cardShadowBlur / 2)}px ${cardShadowBlur}px ${isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.05)'};`;

      const hoverShadowVal = cardShadowBlur === 0
        ? (cardBorderColor === '#000000' ? `box-shadow: 2px 2px 0px 0px #000000;` : `box-shadow: none;`)
        : `box-shadow: 0 ${Math.abs(cardHoverLift) * 2}px ${cardShadowBlur * 1.5}px ${isDark ? 'rgba(0, 0, 0, 0.65)' : 'rgba(0, 0, 0, 0.08)'};`;

      const css = `.custom-card {
  background-color: ${cardBgColor};
  border: 1px solid ${cardBorderColor};
  border-radius: ${cardRadius}px;
  padding: ${cardPadding}px;
  max-width: ${cardWidth}px;
  ${shadowVal}
  font-family: system-ui, -apple-system, sans-serif;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.custom-card:hover {
  transform: translateY(${cardHoverLift}px);
  ${hoverShadowVal}
}

.card-badge {
  display: inline-block;
  background-color: ${isDark ? 'rgba(0, 112, 243, 0.15)' : 'rgba(0, 112, 243, 0.08)'};
  color: #0070f3;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  margin-bottom: 12px;
  text-transform: uppercase;
  transition: transform 0.2s ease;
}

.custom-card h3 {
  margin: 0 0 8px 0;
  color: ${cardHeadingColor};
  font-size: 18px;
  font-weight: 700;
}

.custom-card p {
  margin: 0 0 20px 0;
  color: ${cardTextColor};
  font-size: 14px;
  line-height: 1.6;
}

.custom-card a {
  font-size: 14px;
  font-weight: 600;
  color: #0070f3;
  text-decoration: none;
}

.custom-card a:hover {
  text-decoration: underline;
}`;
      setCssCode(css);
      setHtmlCode(`<div class="custom-card">\n  <span class="card-badge">Snippet</span>\n  <h3>Custom Info Card</h3>\n  <p>Customize the design elements of this card in real-time using the CSS builder.</p>\n  <a href="#">Read More &rarr;</a>\n</div>`);
      setJsCode(`// Log card click action
const card = document.querySelector('.custom-card');
if (card) {
  card.addEventListener('click', () => {
    console.log('Info card clicked!');
    // Briefly flash the badge
    const badge = card.querySelector('.card-badge');
    if (badge) {
      badge.style.transform = 'scale(1.1)';
      setTimeout(() => {
        badge.style.transform = 'none';
      }, 200);
    }
  });
}`);
    }
  }, [
    isCustomMode,
    activeGen,
    cardWidth,
    cardPadding,
    cardRadius,
    cardShadowBlur,
    cardBgColor,
    cardHeadingColor,
    cardTextColor,
    cardBorderColor,
    cardHoverLift,
    isDark
  ]);

  useEffect(() => {
    if (isCustomMode) return;
    if (activeGen === 'input') {
      const isMinimal = inputBorderColor === 'transparent';
      const borderCode = isMinimal
        ? `border: none;\n  border-bottom: 2px solid ${isDark ? '#333333' : '#EAEAEA'};`
        : `border: 1.5px solid ${inputBorderColor};`;

      const focusBorderCode = isMinimal
        ? `border-bottom-color: ${inputFocusBorderColor};`
        : `border-color: ${inputFocusBorderColor};`;

      const shadowSpread = inputFocusShadow > 0
        ? `box-shadow: 0 0 0 ${inputFocusShadow}px ${inputFocusBorderColor}25;`
        : 'box-shadow: none;';

      const css = `.custom-input {
  background-color: ${inputBgColor};
  color: ${inputTextColor};
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 14px;
  height: ${inputHeight}px;
  padding: 0 ${inputPaddingX}px;
  border-radius: ${inputRadius}px;
  ${borderCode}
  outline: none;
  width: 100%;
  max-width: 280px;
  transition: all 0.15s ease;
  box-sizing: border-box;
}

.custom-input::placeholder {
  color: ${inputPlaceholderColor};
}

.custom-input:focus {
  ${focusBorderCode}
  ${shadowSpread}
}`;
      setCssCode(css);
      setHtmlCode(`<input type="text" class="custom-input" placeholder="Interactive focus input..." />`);
      setJsCode(`// Focus and input logger
const input = document.querySelector('.custom-input');
if (input) {
  input.addEventListener('focus', () => {
    input.placeholder = 'Type something...';
  });
  input.addEventListener('blur', () => {
    input.placeholder = 'Interactive focus input...';
  });
}`);
    }
  }, [
    isCustomMode,
    activeGen,
    inputHeight,
    inputPaddingX,
    inputRadius,
    inputBgColor,
    inputTextColor,
    inputBorderColor,
    inputFocusBorderColor,
    inputFocusShadow,
    inputPlaceholderColor,
    isDark
  ]);

  useEffect(() => {
    if (isCustomMode) return;
    if (activeGen === 'badge') {
      const css = `.custom-badge {
  background-color: ${badgeBgColor};
  color: ${badgeTextColor};
  font-family: system-ui, -apple-system, sans-serif;
  font-size: ${badgeFontSize}px;
  font-weight: 600;
  padding: ${badgePaddingY}px ${badgePaddingX}px;
  border: ${badgeBorderWidth}px solid ${badgeBorderColor};
  border-radius: ${badgeRadius}px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  transition: transform 0.2s ease, background-color 0.2s ease;
}`;
      setCssCode(css);
      setHtmlCode(`<span class="custom-badge">\n  Status Tag\n</span>`);
      setJsCode(`// Click to toggle status color
const badge = document.querySelector('.custom-badge');
if (badge) {
  badge.addEventListener('click', () => {
    badge.style.transform = 'scale(1.05)';
    badge.style.backgroundColor = '#10B981';
    badge.style.color = '#FFFFFF';
    setTimeout(() => {
      badge.style.transform = 'none';
      badge.style.backgroundColor = '';
      badge.style.color = '';
    }, 800);
  });
}`);
    }
  }, [
    isCustomMode,
    activeGen,
    badgePaddingY,
    badgePaddingX,
    badgeRadius,
    badgeFontSize,
    badgeBgColor,
    badgeTextColor,
    badgeBorderColor,
    badgeBorderWidth
  ]);

  // =========================================================================
  // Scoping, DOM rendering, and Sandboxed execution
  // =========================================================================

  // Scope CSS to only style elements inside .visual-preview-wrapper
  const scopeCssCode = (css) => {
    if (!css) return '';
    return css.replace(/([^\r\n,{}]+)(?=\s*\{)/g, (match) => {
      if (match.trim().startsWith('@') || match.trim().match(/^(from|to|\d+%)/)) {
        return match;
      }
      return match
        .split(',')
        .map(selector => {
          const trimmed = selector.trim();
          if (!trimmed) return '';
          if (trimmed === 'body' || trimmed === 'html') {
            return '.visual-preview-wrapper';
          }
          return `.visual-preview-wrapper ${trimmed}`;
        })
        .join(', ');
    });
  };

  // Re-mount visual preview wrapper DOM when HTML content edits happen (cleans event listeners)
  useEffect(() => {
    setPreviewKey(prev => prev + 1);
  }, [htmlCode]);

  // Safely execute the user's Javascript scoped to the visual-preview-wrapper
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!jsCode) return;
      try {
        const wrapper = document.querySelector('.visual-preview-wrapper');
        if (!wrapper) return;
        
        // Scope queries to the visual preview wrapper DOM
        const scopedQuerySelector = (selector) => wrapper.querySelector(selector);
        const scopedQuerySelectorAll = (selector) => wrapper.querySelectorAll(selector);
        
        const runScript = new Function(
          'document',
          'querySelector',
          'querySelectorAll',
          `try {
            ${jsCode}
          } catch (err) {
            console.error("Playground JS Error:", err);
          }`
        );
        
        runScript(
          {
            ...document,
            querySelector: scopedQuerySelector,
            querySelectorAll: scopedQuerySelectorAll
          },
          scopedQuerySelector,
          scopedQuerySelectorAll
        );
      } catch (err) {
        console.error("Playground JS compilation error:", err);
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [previewKey, jsCode]);

  // Handlers for editors
  const handleHtmlChange = (newVal) => {
    setIsCustomMode(true);
    setHtmlCode(newVal);
  };

  const handleCssChange = (newVal) => {
    setIsCustomMode(true);
    setCssCode(newVal);
  };

  const handleJsChange = (newVal) => {
    setIsCustomMode(true);
    setJsCode(newVal);
  };

  const handleResetToSliderMode = () => {
    setIsCustomMode(false);
  };

  const handleCopyCode = (code, type) => {
    navigator.clipboard.writeText(code).then(() => {
      showToast(`${type} code copied to clipboard!`);
    });
  };

  const handleColorTextChange = (val, setter) => {
    setter(val);
  };

  const handleShareToSnipper = () => {
    if (onShare) {
      onShare({
        activeTab: 'snippet',
        category: 'Code Share',
        title: `Custom ${activeGen.charAt(0).toUpperCase() + activeGen.slice(1)} Component`,
        language: 'HTML/CSS/JS',
        html: htmlCode,
        css: cssCode,
        js: jsCode
      });
      showToast('Component templates loaded! Opening post creator...');
    }
  };

  const previewCss = scopeCssCode(cssCode);
  const previewHtml = htmlCode;

  return (
    <div className="generator-layout-grid">
      {/* 1. Left Column: Visual Preview (sticky-top) & Settings Sidebar */}
      <div className="generator-settings-sidebar-wrapper" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
        
        {/* Visual Preview Box (On the left!) */}
        <div className="visual-playground-card" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', backgroundColor: 'var(--bg-primary)' }}>
          <div className="playground-header" style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Visual Preview</span>
              <span className={`mode-badge ${isCustomMode ? 'custom' : 'slider'}`} style={{
                fontSize: '9px',
                padding: '2px 8px',
                borderRadius: '9999px',
                fontWeight: '700',
                backgroundColor: isCustomMode ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                color: isCustomMode ? '#F59E0B' : '#10B981',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                {isCustomMode ? 'Custom Code' : 'Slider Mode'}
              </span>
            </div>
            
            {isCustomMode && (
              <button 
                type="button" 
                onClick={handleResetToSliderMode} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--accent-primary)', 
                  fontSize: '11px', 
                  fontWeight: '600', 
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 2v6h6M21.5 22v-6h-6"/><path d="M22 11.5A10 10 0 0 0 9.5 2.8L2.5 8m0 4.5a10 10 0 0 0 12.5 8.7l7-5.2"/></svg>
                Reset to Sliders
              </button>
            )}
          </div>

          <div className="visual-preview-box" style={{ 
            backgroundColor: 'var(--bg-secondary)', 
            backgroundImage: isDark ? 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)' : 'radial-gradient(rgba(0,0,0,0.03) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            minHeight: '260px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Inject dynamic styles scoped for the previewed element */}
            <style dangerouslySetInnerHTML={{ __html: previewCss }} />
            
            {/* Render custom edited HTML dynamically */}
            <div 
              key={previewKey}
              className="visual-preview-wrapper"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        </div>

        {/* Sliders Panel (with absolute blur lock overlay if in custom mode) */}
        <div style={{ position: 'relative' }}>
          {isCustomMode && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: isDark ? 'rgba(10, 10, 10, 0.7)' : 'rgba(255, 255, 255, 0.7)',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              padding: '20px',
              textAlign: 'center',
              backdropFilter: 'blur(3px)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '16px 20px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                maxWidth: '280px'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Custom Code Mode Active</span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  Sliders are disabled because you have edited the code directly.
                </span>
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={handleResetToSliderMode}
                  style={{ 
                    fontSize: '11px', 
                    padding: '6px 12px', 
                    height: 'auto',
                    backgroundColor: 'var(--accent-primary)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Reset to Sliders
                </button>
              </div>
            </div>
          )}

          <div className="generator-settings-sidebar" style={{ maxHeight: '55vh' }}>
            {/* Component Selector */}
            <div className="settings-section">
              <label className="section-title">Component Type</label>
              <div className="component-selector-pill-row">
                {['button', 'card', 'input', 'badge'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`component-pill-btn ${activeGen === type ? 'active' : ''}`}
                    onClick={() => {
                      setActiveGen(type);
                      setIsCustomMode(false);
                    }}
                  >
                    {type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Preset Selectors */}
            <div className="settings-section">
              <label className="section-title">Style Presets</label>
              <div className="preset-chip-row">
                <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'vercel')}>Vercel</button>
                <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'glass')}>Glassmorphism</button>
                <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'brutalist')}>Brutalism</button>
                {activeGen === 'button' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'minimal')}>Minimalist</button>
                )}
                {activeGen === 'card' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'modern')}>Drop Shadow</button>
                )}
                {activeGen === 'input' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'minimal')}>Bottom Border</button>
                )}
                {activeGen === 'badge' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'soft')}>Soft Alert</button>
                )}
                {activeGen === 'badge' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'solid')}>Solid Dark</button>
                )}
                {activeGen === 'badge' && (
                  <button type="button" className="preset-chip" onClick={() => applyPreset(activeGen, 'outline')}>Outline</button>
                )}
              </div>
            </div>

            {/* Slider and Color Pickers */}
            <div className="settings-section controls-scroll-box">
              <label className="section-title">Design Parameters</label>
              
              {/* Button Parameters */}
              {activeGen === 'button' && (
                <div className="controls-group">
                  <div className="param-slider-row">
                    <div className="param-label">Padding Vertical <span>{btnPaddingY}px</span></div>
                    <input type="range" min="4" max="24" value={btnPaddingY} onChange={e => updateSlider(setBtnPaddingY, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Padding Horizontal <span>{btnPaddingX}px</span></div>
                    <input type="range" min="8" max="48" value={btnPaddingX} onChange={e => updateSlider(setBtnPaddingX, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Radius <span>{btnRadius}px</span></div>
                    <input type="range" min="0" max="32" value={btnRadius} onChange={e => updateSlider(setBtnRadius, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Width <span>{btnBorderWidth}px</span></div>
                    <input type="range" min="0" max="6" value={btnBorderWidth} onChange={e => updateSlider(setBtnBorderWidth, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Font Size <span>{btnFontSize}px</span></div>
                    <input type="range" min="11" max="24" value={btnFontSize} onChange={e => updateSlider(setBtnFontSize, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Hover Lift Y <span>{btnHoverY}px</span></div>
                    <input type="range" min="-10" max="0" value={btnHoverY} onChange={e => updateSlider(setBtnHoverY, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Hover Shadow Blur <span>{btnHoverShadow}px</span></div>
                    <input type="range" min="0" max="24" value={btnHoverShadow} onChange={e => updateSlider(setBtnHoverShadow, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0' }}>
                    <span className="param-label" style={{ margin: 0 }}>Enable Shadows</span>
                    <input type="checkbox" checked={btnHasShadow} onChange={e => updateSlider(setBtnHasShadow, e.target.checked)} style={{ cursor: 'pointer' }} />
                  </div>
                  <div className="color-field-row">
                    <div className="color-field">
                      <label>Background</label>
                      <div className="picker-container">
                        <input type="color" value={btnBgColor.startsWith('#') ? btnBgColor : '#000000'} onChange={e => updateSlider(setBtnBgColor, e.target.value.toUpperCase())} />
                        <input type="text" value={btnBgColor} onChange={e => handleColorTextChange(e.target.value, setBtnBgColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Text Color</label>
                      <div className="picker-container">
                        <input type="color" value={btnTextColor.startsWith('#') ? btnTextColor : '#ffffff'} onChange={e => updateSlider(setBtnTextColor, e.target.value.toUpperCase())} />
                        <input type="text" value={btnTextColor} onChange={e => handleColorTextChange(e.target.value, setBtnTextColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Border Color</label>
                      <div className="picker-container">
                        <input type="color" value={btnBorderColor.startsWith('#') ? btnBorderColor : '#000000'} onChange={e => updateSlider(setBtnBorderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={btnBorderColor} onChange={e => handleColorTextChange(e.target.value, setBtnBorderColor)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Card Parameters */}
              {activeGen === 'card' && (
                <div className="controls-group">
                  <div className="param-slider-row">
                    <div className="param-label">Card Width <span>{cardWidth}px</span></div>
                    <input type="range" min="200" max="480" value={cardWidth} onChange={e => updateSlider(setCardWidth, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Inner Padding <span>{cardPadding}px</span></div>
                    <input type="range" min="12" max="48" value={cardPadding} onChange={e => updateSlider(setCardPadding, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Radius <span>{cardRadius}px</span></div>
                    <input type="range" min="0" max="32" value={cardRadius} onChange={e => updateSlider(setCardRadius, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Shadow Blur <span>{cardShadowBlur}px</span></div>
                    <input type="range" min="0" max="40" value={cardShadowBlur} onChange={e => updateSlider(setCardShadowBlur, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Hover Lift Y <span>{cardHoverLift}px</span></div>
                    <input type="range" min="-12" max="0" value={cardHoverLift} onChange={e => updateSlider(setCardHoverLift, parseInt(e.target.value))} />
                  </div>
                  <div className="color-field-row">
                    <div className="color-field">
                      <label>Background</label>
                      <div className="picker-container">
                        <input type="color" value={cardBgColor.startsWith('#') ? cardBgColor : '#ffffff'} onChange={e => updateSlider(setCardBgColor, e.target.value.toUpperCase())} />
                        <input type="text" value={cardBgColor} onChange={e => handleColorTextChange(e.target.value, setCardBgColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Title Color</label>
                      <div className="picker-container">
                        <input type="color" value={cardHeadingColor.startsWith('#') ? cardHeadingColor : '#000000'} onChange={e => updateSlider(setCardHeadingColor, e.target.value.toUpperCase())} />
                        <input type="text" value={cardHeadingColor} onChange={e => handleColorTextChange(e.target.value, setCardHeadingColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Body Color</label>
                      <div className="picker-container">
                        <input type="color" value={cardTextColor.startsWith('#') ? cardTextColor : '#666666'} onChange={e => updateSlider(setCardTextColor, e.target.value.toUpperCase())} />
                        <input type="text" value={cardTextColor} onChange={e => handleColorTextChange(e.target.value, setCardTextColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Border Color</label>
                      <div className="picker-container">
                        <input type="color" value={cardBorderColor.startsWith('#') ? cardBorderColor : '#eaeaea'} onChange={e => updateSlider(setCardBorderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={cardBorderColor} onChange={e => handleColorTextChange(e.target.value, setCardBorderColor)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Input Parameters */}
              {activeGen === 'input' && (
                <div className="controls-group">
                  <div className="param-slider-row">
                    <div className="param-label">Input Height <span>{inputHeight}px</span></div>
                    <input type="range" min="32" max="56" value={inputHeight} onChange={e => updateSlider(setInputHeight, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Padding X <span>{inputPaddingX}px</span></div>
                    <input type="range" min="8" max="24" value={inputPaddingX} onChange={e => updateSlider(setInputPaddingX, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Radius <span>{inputRadius}px</span></div>
                    <input type="range" min="0" max="24" value={inputRadius} onChange={e => updateSlider(setInputRadius, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Focus Glow <span>{inputFocusShadow}px</span></div>
                    <input type="range" min="0" max="10" value={inputFocusShadow} onChange={e => updateSlider(setInputFocusShadow, parseInt(e.target.value))} />
                  </div>
                  <div className="color-field-row">
                    <div className="color-field">
                      <label>Background</label>
                      <div className="picker-container">
                        <input type="color" value={inputBgColor.startsWith('#') ? inputBgColor : '#fafafa'} onChange={e => updateSlider(setInputBgColor, e.target.value.toUpperCase())} />
                        <input type="text" value={inputBgColor} onChange={e => handleColorTextChange(e.target.value, setInputBgColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Text Color</label>
                      <div className="picker-container">
                        <input type="color" value={inputTextColor.startsWith('#') ? inputTextColor : '#000000'} onChange={e => updateSlider(setInputTextColor, e.target.value.toUpperCase())} />
                        <input type="text" value={inputTextColor} onChange={e => handleColorTextChange(e.target.value, setInputTextColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Border Color</label>
                      <div className="picker-container">
                        <input type="color" value={inputBorderColor.startsWith('#') ? inputBorderColor : '#eaeaea'} onChange={e => updateSlider(setInputBorderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={inputBorderColor} onChange={e => handleColorTextChange(e.target.value, setInputBorderColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Focus Outline</label>
                      <div className="picker-container">
                        <input type="color" value={inputFocusBorderColor.startsWith('#') ? inputFocusBorderColor : '#0070f3'} onChange={e => updateSlider(setInputFocusBorderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={inputFocusBorderColor} onChange={e => handleColorTextChange(e.target.value, setInputFocusBorderColor)} />
                      </div>
                    </div>
                    <div className="color-field" style={{ gridColumn: 'span 2' }}>
                      <label>Placeholder Color</label>
                      <div className="picker-container">
                        <input type="color" value={inputPlaceholderColor.startsWith('#') ? inputPlaceholderColor : '#888888'} onChange={e => updateSlider(setInputPlaceholderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={inputPlaceholderColor} onChange={e => handleColorTextChange(e.target.value, setInputPlaceholderColor)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Badge Parameters */}
              {activeGen === 'badge' && (
                <div className="controls-group">
                  <div className="param-slider-row">
                    <div className="param-label">Padding Y <span>{badgePaddingY}px</span></div>
                    <input type="range" min="1" max="12" value={badgePaddingY} onChange={e => updateSlider(setBadgePaddingY, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Padding X <span>{badgePaddingX}px</span></div>
                    <input type="range" min="4" max="24" value={badgePaddingX} onChange={e => updateSlider(setBadgePaddingX, parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Radius <span>{badgeRadius === 9999 ? 'Pill' : `${badgeRadius}px`}</span></div>
                    <input type="range" min="0" max="32" value={badgeRadius === 9999 ? 32 : badgeRadius} onChange={e => updateSlider(setBadgeRadius, e.target.value === 32 ? 9999 : parseInt(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Border Width <span>{badgeBorderWidth}px</span></div>
                    <input type="range" min="0" max="4" step="0.5" value={badgeBorderWidth} onChange={e => updateSlider(setBadgeBorderWidth, parseFloat(e.target.value))} />
                  </div>
                  <div className="param-slider-row">
                    <div className="param-label">Font Size <span>{badgeFontSize}px</span></div>
                    <input type="range" min="9" max="18" value={badgeFontSize} onChange={e => updateSlider(setBadgeFontSize, parseInt(e.target.value))} />
                  </div>
                  <div className="color-field-row">
                    <div className="color-field">
                      <label>Background</label>
                      <div className="picker-container">
                        <input type="color" value={badgeBgColor.startsWith('#') ? badgeBgColor : '#e1f5fe'} onChange={e => updateSlider(setBadgeBgColor, e.target.value.toUpperCase())} />
                        <input type="text" value={badgeBgColor} onChange={e => handleColorTextChange(e.target.value, setBadgeBgColor)} />
                      </div>
                    </div>
                    <div className="color-field">
                      <label>Text Color</label>
                      <div className="picker-container">
                        <input type="color" value={badgeTextColor.startsWith('#') ? badgeTextColor : '#0288d1'} onChange={e => updateSlider(setBadgeTextColor, e.target.value.toUpperCase())} />
                        <input type="text" value={badgeTextColor} onChange={e => handleColorTextChange(e.target.value, setBadgeTextColor)} />
                      </div>
                    </div>
                    <div className="color-field" style={{ gridColumn: 'span 2' }}>
                      <label>Border Color</label>
                      <div className="picker-container">
                        <input type="color" value={badgeBorderColor.startsWith('#') ? badgeBorderColor : '#0288d1'} onChange={e => updateSlider(setBadgeBorderColor, e.target.value.toUpperCase())} />
                        <input type="text" value={badgeBorderColor} onChange={e => handleColorTextChange(e.target.value, setBadgeBorderColor)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Right Column: Stacked Editors */}
      <div className="generator-main-playground" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Share Button Row (Stretches across the editors container) */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            type="button" 
            className="btn-primary share-snippet-btn" 
            onClick={handleShareToSnipper} 
            style={{ 
              fontSize: '11px', 
              fontWeight: 600, 
              padding: '8px 16px', 
              height: '36px', 
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--accent-primary)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              width: '100%',
              justifyContent: 'center'
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
            Share custom design to Snipper Feed
          </button>
        </div>

        <div className="editors-stack">
          {/* HTML Editor */}
          <div className="code-output-card">
            <div className="code-output-header">
              <span className="code-output-title">HTML Editor (Directly Editable)</span>
              <button className="btn-copy-code" onClick={() => handleCopyCode(htmlCode, 'HTML')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                Copy HTML
              </button>
            </div>
            <div style={{ position: 'relative', height: '140px', backgroundColor: 'var(--vscode-editor-bg)' }}>
              <CodeEditor 
                value={htmlCode} 
                onChange={handleHtmlChange} 
                lang="html" 
                placeholder="Write custom HTML here..."
              />
            </div>
          </div>

          {/* CSS Editor */}
          <div className="code-output-card">
            <div className="code-output-header">
              <span className="code-output-title">CSS Editor (Directly Editable)</span>
              <button className="btn-copy-code" onClick={() => handleCopyCode(cssCode, 'CSS')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                Copy CSS
              </button>
            </div>
            <div style={{ position: 'relative', height: '280px', backgroundColor: 'var(--vscode-editor-bg)' }}>
              <CodeEditor 
                value={cssCode} 
                onChange={handleCssChange} 
                lang="css" 
                placeholder="Write custom CSS here..."
              />
            </div>
          </div>

          {/* JS Editor */}
          <div className="code-output-card">
            <div className="code-output-header">
              <span className="code-output-title">JS Editor (Directly Editable)</span>
              <button className="btn-copy-code" onClick={() => handleCopyCode(jsCode, 'JavaScript')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                Copy JS
              </button>
            </div>
            <div style={{ position: 'relative', height: '180px', backgroundColor: 'var(--vscode-editor-bg)' }}>
              <CodeEditor 
                value={jsCode} 
                onChange={handleJsChange} 
                lang="js" 
                placeholder="Write custom JavaScript logic here..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
