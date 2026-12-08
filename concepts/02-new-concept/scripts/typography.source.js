import { typographNodes } from './typography-rules.js';

(() => {
  const excluded = 'script,style,noscript,textarea,input,select,option,pre,code,kbd,samp,svg,math,[contenteditable]:not([contenteditable="false"]),[data-no-typography],[lang]:not([lang|="ru"]),[aria-hidden="true"],[role="status"],.ui-illustration,.hero-scene,.agent-panel,.design-stage,.practice-ui,.wave-word,.wave-letter';
  const blocks = new Set(['ADDRESS','ARTICLE','ASIDE','BLOCKQUOTE','BR','BUTTON','DD','DETAILS','DIV','DL','DT','FIELDSET','FIGCAPTION','FIGURE','FOOTER','FORM','H1','H2','H3','H4','H5','H6','HEADER','HR','LABEL','LI','MAIN','NAV','OL','P','SECTION','SUMMARY','TABLE','TD','TH','TR','UL']);
  const eligible = element => element && !element.closest(excluded);

  function apply(root) {
    if (!eligible(root)) return;
    let run = [];
    const flush = () => { if (run.length) typographNodes(run); run = []; };
    const visit = element => {
      for (const child of element.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) { run.push(child); continue; }
        if (child.nodeType !== Node.ELEMENT_NODE) continue;
        if (!eligible(child)) { flush(); continue; }
        if (blocks.has(child.tagName)) { flush(); visit(child); flush(); }
        else visit(child);
      }
    };
    visit(root);
    flush();
  }

  apply(document.body);
  // New copy also gets the same rules. Idempotent edits settle without a loop.
  const observer = new MutationObserver(records => {
    const roots = new Set();
    for (const record of records) {
      const element = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      if (!eligible(element)) continue;
      roots.add(element.closest('p,h1,h2,h3,h4,h5,h6,li,dt,dd,label,summary,button') || element);
    }
    roots.forEach(apply);
  });
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
})();
