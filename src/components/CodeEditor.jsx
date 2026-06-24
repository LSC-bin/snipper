import React, { useRef, useEffect } from 'react';
import { highlight } from '../utils/highlighter';

export default function CodeEditor({
  value = '',
  onChange,
  lang = 'general',
  placeholder = '',
  required = false,
  className = '',
  style = {}
}) {
  const textareaRef = useRef(null);
  const highlightOverlayRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const handleScroll = () => {
    if (textareaRef.current) {
      const scrollTop = textareaRef.current.scrollTop;
      if (highlightOverlayRef.current) {
        highlightOverlayRef.current.scrollTop = scrollTop;
        highlightOverlayRef.current.scrollLeft = textareaRef.current.scrollLeft;
      }
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop = scrollTop;
      }
    }
  };

  const handleKeyDown = (e) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const val = textarea.value;

    // 1. Tab Indentation & Shift+Tab Outdent
    if (e.key === 'Tab') {
      e.preventDefault();
      let newVal = '';
      let newCursor = start;

      if (e.shiftKey) {
        const beforeCursor = val.substring(0, start);
        const lineStart = beforeCursor.lastIndexOf('\n') + 1;
        const currentLine = val.substring(lineStart, start);

        if (currentLine.startsWith('  ')) {
          newVal = val.substring(0, lineStart) + currentLine.substring(2) + val.substring(start);
          newCursor = Math.max(lineStart, start - 2);
        } else if (currentLine.startsWith(' ')) {
          newVal = val.substring(0, lineStart) + currentLine.substring(1) + val.substring(start);
          newCursor = Math.max(lineStart, start - 1);
        } else {
          return;
        }
      } else {
        newVal = val.substring(0, start) + '  ' + val.substring(end);
        newCursor = start + 2;
      }

      onChange(newVal);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = newCursor;
      }, 0);
      return;
    }

    // 2. Overtype closing characters
    const closingChars = ['}', ']', ')', '"', "'", '`'];
    if (closingChars.includes(e.key)) {
      if (start === end && val.substring(start, start + 1) === e.key) {
        e.preventDefault();
        const newCursor = start + 1;
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = newCursor;
        }, 0);
        return;
      }
    }

    // 3. HTML Tag Auto-closing
    if (e.key === '>') {
      if (start === end) {
        const beforeCursor = val.substring(0, start);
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
                  const newVal = val.substring(0, start) + '>' + closingTag + val.substring(start);
                  onChange(newVal);
                  setTimeout(() => {
                    textarea.selectionStart = textarea.selectionEnd = start + 1;
                  }, 0);
                  return;
                }
              }
            }
          }
        }
      }
    }

    // 4. Auto-closing brackets / quotes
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
      const openChar = e.key;
      const closeChar = pairs[openChar];
      let newVal = '';
      let newStart = start;
      let newEnd = end;

      if (start !== end) {
        newVal = val.substring(0, start) + openChar + val.substring(start, end) + closeChar + val.substring(end);
        newStart = start + 1;
        newEnd = end + 1;
      } else {
        newVal = val.substring(0, start) + openChar + closeChar + val.substring(end);
        newStart = newEnd = start + 1;
      }

      onChange(newVal);
      setTimeout(() => {
        textarea.selectionStart = newStart;
        textarea.selectionEnd = newEnd;
      }, 0);
      return;
    }

    // 5. Auto-indent on Enter
    if (e.key === 'Enter') {
      const beforeCursor = val.substring(0, start);
      const lines = beforeCursor.split('\n');
      const currentLine = lines[lines.length - 1];

      const match = currentLine.match(/^([ \t]*)/);
      let indent = match ? match[1] : '';

      const charBefore = beforeCursor.trim().slice(-1);
      let extraIndent = '';
      if (charBefore === '{' || charBefore === '[' || charBefore === '(' || charBefore === ':') {
        extraIndent = '  ';
      }

      const charAfter = val.substring(start, start + 1);
      const isBetweenPair = (charBefore === '{' && charAfter === '}') || 
                            (charBefore === '[' && charAfter === ']') || 
                            (charBefore === '(' && charAfter === ')');

      if (isBetweenPair) {
        e.preventDefault();
        const newVal = val.substring(0, start) + '\n' + indent + extraIndent + '\n' + indent + val.substring(start);
        const newCursor = start + 1 + indent.length + extraIndent.length;
        onChange(newVal);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = newCursor;
        }, 0);
        return;
      } else if (indent || extraIndent) {
        e.preventDefault();
        const newVal = val.substring(0, start) + '\n' + indent + extraIndent + val.substring(start);
        const newCursor = start + 1 + indent.length + extraIndent.length;
        onChange(newVal);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = newCursor;
        }, 0);
        return;
      }
    }

    // 6. Backspace deletion of matching pairs
    if (e.key === 'Backspace') {
      if (start === end && start > 0) {
        const charBefore = val.substring(start - 1, start);
        const charAfter = val.substring(start, start + 1);

        const isPair = (charBefore === '{' && charAfter === '}') || 
                       (charBefore === '[' && charAfter === ']') || 
                       (charBefore === '(' && charAfter === ')') || 
                       (charBefore === '"' && charAfter === '"') || 
                       (charBefore === "'" && charAfter === "'") || 
                       (charBefore === '`' && charAfter === '`');

        if (isPair) {
          e.preventDefault();
          const newVal = val.substring(0, start - 1) + val.substring(start + 1);
          onChange(newVal);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 1;
          }, 0);
          return;
        }
      }
    }
  };

  useEffect(() => {
    // Sync scroll when value changes
    handleScroll();
  }, [value]);

  const highlightedHtml = highlight(value, lang) + '\n';

  const linesCount = value.split('\n').length || 1;

  return (
    <div className="editor-container" style={style}>
      <div 
        ref={lineNumbersRef}
        className="line-numbers-sidebar"
        aria-hidden="true"
      >
        {Array.from({ length: linesCount }, (_, i) => (
          <div key={i} className="line-number-item">{i + 1}</div>
        ))}
      </div>
      <pre 
        ref={highlightOverlayRef}
        className="highlight-overlay" 
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />
      <textarea
        ref={textareaRef}
        className={`form-textarea code-editor-field ${className}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}
