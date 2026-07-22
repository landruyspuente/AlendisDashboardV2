/* Alendis · lightweight toast system
   - alendisToast({type,title,msg,action,href}) shows a toast now
   - queue({...}) stashes a toast in localStorage; the next page drains it on load
   Types: 'info' | 'success' | 'warn'  */
(function () {
  var CSS = '\
.al-toast-wrap{position:fixed;top:16px;right:16px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:360px}\
.al-toast{pointer-events:auto;display:flex;gap:12px;align-items:flex-start;background:#0A0A0A;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:14px 14px 14px 15px;box-shadow:0 16px 40px rgba(0,0,0,0.28);transform:translateX(120%);opacity:0;transition:transform 320ms cubic-bezier(.16,1,.3,1),opacity 320ms}\
.al-toast.in{transform:none;opacity:1}\
.al-toast.out{transform:translateX(120%);opacity:0}\
.al-toast-ic{width:30px;height:30px;border-radius:9px;flex-shrink:0;display:flex;align-items:center;justify-content:center}\
.al-toast-ic.info{background:rgba(14,165,233,0.16);color:#5DC2F1}\
.al-toast-ic.success{background:rgba(34,197,94,0.16);color:#4ADE80}\
.al-toast-ic.warn{background:rgba(245,158,11,0.16);color:#FBBF24}\
.al-toast-main{flex:1;min-width:0;padding-top:1px}\
.al-toast-title{font:600 13.5px/1.35 "Inter",sans-serif;color:#fff}\
.al-toast-msg{font:400 12.5px/1.45 "Inter",sans-serif;color:rgba(255,255,255,0.62);margin-top:2px}\
.al-toast-action{display:inline-block;margin-top:8px;font:600 12px/1 "Inter",sans-serif;color:#5DC2F1;text-decoration:none}\
.al-toast-action:hover{text-decoration:underline}\
.al-toast-x{flex-shrink:0;width:22px;height:22px;border-radius:50%;border:none;background:transparent;color:rgba(255,255,255,0.4);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:color 120ms,background 120ms}\
.al-toast-x:hover{color:#fff;background:rgba(255,255,255,0.08)}';

  var ICONS = {
    info: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>',
    success: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    warn: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'
  };

  function ensureWrap() {
    var w = document.querySelector('.al-toast-wrap');
    if (!w) { w = document.createElement('div'); w.className = 'al-toast-wrap'; document.body.appendChild(w); }
    if (!document.getElementById('al-toast-css')) {
      var s = document.createElement('style'); s.id = 'al-toast-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    return w;
  }

  function show(o) {
    o = o || {};
    var type = o.type || 'info';
    var wrap = ensureWrap();
    var el = document.createElement('div');
    el.className = 'al-toast';
    el.innerHTML =
      '<span class="al-toast-ic ' + type + '">' + (ICONS[type] || ICONS.info) + '</span>' +
      '<div class="al-toast-main">' +
        '<div class="al-toast-title"></div>' +
        (o.msg ? '<div class="al-toast-msg"></div>' : '') +
        (o.action && o.href ? '<a class="al-toast-action" href="' + o.href + '"></a>' : '') +
      '</div>' +
      '<button class="al-toast-x" aria-label="Dismiss"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg></button>';
    el.querySelector('.al-toast-title').textContent = o.title || '';
    if (o.msg) el.querySelector('.al-toast-msg').textContent = o.msg;
    if (o.action && o.href) el.querySelector('.al-toast-action').textContent = o.action;
    wrap.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });

    var timer;
    function dismiss() {
      if (!el.parentNode) return;
      el.classList.remove('in'); el.classList.add('out');
      clearTimeout(timer);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 340);
    }
    el.querySelector('.al-toast-x').addEventListener('click', dismiss);
    if (o.duration !== 0) timer = setTimeout(dismiss, o.duration || 6000);
    return dismiss;
  }

  window.alendisToast = show;
  window.alendisToast.queue = function (o) {
    try { localStorage.setItem('alendis.toast', JSON.stringify(o)); } catch (e) {}
  };

  function drain() {
    var raw;
    try { raw = localStorage.getItem('alendis.toast'); } catch (e) { return; }
    if (raw) {
      try { localStorage.removeItem('alendis.toast'); } catch (e) {}
      try { show(JSON.parse(raw)); } catch (e) {}
    }
    checkPending();
  }

  /* A backgrounded analysis "finishes" after readyAt; any page the user is on
     when that happens surfaces a success toast (once), mimicking the email. */
  function checkPending() {
    var raw;
    try { raw = localStorage.getItem('alendis.pendingAnalysis'); } catch (e) { return; }
    if (!raw) return;
    var rec; try { rec = JSON.parse(raw); } catch (e) { try { localStorage.removeItem('alendis.pendingAnalysis'); } catch (e2) {} return; }
    function fire() {
      try { localStorage.removeItem('alendis.pendingAnalysis'); } catch (e) {}
      show({
        type: 'success',
        title: 'Analysis ready',
        msg: '“' + (rec.name || 'Your session') + '” is done. We just emailed you a summary.',
        action: 'View results →',
        href: 'VideoAnalysis.html',
        duration: 9000
      });
    }
    var wait = (rec.readyAt || 0) - Date.now();
    if (wait <= 0) fire();
    else setTimeout(fire, Math.min(wait, 600000));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', drain);
  else drain();
})();
