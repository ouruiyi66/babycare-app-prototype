const BOUND='prototype-cat-bound',EXPERIENCED='scene-channel-complete';
const SCENE_STAGE='babycare-test:scene-guide-stage',SCENE_GUIDE_PENDING='babycare-test:scene-completion-guide-pending';
export function sceneGuideStage(){const stored=localStorage.getItem(SCENE_STAGE);if(stored==='2'||sessionStorage.getItem(EXPERIENCED)==='1')return 2;return stored==='1'?1:0;}
export function markSceneTemplateCreated(){if(sceneGuideStage()===0)localStorage.setItem(SCENE_STAGE,'1');}
export function markSceneCustomCreated(){if(sceneGuideStage()!==1)return;localStorage.setItem(SCENE_STAGE,'2');sessionStorage.setItem(EXPERIENCED,'1');sessionStorage.setItem(SCENE_GUIDE_PENDING,'1');}
export function overallState(){return sessionStorage.getItem(BOUND)!=='1'?0:sceneGuideStage()===2?2:1;}
export function notePrototypeRoute(route){}
export function resolvePrototypeRoute(route){
 const state=overallState();
 if(route==='home'||route==='dashboard')return state>0?'dashboard':'home';
 if(route==='scenes'||route==='scenes-empty')return state>0?'scenes':'scenes-empty';
 if(route==='profile'||route==='profile-empty')return state>=2?'profile':'profile-empty';
 return route;
}
const originals=new WeakMap();
function readonly(scope,locked){if(!scope)return;scope.toggleAttribute('data-prototype-locked',locked);scope.querySelectorAll('a[href],button,input,textarea,select,[role="button"],[data-hotspot],[data-assistant-route]').forEach(el=>{if(locked){if(!originals.has(el))originals.set(el,{disabled:el.getAttribute('aria-disabled'),tabindex:el.getAttribute('tabindex')});el.setAttribute('aria-disabled','true');el.tabIndex=-1;}else if(originals.has(el)){const old=originals.get(el);for(const [attr,value]of [['aria-disabled',old.disabled],['tabindex',old.tabindex]]){if(value===null)el.removeAttribute(attr);else el.setAttribute(attr,value);}originals.delete(el);}});}
export function applyPrototypeState(){
 const state=overallState();
 const phone=document.querySelector('#phone');phone.dataset.overallState=String(state);
 phone.querySelectorAll('.screen').forEach(page=>{
  const id=page.id;
  const scene=id==='scenes'||id==='scenes-empty'||id.startsWith('scene-');
  const later=id==='ai'||id==='profile'||id==='profile-empty'||id.startsWith('profile-')||id.startsWith('assistant-');
  page.toggleAttribute('data-prototype-locked', (scene&&state<1)||(later&&state<2));
 });
 phone.querySelectorAll('.screen .bottom nav a').forEach(a=>{a.removeAttribute('aria-disabled');a.removeAttribute('tabindex');});
}
export function showFirstDeviceGuide(route){
 if(route!=='home'||overallState()!==0||sessionStorage.getItem('babycare-test:home-guide-pending')!=='1'||sessionStorage.getItem('babycare-test:home-guide-seen')==='1')return;
 const phone=document.querySelector('#phone');if(!phone||phone.querySelector('.first-device-guide'))return;
 const guide=document.createElement('div');guide.className='first-device-guide';guide.setAttribute('role','dialog');guide.setAttribute('aria-modal','true');guide.setAttribute('aria-label','连接第一台设备');
 guide.innerHTML='<div class="first-device-guide-content"><p><span class="first-device-guide-highlight">连接第一台设备，</span><br>开启设备控制与智能场景体验</p><img class="first-device-guide-underline" src="assets/home-guide-underline.svg" alt=""><button type="button">我知道了</button></div>';
 phone.append(guide);const button=guide.querySelector('button');button.addEventListener('click',()=>{sessionStorage.setItem('babycare-test:home-guide-seen','1');sessionStorage.removeItem('babycare-test:home-guide-pending');guide.remove();});
}
export function showSceneCompletionGuide(route){
 if(!['scene-created-home','scene-saved-home'].includes(route)||sessionStorage.getItem(SCENE_GUIDE_PENDING)!=='1')return;
 const phone=document.querySelector('#phone');if(!phone||phone.querySelector('.first-device-guide'))return;
 const guide=document.createElement('div');guide.className='first-device-guide';guide.setAttribute('role','dialog');guide.setAttribute('aria-modal','true');guide.setAttribute('aria-label','探索更多功能');
 guide.innerHTML='<div class="first-device-guide-content"><p>试着和AI助手聊一聊，<br>或前往「我的」看看吧</p><img class="first-device-guide-underline" src="assets/home-guide-underline.svg" alt=""><button type="button">我知道了</button></div>';
 phone.append(guide);guide.querySelector('button').addEventListener('click',()=>{sessionStorage.removeItem(SCENE_GUIDE_PENDING);guide.remove();});
}
export function mountPrototypeState(){
 const phone=document.querySelector('#phone');
 let toastTimer=0;const showConnectToast=(message='先回首页连接设备，其他功能马上解锁哦～')=>{let toast=phone.querySelector('.connect-device-toast');if(!toast){toast=document.createElement('div');toast.className='connect-device-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');phone.append(toast);}toast.textContent=message;toast.classList.remove('is-visible');void toast.offsetWidth;toast.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('is-visible'),1000);};
 const blocked=e=>{
  const page=e.target.closest('.screen[data-prototype-locked]');
  if(!page || e.target.closest('.bottom nav') || (page.id==='ai' && e.target.closest('.close')))return false;
  return !!e.target.closest('a,button,input,textarea,select,[role="button"],[data-hotspot],[data-assistant-route],[data-channel-route]');
 };
 const sceneHome=e=>{const page=e.target.closest('.screen');return page&&['scenes','scene-template-home','scene-created-home','scene-saved-home','scene-experienced'].includes(page.id)?page:null;};
 const sceneRestricted=e=>{if(overallState()!==1||!sceneHome(e)||e.target.closest('.bottom nav'))return false;return sceneGuideStage()===0?!e.target.closest('.scene-art-center'):!e.target.closest('.scene-plus');};
 phone.addEventListener('pointerdown',e=>{if(blocked(e)||sceneRestricted(e)||(overallState()===1&&sceneGuideStage()===0&&sceneHome(e)&&e.target.closest('.scene-art-center')))e.stopPropagation();},true);
 phone.addEventListener('click',e=>{const page=e.target.closest('.screen[data-prototype-locked]');const unboundPage=overallState()===0&&page&&!e.target.closest('.bottom nav')&&!(page.id==='ai'&&e.target.closest('.close'));const lockedLater=overallState()===1&&page&&!e.target.closest('.bottom nav')&&!(page.id==='ai'&&e.target.closest('.close'));if(unboundPage||lockedLater){e.preventDefault();e.stopImmediatePropagation();showConnectToast(lockedLater?'先去智能场景完成设置，其他功能马上解锁哦～':undefined);return;}if(blocked(e)||sceneRestricted(e)){e.preventDefault();e.stopImmediatePropagation();}},true);
 phone.addEventListener('keydown',e=>{if(overallState()===1&&sceneHome(e)&&e.target.closest('.scene-carousel')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();return;}if(['Enter',' '].includes(e.key)&&(blocked(e)||sceneRestricted(e))){e.preventDefault();e.stopImmediatePropagation();if(overallState()===0)showConnectToast();else if(blocked(e))showConnectToast('先去智能场景完成设置，其他功能马上解锁哦～');}},true);
}
