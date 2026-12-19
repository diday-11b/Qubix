/* Canvas text reads the same resolved CSS tokens as DOM text. No font literals here. */
(function (global) {
  'use strict';
  function canvasFont(size, element = document.documentElement) {
    if (!Number.isFinite(size) || size <= 0) throw new RangeError('Font size must be positive.');
    const styles = getComputedStyle(element);
    const language = element.closest?.('[lang]')?.getAttribute('lang') || document.documentElement.lang;
    const family = styles.getPropertyValue(language === 'km' ? '--font-khmer' : '--font-primary').trim();
    if (!family) throw new Error('Load the shared Qubix typography stylesheet before drawing text.');
    return '400 ' + size + 'px ' + family;
  }
  function ready(element = document.documentElement) {
    if (!document.fonts?.load) return Promise.resolve();
    const styles = getComputedStyle(element);
    return Promise.all([
      document.fonts.load('400 16px ' + styles.getPropertyValue('--font-primary').trim(), 'Qubix'),
      document.fonts.load('400 16px ' + styles.getPropertyValue('--font-khmer').trim(), 'ខ្មែរ')
    ]);
  }
  global.QBTypography = Object.freeze({ canvasFont, ready });
})(window);

