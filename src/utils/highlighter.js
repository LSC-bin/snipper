export const escapeHTML = (str) => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

export const getLangKey = (langValue) => {
  if (langValue === 'HTML/CSS/JS') return 'html';
  if (langValue === '텍스트') return 'text';
  return 'general';
};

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

const renderIndentGuides = (html) => {
  if (!html) return '';
  const lines = html.split('\n');
  const processedLines = lines.map(line => {
    const match = line.match(/^( +)/);
    if (match) {
      const spaceCount = match[1].length;
      let guideHtml = '';
      for (let i = 0; i < spaceCount; i += 2) {
        if (i + 1 < spaceCount) {
          guideHtml += '<span class="indent-guide">  </span>';
        } else {
          guideHtml += ' ';
        }
      }
      return guideHtml + line.slice(spaceCount);
    }
    return line;
  });
  return processedLines.join('\n');
};

export const highlight = (code, lang) => {
  const rules = syntaxRules[lang];
  const search = syntaxSearches[lang];
  
  if (!rules || !search || !code) return renderIndentGuides(escapeHTML(code));
  
  const tokens = [];
  const placeholderCode = code.replace(search, (match) => {
    const index = tokens.length;
    tokens.push(match);
    return `\x00${index}\x00`;
  });
  
  const escaped = escapeHTML(placeholderCode);
  
  const restored = escaped.replace(/\x00(\d+)\x00/g, (match, indexStr) => {
    const index = parseInt(indexStr, 10);
    const token = tokens[index];
    const matchedRule = rules.find(r => r.test.test(token));
    if (matchedRule) {
      const tagType = matchedRule.type === 'property' ? 'attr' : matchedRule.type;
      return `<span class="hl-${tagType}">${escapeHTML(token)}</span>`;
    }
    return escapeHTML(token);
  });

  return renderIndentGuides(restored);
};
