(function () {
  // Extremely small pinyin mapping for demo; for production, replace with a full mapping.
  const basicMap = {
    '你': 'nǐ', '好': 'hǎo', '吗': 'ma', '我': 'wǒ', '是': 'shì', '的': 'de', '不': 'bù', '了': 'le', '在': 'zài',
  };

  function charToPinyin(ch) {
    if (/[a-zA-Z0-9]/.test(ch)) return ch;
    if (/\s/.test(ch)) return ch;
    return basicMap[ch] || ch;
  }

  function toPinyin(text) {
    if (!text) return '';
    return Array.from(text).map(charToPinyin).join('');
  }

  window.NCC_PINYIN = { toPinyin };
})();


