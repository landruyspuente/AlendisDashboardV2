/* Alendis · sticky freemium mini-bar
   Fixed bottom bar for Freemium users: usage signal + wallet quick-upgrade CTAs.
   Reads analyses used from localStorage('alendis_analyses_used'); dismiss is per-session. */
(function () {
  var LIMIT = 2;
  var DISMISS_KEY = 'alendis.freemiumBar.dismissed';

  function used() {
    var n = parseInt(localStorage.getItem('alendis_analyses_used') || '1', 10);
    return isNaN(n) ? 1 : Math.min(n, LIMIT);
  }
  function dismissed() {
    // Landing on My Workspace (Dashboard) always re-surfaces the bar.
    if (/Dashboard\.html(?:[?#]|$)/.test(location.pathname + location.search) || /Dashboard\.html$/.test(location.href.split(/[?#]/)[0])) {
      try { sessionStorage.setItem(DISMISS_KEY, '0'); } catch (e) {}
      return false;
    }
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  var CSS = '\
body.al-fbar-on{padding-bottom:0}\
.al-fbar-on .content,.al-fbar-on .scroll-body{padding-bottom:66px!important}\
.al-fbar{position:fixed;left:0;right:0;bottom:0;z-index:9000;display:flex;align-items:center;gap:14px;padding:7px 18px 7px 20px;background:#0A0A0A;border-top:1px solid rgba(255,255,255,0.1);box-shadow:0 -8px 30px rgba(0,0,0,0.22);transform:translateY(100%);transition:transform 380ms cubic-bezier(.16,1,.3,1)}\
.al-fbar.in{transform:none}\
.al-fbar-left{display:flex;align-items:center;gap:10px;min-width:0}\
.al-fbar-ic{width:26px;height:26px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0C8ECB,#0EA5E9);color:#fff}\
.al-fbar-tx{min-width:0}\
.al-fbar-tx b{display:block;font:600 13px/1.2 "Inter",sans-serif;color:#fff}\
.al-fbar-sp{flex:1}\
.al-fbar-right{display:flex;align-items:center;gap:8px;flex-shrink:0}\
.al-fbar-plans{font:600 12.5px/1 "Inter",sans-serif;color:rgba(255,255,255,0.7);text-decoration:none;padding:8px 6px;white-space:nowrap}\
.al-fbar-plans:hover{color:#fff}\
.al-fbar-wallet{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:27px;padding:0 13px;border-radius:8px;border:none;cursor:pointer;background:#fff;color:#0A0A0A;font:600 13px/1 "Inter",sans-serif;text-decoration:none;transition:opacity 140ms}\
.al-fbar-wallet:hover{opacity:0.86}\
.al-fbar-go{display:inline-flex;align-items:center;gap:7px;height:27px;padding:0 14px;border-radius:8px;background:linear-gradient(135deg,#0C8ECB,#0EA5E9);color:#fff;font:600 12.5px/1 "Inter",sans-serif;text-decoration:none;white-space:nowrap;transition:opacity 140ms}\
.al-fbar-go:hover{opacity:0.9}\
.al-fbar-x{flex-shrink:0;width:28px;height:28px;border-radius:8px;border:none;background:transparent;color:rgba(255,255,255,0.45);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:color 140ms,background 140ms}\
.al-fbar-x:hover{color:#fff;background:rgba(255,255,255,0.08)}\
@media (max-width:820px){.al-fbar-plans{display:none}.al-fbar-go{display:none}}\
@media (max-width:560px){.al-fbar{gap:10px;padding:7px 12px}}';

  var APPLE = '<svg width="15" height="18" viewBox="0 0 15 18" fill="currentColor"><path d="M12.3 9.6c0-1.9 1.5-2.8 1.6-2.9-0.9-1.3-2.2-1.5-2.7-1.5-1.1-0.1-2.2 0.7-2.8 0.7-0.6 0-1.5-0.7-2.4-0.6-1.2 0-2.3 0.7-3 1.8-1.3 2.2-0.3 5.5 0.9 7.3 0.6 0.9 1.3 1.9 2.2 1.8 0.9 0 1.2-0.6 2.3-0.6 1.1 0 1.3 0.6 2.3 0.5 0.9 0 1.6-0.9 2.2-1.8 0.4-0.6 0.6-1.2 0.8-1.9-1.9-0.7-2.7-2.5-2.7-2.9zM10.6 3.9c0.5-0.6 0.8-1.4 0.7-2.3-0.7 0-1.6 0.5-2.1 1.1-0.5 0.5-0.9 1.4-0.7 2.2 0.8 0.1 1.6-0.4 2.1-1z"/></svg>';
  var GPAY = '<svg width="34" height="15" viewBox="0 0 42 17" fill="none"><path d="M20 8.6v4.8h-1.5V1.6h4c1 0 1.9.3 2.6 1 .7.6 1 1.4 1 2.4 0 1-.3 1.8-1 2.4-.7.7-1.5 1-2.6 1h-2.5zm0-5.6v4.2h2.6c.6 0 1.1-.2 1.5-.6.4-.4.6-.9.6-1.5 0-.6-.2-1.1-.6-1.5-.4-.4-.9-.6-1.5-.6H20z" fill="#5F6368"/><path d="M31 4.9c1.1 0 2 .3 2.6.9.6.6.9 1.4.9 2.4v4.9h-1.4v-1.1h-.1c-.6.9-1.4 1.3-2.4 1.3-.9 0-1.6-.3-2.2-.8-.6-.5-.8-1.2-.8-1.9 0-.8.3-1.5.9-1.9.6-.5 1.4-.7 2.4-.7.9 0 1.6.2 2.1.5v-.3c0-.5-.2-1-.6-1.3-.4-.4-.9-.5-1.5-.5-.8 0-1.5.4-2 1l-1.3-.8c.7-1 1.7-1.5 3-1.5zm-1.9 5.7c0 .4.2.7.5.9.3.2.7.4 1.1.4.6 0 1.1-.2 1.6-.6.5-.4.7-.9.7-1.5-.4-.3-1-.5-1.8-.5-.6 0-1 .1-1.4.4-.4.3-.5.6-.5 1z" fill="#5F6368"/><path d="M42 5.1l-5.1 11.7h-1.6l1.9-4.1-3.3-7.6h1.6l2.4 5.8h.1l2.4-5.8H42z" fill="#5F6368"/><path d="M13.6 7.6c0-.5 0-.9-.1-1.3H7v2.5h3.7c-.2.9-.6 1.6-1.4 2.1v1.7h2.3c1.3-1.2 2-3 2-5z" fill="#4285F4"/><path d="M7 14.3c1.9 0 3.5-.6 4.6-1.7l-2.3-1.7c-.6.4-1.4.7-2.3.7-1.8 0-3.3-1.2-3.8-2.8H.8v1.8C2 12.9 4.3 14.3 7 14.3z" fill="#34A853"/><path d="M3.2 8.1c-.1-.4-.2-.8-.2-1.2 0-.4.1-.8.2-1.2V3.9H.8C.3 4.8 0 5.9 0 6.9c0 1 .3 2.1.8 3l2.4-1.8z" fill="#FBBC04"/><path d="M7 2.9c1 0 1.9.4 2.6 1l2-2C10.5.7 8.9 0 7 0 4.3 0 2 1.4.8 3.9l2.4 1.8C3.7 4.1 5.2 2.9 7 2.9z" fill="#EA4335"/></svg>';

  function mount() {
    if (dismissed()) return;
    if (document.querySelector('.al-fbar')) return;
    var s = document.createElement('style'); s.id = 'al-fbar-css'; s.textContent = CSS; document.head.appendChild(s);

    var u = used();
    var remaining = LIMIT - u;
    var exhausted = remaining <= 0;
    var title = exhausted ? "You've used all free analyses" : "You're on Freemium";
    var sub = exhausted
      ? 'Upgrade to keep analyzing — unlimited uploads and full Health & Performance.'
      : u + ' of ' + LIMIT + ' free analyses used · upgrade for unlimited';

    var bar = document.createElement('div');
    bar.className = 'al-fbar';
    bar.innerHTML =
      '<div class="al-fbar-left">' +
        '<span class="al-fbar-ic"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>' +
        '<div class="al-fbar-tx"><b></b></div>' +
      '</div>' +
      '<div class="al-fbar-sp"></div>' +
      '<div class="al-fbar-right">' +
        '<a class="al-fbar-plans" href="Subscription.html">See all plans</a>' +
        '<a class="al-fbar-wallet" href="Checkout.html?plan=monthly" title="Pay with Apple Pay">' + APPLE + 'Pay</a>' +
        '<a class="al-fbar-wallet" href="Checkout.html?plan=monthly" title="Pay with Google Pay">' + GPAY + '</a>' +
        '<a class="al-fbar-go" href="Checkout.html?plan=monthly"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polygon points="12 2 15 9 22 9 16.5 13.5 18.5 21 12 16.5 5.5 21 7.5 13.5 2 9 9 9"/></svg>Go Pro · €26.90/mo</a>' +
      '</div>' +
      '<button class="al-fbar-x" aria-label="Dismiss"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg></button>';
    bar.querySelector('.al-fbar-tx b').textContent = title;
    document.body.appendChild(bar);
    document.body.classList.add('al-fbar-on');
    requestAnimationFrame(function () { bar.classList.add('in'); });

    bar.querySelector('.al-fbar-x').addEventListener('click', function () {
      bar.classList.remove('in');
      document.body.classList.remove('al-fbar-on');
      try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
      setTimeout(function () { if (bar.parentNode) bar.parentNode.removeChild(bar); }, 400);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
