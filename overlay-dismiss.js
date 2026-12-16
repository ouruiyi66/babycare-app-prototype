
// Close only the active overlay; the underlying route remains unchanged until
// its closing animation has finished.
const definitions = {
  'monitor-sleep-confirm': ['19:13579','19:13580','monitor-detail','center'],
  'monitor-record-confirm': ['105:78214','105:78216','monitor-detail','center'],
  'monitor-privacy-select': ['1:6970','1:6971','monitor-detail','bottom'],
  'monitor-album-date': ['100:70683','31:41606','monitor-album','bottom'],
  'monitor-report-info': ['25:23405',null,'monitor-report','center'],
  'monitor-event-date': ['97:53482','97:53483','monitor-events','bottom'],
  'monitor-event-filter': ['97:53742',null,'monitor-events','bottom'],
  'monitor-control': ['97:43270','97:43219','monitor-detail','bottom'],
  'scene-condition-sheet': ['94:28736','94:28737','scene-named','bottom'],
  'scene-action-sheet': ['.channel-dim','94:28851','scene-condition','bottom'],
  'seat-buckle-alert': ['.seat-dim','.seat-dialog','seat-detail','center'],
  'seat-leg-alert': ['.seat-dim','.seat-dialog','seat-detail','center'],
  'seat-welcome-prompt': ['52:23664','52:23665','seat-welcome','center'],
  'assistant-09': ['152:61283','152:61284','assistant-08','bottom'],
  'assistant-21': ['131:42015','131:42016','assistant-20','center'],
};
const byId = (root, id) => !id ? null : id.startsWith('.') ? root.querySelector(id) : root.querySelector(`[data-node-id="${id}"]`);
export function hasOverlayMotion(route){return Boolean(definitions[route]);}
export function animateOverlayEntry(page,route){
  const def=definitions[route];if(!def||!page||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const backdrop=byId(page,def[0]),panel=byId(page,def[1]);
  if(route==='monitor-privacy-select'){
    const options={duration:320,easing:'cubic-bezier(.2,.8,.25,1)'};
    if(backdrop)backdrop.animate([{opacity:0},{opacity:getComputedStyle(backdrop).opacity}],options);
    panel?.animate([{translate:'0 100%'},{translate:'0 0'}],options);
    return;
  }
  const options={duration:250,easing:'cubic-bezier(.2,.7,.25,1)'};
  backdrop?.animate([{opacity:0},{opacity:1}],options);
  panel?.animate(def[3]==='center'?[{opacity:0,scale:'.97'},{opacity:1,scale:'1'}]:[{translate:'0 28px',opacity:0},{translate:'0 0',opacity:1}],options);
}
function closeMotion(page, backdrop, panel, direction, done) {
  if (page.dataset.closingOverlay) return;
  page.dataset.closingOverlay = 'true';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { delete page.dataset.closingOverlay; done(); return; }
  const options = {duration:220,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'};
  const animations = [];
  if (backdrop) animations.push(backdrop.animate([{opacity:1},{opacity:0}], options));
  if (panel) animations.push(panel.animate(direction === 'center' ? [{opacity:1,scale:'1'},{opacity:0,scale:'.96'}] : [{translate:'0 0',opacity:1},{translate:'0 28px',opacity:0}], options));
  Promise.all(animations.map(a => a.finished.catch(() => {}))).then(() => {
    delete page.dataset.closingOverlay;
    if (!page.hidden) done();
    animations.forEach(a => a.cancel());
  });
}
export function mountOverlayDismiss(getAssistantSidebarOrigin) {
  const phone = document.querySelector('#phone');
  let currentRoute = location.hash.slice(1), priorRoute = '';
  window.addEventListener('hashchange', () => { priorRoute = currentRoute; currentRoute = location.hash.slice(1); });
  const profileShades = {
    'profile-63209':'169:63219', 'profile-63961':'169:63997', 'profile-63229':'169:63239',
    'profile-63372':'169:63386', 'profile-63906':'169:63942', 'profile-63249':'169:63259',
    'profile-63431':'169:63445', 'profile-63261':'169:63271', 'profile-63399':'169:63413',
    'profile-63463':'169:63477', 'profile-63295':'169:63307',
  };
  phone.addEventListener('click', event => {
    const page = event.target.closest('.screen');
    if (!page || page.hidden) return;
    if (page.dataset.closingOverlay) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    const timer = event.target.closest('.monitor-timer-dialog:not([hidden])');
    if (timer) {
      const shade = byId(timer,'99:66860');
      if (shade && (event.target === shade || shade.contains(event.target))) {
        event.preventDefault(); event.stopImmediatePropagation();
        closeMotion(page, shade, byId(timer,'99:66861'), 'bottom', () => { timer.hidden = true; });
      }
      return;
    }
    if (['assistant-19','assistant-22'].includes(page.id)) {
      const shade = page.querySelector('.assistant-sidebar-dim');
      if (shade && (event.target === shade || shade.contains(event.target))) {
        event.preventDefault(); event.stopImmediatePropagation(); location.hash = getAssistantSidebarOrigin();
      }
      return;
    }
    if (['monitor-music','monitor-music-playing','monitor-music-single','monitor-music-timer','monitor-music-timed'].includes(page.id)) {
      const shade = page.querySelector('.monitor-scroll [class~="bg-[#00000080]"]');
      if (shade && (event.target === shade || shade.contains(event.target))) {
        event.preventDefault(); event.stopImmediatePropagation();
        closeMotion(page, shade, page.querySelector('[data-name="浮层面板"]'), 'bottom', () => { location.hash = 'monitor-detail'; });
      }
      return;
    }
    if (profileShades[page.id]) {
      const shade = byId(page,profileShades[page.id]);
      if (shade && (event.target === shade || shade.contains(event.target))) {
        event.preventDefault(); event.stopImmediatePropagation();
        const panel = shade.nextElementSibling;
        const destination = priorRoute && priorRoute !== page.id ? priorRoute : 'profile';
        closeMotion(page, shade, panel, panel?.dataset.name === '弹窗' ? 'center' : 'bottom', () => { location.hash = destination; });
      }
      return;
    }
    const def = definitions[page.id];
    if (!def) return;
    const shade = byId(page,def[0]);
    const panel = byId(page,def[1]);
    const dismissControl = event.target.closest('[data-overlay-dismiss]');
    if (!shade?.contains(event.target) && !(dismissControl && panel?.contains(dismissControl))) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const destination = page.id === 'scene-action-sheet' && priorRoute && priorRoute !== page.id ? priorRoute : def[2];
    closeMotion(page, shade, panel, def[3], () => { location.hash = destination; });
  }, true);
}
