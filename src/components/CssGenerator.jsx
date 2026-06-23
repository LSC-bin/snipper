import React, { useState } from 'react';

export default function CssGenerator({ showToast, isDark }) {
  const [activeGen, setActiveGen] = useState('button'); // 'button' | 'card'

  // 버튼 속성 상태
  const [btnPaddingY, setBtnPaddingY] = useState(10);
  const [btnPaddingX, setBtnPaddingX] = useState(20);
  const [btnRadius, setBtnRadius] = useState(6);
  const [btnBorderWidth, setBtnBorderWidth] = useState(1);
  const [btnFontSize, setBtnFontSize] = useState(14);
  const [btnBgColor, setBtnBgColor] = useState('#0070F3');
  const [btnTextColor, setBtnTextColor] = useState('#FFFFFF');
  const [btnBorderColor, setBtnBorderColor] = useState('#0070F3');

  // 카드 속성 상태
  const [cardWidth, setCardWidth] = useState(320);
  const [cardPadding, setCardPadding] = useState(24);
  const [cardRadius, setCardRadius] = useState(10);
  const [cardShadowBlur, setCardShadowBlur] = useState(10);
  const [cardBgColor, setCardBgColor] = useState('#FFFFFF');
  const [cardHeadingColor, setCardHeadingColor] = useState('#000000');
  const [cardBorderColor, setCardBorderColor] = useState('#EAEAEA');

  // HTML / CSS 코드 생성 도출
  let generatedHtml = '';
  let generatedCss = '';

  if (activeGen === 'button') {
    generatedHtml = `<button className="custom-btn">
  Click Action
</button>`;
    generatedCss = `.custom-btn {
  background-color: ${btnBgColor};
  color: ${btnTextColor};
  font-family: system-ui, -apple-system, sans-serif;
  font-size: ${btnFontSize}px;
  font-weight: 500;
  padding: ${btnPaddingY}px ${btnPaddingX}px;
  border: ${btnBorderWidth}px solid ${btnBorderColor};
  border-radius: ${btnRadius}px;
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
  } else {
    const shadowColor = isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.05)';
    generatedHtml = `<div className="custom-card">
  <span className="card-badge">Snippet</span>
  <h3>Custom Info Card</h3>
  <p>Customize the size and style of this card component using the sliders on the left.</p>
  <a href="#">Read More &rarr;</a>
</div>`;
    generatedCss = `.custom-card {
  background-color: ${cardBgColor};
  border: 1px solid ${cardBorderColor};
  border-radius: ${cardRadius}px;
  padding: ${cardPadding}px;
  max-width: ${cardWidth}px;
  box-shadow: 0 ${(cardShadowBlur / 2)}px ${cardShadowBlur}px ${shadowColor};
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
  color: ${cardHeadingColor};
  font-size: 18px;
}

.custom-card p {
  margin: 0 0 20px 0;
  color: ${cardHeadingColor}CC;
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
  }

  const handleCopyCode = (code, type) => {
    navigator.clipboard.writeText(code).then(() => {
      showToast(`${type} code copied to clipboard!`);
    });
  };

  const handleColorTextChange = (val, setter) => {
    if (/^#[0-9A-F]{6}$/i.test(val) || val === '') {
      setter(val.toUpperCase());
    }
  };

  return (
    <div className="generator-layout">
      {/* Controls Column */}
      <div className="generator-controls-card">
        <div className="generator-tabs">
          <button 
            className={`gen-tab-btn ${activeGen === 'button' ? 'active' : ''}`}
            onClick={() => setActiveGen('button')}
          >
            Button Generator
          </button>
          <button 
            className={`gen-tab-btn ${activeGen === 'card' ? 'active' : ''}`}
            onClick={() => setActiveGen('card')}
          >
            Card Generator
          </button>
        </div>

        {/* Button Controls */}
        {activeGen === 'button' && (
          <div className="controls-section" id="btnControls">
            <div className="control-group">
              <div className="control-label-row">
                <span>Padding Y</span>
                <span className="control-val">{btnPaddingY}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="4" 
                max="24" 
                value={btnPaddingY}
                onChange={(e) => setBtnPaddingY(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Padding X</span>
                <span className="control-val">{btnPaddingX}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="8" 
                max="48" 
                value={btnPaddingX}
                onChange={(e) => setBtnPaddingX(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Border Radius</span>
                <span className="control-val">{btnRadius}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="0" 
                max="32" 
                value={btnRadius}
                onChange={(e) => setBtnRadius(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Border Width</span>
                <span className="control-val">{btnBorderWidth}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="0" 
                max="6" 
                value={btnBorderWidth}
                onChange={(e) => setBtnBorderWidth(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Font Size</span>
                <span className="control-val">{btnFontSize}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="11" 
                max="24" 
                value={btnFontSize}
                onChange={(e) => setBtnFontSize(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Background Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={btnBgColor}
                  onChange={(e) => setBtnBgColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={btnBgColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setBtnBgColor)}
                />
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Text Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={btnTextColor}
                  onChange={(e) => setBtnTextColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={btnTextColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setBtnTextColor)}
                />
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Border Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={btnBorderColor}
                  onChange={(e) => setBtnBorderColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={btnBorderColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setBtnBorderColor)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Card Controls */}
        {activeGen === 'card' && (
          <div className="controls-section" id="cardControls">
            <div className="control-group">
              <div className="control-label-row">
                <span>Card Width</span>
                <span className="control-val">{cardWidth}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="260" 
                max="480" 
                value={cardWidth}
                onChange={(e) => setCardWidth(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Padding</span>
                <span className="control-val">{cardPadding}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="12" 
                max="48" 
                value={cardPadding}
                onChange={(e) => setCardPadding(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Border Radius</span>
                <span className="control-val">{cardRadius}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="0" 
                max="32" 
                value={cardRadius}
                onChange={(e) => setCardRadius(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Shadow Blur</span>
                <span className="control-val">{cardShadowBlur}px</span>
              </div>
              <input 
                type="range" 
                className="control-slider" 
                min="0" 
                max="40" 
                value={cardShadowBlur}
                onChange={(e) => setCardShadowBlur(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Background Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={cardBgColor}
                  onChange={(e) => setCardBgColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={cardBgColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setCardBgColor)}
                />
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Heading Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={cardHeadingColor}
                  onChange={(e) => setCardHeadingColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={cardHeadingColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setCardHeadingColor)}
                />
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span>Border Color</span>
              </div>
              <div className="control-color-row">
                <input 
                  type="color" 
                  className="control-color-picker" 
                  value={cardBorderColor}
                  onChange={(e) => setCardBorderColor(e.target.value.toUpperCase())}
                />
                <input 
                  type="text" 
                  className="form-input color-text-input" 
                  value={cardBorderColor}
                  onChange={(e) => handleColorTextChange(e.target.value, setCardBorderColor)}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview Column */}
      <div className="generator-preview-panel">
        <div className="visual-preview-box" style={{ minHeight: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {activeGen === 'button' ? (
            <button 
              className="btn-royal" 
              style={{ 
                display: 'inline-flex',
                padding: `${btnPaddingY}px ${btnPaddingX}px`,
                borderRadius: `${btnRadius}px`,
                border: `${btnBorderWidth}px solid ${btnBorderColor}`,
                fontSize: `${btnFontSize}px`,
                backgroundColor: btnBgColor,
                color: btnTextColor
              }}
            >
              Custom Button
            </button>
          ) : (
            <div 
              className="info-card" 
              style={{ 
                display: 'block',
                width: `${cardWidth}px`,
                padding: `${cardPadding}px`,
                borderRadius: `${cardRadius}px`,
                backgroundColor: cardBgColor,
                border: `1px solid ${cardBorderColor}`,
                boxShadow: `0 ${(cardShadowBlur / 2)}px ${cardShadowBlur}px ${isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.05)'}`
              }}
            >
              <span className="card-badge" style={{ backgroundColor: 'rgba(0, 112, 243, 0.1)', color: 'var(--accent-primary)' }}>
                Snippet
              </span>
              <h3 className="card-title" style={{ color: cardHeadingColor, margin: '0 0 8px 0', fontSize: '18px' }}>
                Custom Info Card
              </h3>
              <p className="card-text" style={{ color: cardHeadingColor + 'CC', marginBottom: '20px', fontSize: '14px', lineHeight: 1.5 }}>
                Customize the design elements of this card in real-time using the sliders and color pickers on the left.
              </p>
              <a href="#" className="card-link" style={{ color: 'var(--accent-primary)', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}>
                Read More &rarr;
              </a>
            </div>
          )}
        </div>

        {/* Code Outputs */}
        <div className="code-output-card">
          <div className="code-output-header">
            <span className="code-output-title">HTML Output</span>
            <button className="btn-copy-code" onClick={() => handleCopyCode(generatedHtml, 'HTML')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Copy HTML
            </button>
          </div>
          <pre className="code-output-pre">{generatedHtml}</pre>
        </div>

        <div className="code-output-card">
          <div className="code-output-header">
            <span className="code-output-title">CSS Output</span>
            <button className="btn-copy-code" onClick={() => handleCopyCode(generatedCss, 'CSS')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Copy CSS
            </button>
          </div>
          <pre className="code-output-pre">{generatedCss}</pre>
        </div>
      </div>
    </div>
  );
}
