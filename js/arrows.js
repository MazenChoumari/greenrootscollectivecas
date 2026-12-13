/* Replaces typed arrow characters with one consistent, fine-line arrow icon. */
(() => {
  const P = {
    '↗': 'M7 17L17 7M8.5 7H17v8.5', '↘': 'M7 7l10 10M17 8.5V17H8.5', '↓': 'M12 5v14M6.5 13.5L12 19l5.5-5.5',
    '↑': 'M12 19V5M6.5 10.5L12 5l5.5 5.5', '→': 'M5 12h14M13.5 6.5L19 12l-5.5 5.5', '←': 'M19 12H5M10.5 6.5L5 12l5.5 5.5'
  };
  const re = /[↗↘↓↑→←]/;
  const icon = (g) => {
    const s = document.createElement('span');
    s.className = 'ar';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<svg viewBox="0 0 24 24" focusable="false"><path d="${P[g]}"/></svg>`;
    return s;
  };
  const walk = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => re.test(n.nodeValue) && !n.parentElement.closest('script,style,.ar,textarea') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/([↗↘↓↑→←])/).forEach((part) => {
        if (!part) return;
        frag.appendChild(P[part] ? icon(part) : document.createTextNode(part));
      });
      n.replaceWith(frag);
    });
  };
  let t = 0;
  const run = () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => { obs.disconnect(); walk(document.body); obs.observe(document.body, { childList: true, subtree: true }); }); };
  const obs = new MutationObserver(run);
  walk(document.body);
  obs.observe(document.body, { childList: true, subtree: true });
})();
