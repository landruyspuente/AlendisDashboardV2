/* Alendis demo plan toggle — hardcoded Freemium/Pro switch.
   Sets body[data-plan]; CSS classes .fm-only / .pro-only do the work.
   DEMO ARTIFACT: remove this file + its <script> tag to ship. */
(function(){
  var KEY = 'alendis-plan';
  function get(){ try { return localStorage.getItem(KEY) === 'pro' ? 'pro' : 'freemium'; } catch(e){ return 'freemium'; } }
  function set(p){ try { localStorage.setItem(KEY, p); } catch(e){} apply(p); }
  function apply(p){
    document.body.setAttribute('data-plan', p);
    var t = document.getElementById('al-plan-toggle');
    if (t) t.setAttribute('data-plan', p);
    // Keep freemium chrome copy honest in Pro state.
    document.querySelectorAll('.su-plan-badge').forEach(function(b){
      var tx = b.lastChild;
      if (tx && tx.nodeType === 3) tx.nodeValue = (p === 'pro') ? 'Pro plan' : 'Freemium plan';
    });
    document.dispatchEvent(new CustomEvent('alendis:planchange', { detail:{ plan:p } }));
    document.querySelectorAll('.locked-content').forEach(function(c){
      if (p === 'pro') c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll('.sb-role').forEach(function(r){
      if (/freemium/i.test(r.textContent) || /pro plan/i.test(r.textContent)) r.textContent = (p === 'pro') ? 'Pro plan' : 'Freemium plan';
    });
  }

  var css = '\
[data-plan="pro"] .fm-only{display:none!important}\
[data-plan="freemium"] .pro-only{display:none!important}\
[data-plan="pro"] .usage-widget,[data-plan="pro"] .al-fbar,[data-plan="pro"] .analysis-tab-lock,[data-plan="pro"] .analysis-tab-pro{display:none!important}\
[data-plan="pro"] .stride-data-gate .finding-data-row,[data-plan="pro"] .stride-data-gate .finding-bullet,[data-plan="pro"] .stride-data-gate .hc-chart,[data-plan="pro"] .stride-data-gate .rcs-glance-grid{filter:none!important;-webkit-filter:none!important;pointer-events:auto!important;user-select:auto!important}\
[data-plan="pro"] .stride-data-gate-overlay,[data-plan="pro"] .rider-teaser,[data-plan="pro"] .upgrade-banner,[data-plan="pro"] .nudge-inline{display:none!important}\
[data-plan="pro"] .vod-player-bg{filter:none!important;-webkit-filter:none!important;transform:none!important}\
[data-plan="pro"] .seg-gate-content{filter:none!important;-webkit-filter:none!important;pointer-events:auto!important;user-select:auto!important}\
[data-plan="pro"] .locked-content{filter:none!important;-webkit-filter:none!important;pointer-events:auto!important;user-select:auto!important}\
[data-plan="pro"] .locked-overlay{display:none!important}\
[data-plan="pro"] .locked-wrap{overflow:visible}\
[data-plan="pro"] .su-plan-badge{background:linear-gradient(135deg,var(--pro-500,#2563EB),var(--pro-400,#3B82F6))!important;color:#fff!important}\
#al-plan-toggle{display:flex;align-items:center;gap:8px;margin:10px 0 2px;padding:6px 7px 6px 10px;border-radius:9999px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);font-family:var(--font-sans,Inter,sans-serif);user-select:none}\
#al-plan-toggle.floating{position:fixed;left:18px;bottom:18px;z-index:9998;background:#1F1F1F;box-shadow:0 8px 24px rgba(0,0,0,0.28)}\
#al-plan-toggle .apt-demo{font:700 8.5px/1 var(--font-sans,Inter,sans-serif);letter-spacing:1.1px;color:rgba(255,255,255,0.42);border:1px solid rgba(255,255,255,0.18);border-radius:4px;padding:3px 4px}\
#al-plan-toggle .apt-lbl{display:none;font:600 10px/1 var(--font-sans,Inter,sans-serif);letter-spacing:0.9px;text-transform:uppercase;color:rgba(255,255,255,0.45)}\
#al-plan-toggle .apt-seg{display:flex;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.07)}\
#al-plan-toggle .apt-btn{border:0;cursor:pointer;background:transparent;color:rgba(255,255,255,0.5);font:600 10.5px/1 var(--font-sans,Inter,sans-serif);padding:6px 10px;border-radius:9999px;transition:background 120ms,color 120ms}\
#al-plan-toggle .apt-seg{flex:1}\
#al-plan-toggle .apt-btn{flex:1}\
#al-plan-toggle .apt-btn:hover{color:#fff}\
#al-plan-toggle[data-plan="freemium"] .apt-btn[data-v="freemium"]{background:#fff;color:#111}\
#al-plan-toggle[data-plan="pro"] .apt-btn[data-v="pro"]{background:linear-gradient(135deg,var(--pro-500,#0EA5E9),var(--pro-400,#5DC2F1));color:#fff}\
@media print{#al-plan-toggle{display:none}}';

  function mount(){
    if (document.getElementById('al-plan-toggle')) return;
    var s = document.createElement('style'); s.id = 'al-plan-css'; s.textContent = css;
    document.head.appendChild(s);
    var el = document.createElement('div');
    el.id = 'al-plan-toggle';
    el.innerHTML = '<span class="apt-demo">DEMO</span><span class="apt-lbl">Plan</span>'
      + '<span class="apt-seg"><button class="apt-btn" data-v="freemium">Freemium</button>'
      + '<button class="apt-btn" data-v="pro">Pro</button></span>';
    el.addEventListener('click', function(e){
      var b = e.target.closest('.apt-btn'); if (b) set(b.dataset.v);
    });
    var host = document.querySelector('.sidebar-bottom') || document.querySelector('.sidebar');
    if (host) host.appendChild(el); else { el.classList.add('floating'); document.body.appendChild(el); }
    apply(get());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  // Paint plan attribute as early as possible to avoid a flash of the wrong state.
  if (document.body) document.body.setAttribute('data-plan', get());
})();
