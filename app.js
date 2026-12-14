import {animateTabChange} from './tab-motion.js';
import {mountProfile,enterProfile,transitionProfileScreens} from './profile.js?v=feedback-followup-2';
import {mountPrototypeState,notePrototypeRoute,resolvePrototypeRoute,applyPrototypeState,showFirstDeviceGuide,showSceneCompletionGuide} from './prototype-state.js?v=feedback-20261214-1';
import {mountAssistant,enterAssistantScreen,transitionAssistantScreens,syncAssistantSidebar} from './assistant.js?v=lazy-images-1';
import {mountSeatDetails,enterSeatScreen,transitionSeatScreens} from './seat-details.js?v=feedback-guide-switch-2';
import {mountCatDetails,wireCatDetails} from './cat-details.js?v=cat-motion-v4-home-1';
import {mountBindingScreens,wireBindingScreens,enterBindingScreen} from './binding.js?v=welcome-wave-1';
import {mountTabScreens} from './tabs.js?v=scene-copy-restore-1';
import {mountChannel,enterChannelScreen,resolveChannelRoute} from './channel.js?v=feedback-followup-2';
import {fitPhonePreview} from './preview-viewport.js?v=viewport-restore-1';
import {mountMonitorPages,enterMonitorScreen} from './monitor-pages.js?v=feedback-followup-2';
import {readMonitorState} from './monitor-state.js';
import {mountOverlayDismiss,hasOverlayMotion,animateOverlayEntry} from './overlay-dismiss.js?v=feedback-followup-2-mobile-opt-1';
mountBindingScreens();
mountTabScreens();
mountCatDetails();
mountChannel();
mountProfile();
mountPrototypeState();
mountOverlayDismiss();
document.querySelector('.preview-controls')?.remove();
fitPhonePreview();
let screens=[...document.querySelectorAll('.screen')],monitorMounted=false,seatMounted=false,assistantMounted=false;
let route='home', previous='home', savedScroll=0,aiReturn='home', hasRendered=false;
const mainChannels=new Set(['home','dashboard','scenes','scenes-empty','ai','profile','profile-empty']);
const routeHistory=[];
// Keep the previous page visible until the next binding screen has its essential artwork.
const bindingArtwork={
 prepare:['0cd6e.lossless.webp','3cc85.svg'],
 scan:['714b7.webp','6a300.svg','f84c9.svg'],
 found:['3fb59.webp'],
 connecting:['4d107.svg','47ed7.svg','53f2e.webp','ca8df.svg','55cd5.webp'],
 family:['4fdce.lossless.webp','400e9.lossless.webp','6c973.svg','a317e.svg','80516.svg','9e11a.svg','6f543.svg'],
 name:['4fdce.lossless.webp','400e9.lossless.webp','6c973.svg','a317e.svg'],
 welcome:['cat-welcome-transparent.webp'],
 'monitor-detail':['monitor/d3b36a66034059ca.png','monitor/b0796944ae1a4f9d.svg','monitor/597570b2c1d5330a.svg','monitor/c971be58c916f883.svg','monitor/f237e55fefa33223.svg','monitor/eac3d3f7395e8379.svg','monitor/85152b32f85e8be4.svg']
};
const artworkReady=new Set(),artworkPending=new Map();let waitingRoute='',artworkFallbackRoute='';
function clearArtworkNotice(){document.getElementById('binding-artwork-notice')?.remove();}
function waitForArtwork(next){
 if(artworkFallbackRoute===next){artworkFallbackRoute='';clearArtworkNotice();return false;}
 const urls=(bindingArtwork[next]||[]).filter(file=>!artworkReady.has(file));if(!urls.length){clearArtworkNotice();return false;}
 if(waitingRoute===next)return true;waitingRoute=next;
 let notice=document.getElementById('binding-artwork-notice');if(!notice){notice=document.createElement('div');notice.id='binding-artwork-notice';notice.setAttribute('role','status');Object.assign(notice.style,{position:'absolute',zIndex:'800',bottom:'96px',left:'50%',transform:'translateX(-50%)',padding:'10px 16px',borderRadius:'18px',background:'rgba(45,45,45,.88)',color:'#fff',fontSize:'13px',whiteSpace:'nowrap'});document.querySelector('#phone').append(notice);}notice.textContent='正在准备页面…';
 const get=file=>{if(artworkReady.has(file))return Promise.resolve();if(artworkPending.has(file))return artworkPending.get(file);const task=new Promise((resolve,reject)=>{const img=new Image();const timer=setTimeout(()=>reject(new Error('timeout')),4000);img.onload=()=>{clearTimeout(timer);artworkReady.add(file);resolve()};img.onerror=()=>{clearTimeout(timer);reject(new Error('image unavailable'))};img.src='assets/'+file;}).finally(()=>artworkPending.delete(file));artworkPending.set(file,task);return task;};
 Promise.all(urls.map(get)).then(()=>{if(waitingRoute!==next)return;waitingRoute='';clearArtworkNotice();if(location.hash.slice(1)===next)render();}).catch(()=>{if(waitingRoute!==next)return;waitingRoute='';clearArtworkNotice();artworkFallbackRoute=next;if(location.hash.slice(1)===next)render();});return true;
}
function render(afterSeatExit=false){
  let requested=location.hash.slice(1)||'home';notePrototypeRoute(requested);
  if(requested==='monitor-privacy')requested='monitor-detail';
  if(requested==='scenes'&&sessionStorage.getItem('prototype-cat-bound')==='1'&&sessionStorage.getItem('scene-channel-complete')!=='1'){const savedScene=sessionStorage.getItem('babycare-test:scene-route');if(['scene-template-home','scene-created-home','scene-saved-home','scene-experienced'].includes(savedScene))requested=savedScene;}
  const next=resolveChannelRoute(resolvePrototypeRoute(requested));
  if(next.startsWith('monitor-')&&!monitorMounted){mountMonitorPages();monitorMounted=true;screens=[...document.querySelectorAll('.screen')];}
  if(next.startsWith('seat-')&&!seatMounted){mountSeatDetails();seatMounted=true;screens=[...document.querySelectorAll('.screen')];}
  if((next==='ai'||next.startsWith('assistant-'))&&!assistantMounted){mountAssistant(()=>{location.hash=aiReturn;});assistantMounted=true;screens=[...document.querySelectorAll('.screen')];}
  if(!screens.some(x=>x.id===next)){location.hash='home';return;}
  if(waitingRoute&&waitingRoute!==next){waitingRoute='';clearArtworkNotice();}
  if(next!==route&&waitForArtwork(next))return;
  if(afterSeatExit!==true&&transitionProfileScreens(route,next,()=>render(true)))return;
  if(afterSeatExit!==true&&transitionAssistantScreens(route,next,()=>render(true)))return;
  if(next==='ai'&&route!=='ai'&&!route.startsWith('assistant-'))aiReturn=route;
  if(afterSeatExit!==true&&transitionSeatScreens(route,next,()=>render(true)))return;
  const priorPage=screens.find(x=>x.id===route);
  syncAssistantSidebar(route,next);
  const switchingChannels=mainChannels.has(route)&&mainChannels.has(next);
  const returning=routeHistory.length>1&&routeHistory[routeHistory.length-2]===next;
  let ghost=null;
  const special=hasOverlayMotion(next)||hasOverlayMotion(route)||next.startsWith('monitor-')||route.startsWith('monitor-')||next==='monitor-fullscreen'||route==='monitor-fullscreen'||next==='cat-upgrade'||route==='cat-upgrade'||route.startsWith('seat-tilt')&&next.startsWith('seat-tilt')||Boolean(priorPage?.querySelector('video'));
  const bindingSteps=['found','connecting','family','name','welcome'];
  const bindingSlide=bindingSteps.includes(route)&&bindingSteps.includes(next);
  const slide=hasRendered&&next!==route&&afterSeatExit!==true&&(!switchingChannels||next==='ai'||route==='ai')&&!special&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(slide&&priorPage){ghost=priorPage.cloneNode(true);ghost.removeAttribute('id');ghost.inert=true;ghost.setAttribute('aria-hidden','true');ghost.style.pointerEvents='none';ghost.style.zIndex=bindingSlide?'10':'45';priorPage.parentElement.append(ghost);}
  if(next!==route){if(returning)routeHistory.pop();else {if(!routeHistory.length)routeHistory.push(route);routeHistory.push(next);if(routeHistory.length>60)routeHistory.shift();}}
  if(route==='home')savedScroll=document.querySelector('.scroll-content').scrollTop;
  if(next!==route)previous=route;
  const tabFrom=route;
  route=next;screens.forEach(x=>{const shouldHide=x.id!==route;if(x.hidden!==shouldHide)x.hidden=shouldHide;});
  const seatDetail=document.getElementById('seat-detail');const buckleOverlay=route==='seat-buckle-alert';if(seatDetail){seatDetail.inert=buckleOverlay;if(buckleOverlay)seatDetail.hidden=false;}
  const page=screens.find(x=>x.id===route);
  if(hasRendered && tabFrom==='monitor-detail' && route==='monitor-fullscreen' && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const fromFloating=document.querySelector('#monitor-detail').dataset.fullscreenFrom==='floating';
    page.animate([{transform:`rotate(-90deg) scale(${fromFloating ? .38 : .55})`,opacity:.75},{transform:'rotate(0deg) scale(1)',opacity:1}],{duration:420,easing:'cubic-bezier(.22,.8,.25,1)'});
  } else if(slide&&bindingSlide&&ghost){
    const sign=bindingSteps.indexOf(route)>bindingSteps.indexOf(tabFrom)?1:-1;
    const options={duration:300,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'};
    const content=screen=>[...screen.querySelectorAll(':scope > .flow-scroll > .flow-canvas, :scope > .flow-footer > :not(.home-indicator)')];
    ghost.style.background='transparent';ghost.querySelectorAll('.flow-footer').forEach(footer=>footer.style.background='transparent');ghost.querySelectorAll('.home-indicator').forEach(indicator=>indicator.style.visibility='hidden');
    content(page).forEach(el=>el.animate([{translate:`${sign*375}px 0`},{translate:'0 0'}],options));
    const exits=content(ghost).map(el=>el.animate([{translate:'0 0'},{translate:`${-sign*375}px 0`}],options));
    Promise.all(exits.map(animation=>animation.finished.catch(()=>{}))).then(()=>ghost.remove());
  } else if(slide){
    const sign=next==='ai'?-1:(tabFrom==='ai'||tabFrom.startsWith('assistant-'))?1:(returning?-1:1),options={duration:280,easing:'cubic-bezier(.22,.7,.25,1)'};
    page.animate([{translate:`${sign*24}px 0`,opacity:.84},{translate:'0 0',opacity:1}],options);
    if(ghost){const animation=ghost.animate([{translate:'0 0',opacity:1},{translate:`${-sign*12}px 0`,opacity:0}],options);animation.finished.catch(()=>{}).finally(()=>ghost.remove());}
  }
  if(hasRendered&&tabFrom!==route&&!afterSeatExit)animateOverlayEntry(page,route);
  hasRendered=true;
  if(route==='cat-entry'&&sessionStorage.getItem('babycare-test:cat-upgrade-seen')!=='1'){
    setTimeout(()=>{if(location.hash==='#cat-entry'&&sessionStorage.getItem('babycare-test:cat-upgrade-seen')!=='1'){sessionStorage.setItem('babycare-test:cat-upgrade-seen','1');location.hash='cat-upgrade';}},250);
  }
  if(route==='cat-upgrade'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    page.querySelector('.detail-modal-panel')?.animate([{opacity:0,translate:'0 16px',scale:'.96'},{opacity:1,translate:'0 0',scale:'1'}],{duration:300,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  if(['scene-template-home','scene-created-home','scene-saved-home','scene-experienced'].includes(route))sessionStorage.setItem('babycare-test:scene-route',route);
  animateTabChange(tabFrom,route);
  document.querySelectorAll('.preview-controls a').forEach(a=>{if(a.hash===`#${route}`)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=`Babycare · ${screens.find(x=>x.id===route).getAttribute('aria-label')}`;
  if(route==='home')document.querySelector('.scroll-content').scrollTop=savedScroll;
  if(isGuideRoute())startAnimation();else stopAnimation();
  enterBindingScreen(route);
  if(seatMounted)enterSeatScreen(route);
  enterMonitorScreen(route);
  enterChannelScreen(route);
  if(assistantMounted)enterAssistantScreen(route);
  enterProfile(route);
  applyPrototypeState();
  showFirstDeviceGuide(route);
  showSceneCompletionGuide(route);
}
addEventListener('hashchange',render);
const dashboardMonitor=document.querySelector('#dashboard .monitor-card');dashboardMonitor.dataset.hotspot='';dashboardMonitor.setAttribute('role','button');dashboardMonitor.setAttribute('aria-label','查看智能婴儿看护器');dashboardMonitor.tabIndex=0;dashboardMonitor.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dashboardMonitor.click();}});dashboardMonitor.addEventListener('click',()=>{const state=readMonitorState();location.hash=state.sleeping?'monitor-sleep':'monitor-detail';});
const dashboardSeat=document.querySelector('#dashboard .overview-seat');dashboardSeat.dataset.hotspot='';dashboardSeat.setAttribute('role','button');dashboardSeat.setAttribute('aria-label','打开儿童安全汽座详情');dashboardSeat.tabIndex=0;dashboardSeat.addEventListener('click',()=>{location.hash='seat-detail';});dashboardSeat.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();dashboardSeat.click();}});
document.querySelector('.close').onclick=()=>{location.hash=aiReturn;};
document.querySelector('.back').onclick=()=>{location.hash='home';};
const carousel=document.querySelector('#carousel'), originals=[...carousel.querySelectorAll('.device-card')];
const cardNames=originals.map(card=>card.querySelector('h2').textContent);
const carouselCards=[];
// Nine positions allow the same three cards to enter from either side without crossing the centre.
for(let slot=0;slot<9;slot++){
  const card=slot<3?originals[slot]:originals[slot%3].cloneNode(true);
  if(slot>=3){card.removeAttribute('id');carousel.append(card);}
  card.dataset.carouselSlot=slot; card.dataset.item=slot%3;card.dataset.hotspot='';card.setAttribute('role','button');if(!card.hasAttribute('aria-label'))card.setAttribute('aria-label',`选择${cardNames[slot%3]}`);card.tabIndex=0;
  carouselCards.push(card);
}
const STEP=153, DRAG_THRESHOLD=8;
let carouselPosition=4, targetPosition=4, down=null, suppressClick=false, carouselAnimation=0;
const modulo=(value,divisor)=>((value%divisor)+divisor)%divisor;
function offsetFor(slot,position){return modulo(slot-position+4.5,9)-4.5;}
function renderCarousel(){
  carouselCards.forEach(card=>{
    const offset=offsetFor(Number(card.dataset.carouselSlot),carouselPosition);
    const distance=Math.abs(offset), side=Math.min(1,distance);
    const angle=Math.max(-1,Math.min(1,offset))*10;
    const scale=1-(1-200/230)*side;
    const fade=Math.max(0,Math.min(1,(1.85-distance)/.35));
    card.style.transform=`translate(${offset*STEP}px,${side*11.315}px) rotate(${angle}deg) scale(${scale})`;
    card.style.opacity=String(fade);
    card.style.zIndex=String(100-Math.round(distance*10));
    card.dataset.position=String(Math.round(offset));
    const visible=distance<1.5;
    const actionable=visible&&(distance>=.5||card.dataset.device==='cat');
    card.toggleAttribute('data-hotspot',actionable);if(actionable){card.setAttribute('role','button');card.tabIndex=0;}else{card.removeAttribute('role');card.tabIndex=-1;}
    card.inert=!visible;
    card.setAttribute('aria-hidden',String(!visible));
    card.setAttribute('aria-current',String(visible && distance<.5));
  });
  const item=modulo(Math.round(targetPosition),3);
  document.querySelector('#carousel-status').textContent=`${cardNames[item]}，${item+1} / 3`;
}
function animateCarousel(to){
  cancelAnimationFrame(carouselAnimation);
  targetPosition=to;
  const from=carouselPosition, distance=to-from;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(distance)<.001){carouselPosition=to;renderCarousel();return;}
  const started=performance.now(), duration=210;
  function tick(now){
    const t=Math.min(1,(now-started)/duration), eased=1-Math.pow(1-t,3);
    carouselPosition=from+distance*eased; renderCarousel();
    if(t<1) carouselAnimation=requestAnimationFrame(tick);
    else {carouselPosition=modulo(to,9);targetPosition=carouselPosition;renderCarousel();}
  }
  carouselAnimation=requestAnimationFrame(tick);
}
function move(direction){if(direction)animateCarousel(Math.round(targetPosition)+(direction>0?1:-1));}
function settleDrag(event,cancelled=false){
  if(!down || (event?.pointerId!==undefined && event.pointerId!==down.id)) return;
  const gesture=down;down=null;
  const scale=document.querySelector('#phone').getBoundingClientRect().width/375 || 1;
  const finalX=event?.clientX ?? gesture.lastX;
  const finalDx=(finalX-gesture.x)/scale;
  const lastDx=(gesture.lastX-gesture.x)/scale;
  const dx=Math.abs(lastDx)>Math.abs(finalDx)?lastDx:finalDx;
  carousel.classList.remove('dragging');
  const next=gesture.axis==='x' && Math.abs(dx)>=DRAG_THRESHOLD && (!cancelled || gesture.movedHorizontally)
    ? gesture.start+(dx<0?1:-1):gesture.start;
  animateCarousel(next);
}
carousel.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0 || down)return;
  cancelAnimationFrame(carouselAnimation);
  const start=Math.round(targetPosition);
  down={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,start,origin:carouselPosition,axis:null,movedHorizontally:false};
  suppressClick=false;
});
carousel.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'||!down || event.pointerId!==down.id)return;
  if(event.pointerType==='mouse' && event.buttons===0){settleDrag(event);return;}
  down.lastX=event.clientX;
  const scale=document.querySelector('#phone').getBoundingClientRect().width/375 || 1;
  const dx=(event.clientX-down.x)/scale,dy=(event.clientY-down.y)/scale;
  if(Math.hypot(dx,dy)>4)suppressClick=true;
  if(down.axis!=='x' && Math.abs(dx)>=4 && Math.abs(dx)>=Math.abs(dy)*.5)down.axis='x';
  else if(!down.axis && Math.abs(dy)>=12 && Math.abs(dy)>Math.abs(dx)/.5)down.axis='y';
  if(down.axis==='x'){
    if(!carousel.hasPointerCapture(event.pointerId))carousel.setPointerCapture(event.pointerId);
    carousel.classList.add('dragging');
    down.movedHorizontally=true;
    carouselPosition=down.origin-Math.max(-1,Math.min(1,dx/STEP));renderCarousel();
  }
});
// Touches are tracked on the window so moving a card out from under a finger
// cannot interrupt the gesture when that card becomes inert during the animation.
carousel.addEventListener('touchstart',event=>{
  if(down||event.touches.length!==1)return;
  const touch=event.changedTouches[0];if(!touch)return;
  cancelAnimationFrame(carouselAnimation);
  down={id:touch.identifier,x:touch.clientX,y:touch.clientY,lastX:touch.clientX,start:Math.round(targetPosition),origin:carouselPosition,axis:null,movedHorizontally:false,source:'touch'};
  suppressClick=false;
},{passive:true});
window.addEventListener('touchmove',event=>{
  if(!down||down.source!=='touch')return;
  const touch=[...event.changedTouches].find(item=>item.identifier===down.id);if(!touch)return;
  down.lastX=touch.clientX;
  const scale=document.querySelector('#phone').getBoundingClientRect().width/375||1,dx=(touch.clientX-down.x)/scale,dy=(touch.clientY-down.y)/scale;
  if(Math.hypot(dx,dy)>4)suppressClick=true;
  if(!down.axis&&Math.hypot(dx,dy)>=4)down.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
  if(down.axis==='x'){
    if(event.cancelable)event.preventDefault();
    carousel.classList.add('dragging');down.movedHorizontally=true;
    carouselPosition=down.origin-Math.max(-1,Math.min(1,dx/STEP));renderCarousel();
  }
},{capture:true,passive:false});
function finishCarouselTouch(event,cancelled=false){
  if(!down||down.source!=='touch')return;
  const touch=[...event.changedTouches].find(item=>item.identifier===down.id);if(!touch)return;
  const moved=down.movedHorizontally;if(moved&&event.cancelable)event.preventDefault();
  settleDrag({pointerId:touch.identifier,clientX:touch.clientX},cancelled);
}
window.addEventListener('touchend',event=>finishCarouselTouch(event),{capture:true,passive:false});
window.addEventListener('touchcancel',event=>finishCarouselTouch(event,true),{capture:true,passive:false});
window.addEventListener('pointerup',event=>{if(event.pointerType!=='touch')settleDrag(event);},true);
window.addEventListener('pointercancel',event=>{if(event.pointerType!=='touch')settleDrag(event,true);},true);
carousel.addEventListener('lostpointercapture',event=>settleDrag(event,true));
window.addEventListener('blur',()=>settleDrag(null,true));
carousel.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}else if(['Enter',' '].includes(event.key)){const card=event.target.closest('.device-card');if(card&&card.tagName!=='BUTTON'&&card.hasAttribute('data-hotspot')){event.preventDefault();card.click();}}});
carousel.addEventListener('wheel',event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY)&&Math.abs(event.deltaX)>15){event.preventDefault();if(!carousel.wheelLocked){move(event.deltaX>0?1:-1);carousel.wheelLocked=true;setTimeout(()=>carousel.wheelLocked=false,350);}}},{passive:false});
carousel.addEventListener('click',event=>{
  const card=event.target.closest('.device-card');if(!card || !carousel.contains(card))return;
  event.stopPropagation();
  if(suppressClick){suppressClick=false;return;}
  const offset=offsetFor(Number(card.dataset.carouselSlot),carouselPosition);
  if(Math.abs(offset)>.5){move(offset>0?1:-1);return;}
  if(card.dataset.device==='cat')location.hash='prepare';
});
renderCarousel();
// Shared prototype hint: every active screen exposes all of its actionable targets.
// Native controls are automatic; custom targets can opt in with data-hotspot.
const hotspotSelector='a[href],button:not(:disabled),input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled),[role="button"],[data-hotspot]';
const hintLayer=document.createElement('div');
hintLayer.className='hotspot-layer';hintLayer.setAttribute('aria-hidden','true');document.querySelector('#phone').append(hintLayer);
let tapOrigin=null,tapMoved=false,hintAnimation=null;
function clearHints(){hintAnimation?.cancel();hintAnimation=null;hintLayer.replaceChildren();}
function interactiveTarget(target){return target.closest(hotspotSelector);}
function showHints(screen){
  clearHints();
  const phoneBounds=document.querySelector('#phone').getBoundingClientRect();
  const screenBounds=screen.getBoundingClientRect();
  const scale=phoneBounds.width/375;
  const fragments=document.createDocumentFragment();
  screen.querySelectorAll(hotspotSelector).forEach(target=>{
    if((screen.id === 'monitor-album' && target.getAttribute('data-node-id') === 'I100:69413;7900:200655') || (screen.id === 'monitor-album-grid' && target.getAttribute('data-node-id') === 'I100:69677;7900:200655'))return;
    const parentTarget=target.parentElement.closest(hotspotSelector);
    if(parentTarget&&screen.contains(parentTarget))return;
    if(target.closest('[hidden],[inert],[aria-disabled="true"]'))return;
    const style=getComputedStyle(target),bounds=target.getBoundingClientRect();
    if(style.display==='none'||style.visibility==='hidden'||bounds.width===0||bounds.height===0)return;
    if(bounds.right<=screenBounds.left||bounds.left>=screenBounds.right||bounds.bottom<=screenBounds.top||bounds.top>=screenBounds.bottom)return;
    const cx=(Math.max(bounds.left,screenBounds.left)+Math.min(bounds.right,screenBounds.right))/2,cy=(Math.max(bounds.top,screenBounds.top)+Math.min(bounds.bottom,screenBounds.bottom))/2;
    const topmost=document.elementFromPoint(cx,cy);if(!topmost||!(target===topmost||target.contains(topmost)))return;
    const marker=document.createElement('span');marker.className='hotspot-marker';
    Object.assign(marker.style,{left:`${(bounds.left-phoneBounds.left)/scale}px`,top:`${(bounds.top-phoneBounds.top)/scale}px`,width:`${bounds.width/scale}px`,height:`${bounds.height/scale}px`,borderRadius:style.borderRadius,clipPath:style.clipPath});
    if(target.matches('.device-card')){
      const matrix=new DOMMatrixReadOnly(style.transform), cardScale=Math.hypot(matrix.a,matrix.b), angle=Math.atan2(matrix.b,matrix.a);
      const width=target.offsetWidth*cardScale,height=target.offsetHeight*cardScale;
      Object.assign(marker.style,{left:`${(bounds.left+bounds.width/2-phoneBounds.left)/scale-width/2}px`,top:`${(bounds.top+bounds.height/2-phoneBounds.top)/scale-height/2}px`,width:`${width}px`,height:`${height}px`,transform:`rotate(${angle}rad)`});
    }
    fragments.append(marker);
  });
  hintLayer.append(fragments);
  if(!hintLayer.childElementCount)return;
  hintAnimation=hintLayer.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.55},{opacity:0}],{duration:550,easing:'ease-out'});
}
const phone=document.querySelector('#phone');
phone.addEventListener('pointerdown',e=>{clearHints();tapOrigin={x:e.clientX,y:e.clientY};tapMoved=false;},{capture:true});
phone.addEventListener('pointermove',e=>{if(tapOrigin&&Math.hypot(e.clientX-tapOrigin.x,e.clientY-tapOrigin.y)>8)tapMoved=true;},{capture:true});
phone.addEventListener('pointercancel',()=>{tapMoved=true;tapOrigin=null;},{capture:true});
phone.addEventListener('scroll',()=>{tapMoved=true;clearHints();},{capture:true,passive:true});
phone.addEventListener('click',e=>{
  const screen=e.target.closest('.screen');
  if(!screen||screen.hidden||tapMoved||interactiveTarget(e.target)||e.defaultPrevented)return;
  showHints(screen);
});
addEventListener('hashchange',clearHints);
addEventListener('resize',clearHints);
// Original After Effects sequence, 121 frames at 24 fps; local WebP files preserve alpha.
const canvas=document.querySelector('#guide-animation'),ctx=canvas.getContext('2d'),frames=new Map(),pendingFrames=new Map(),animationStage=canvas.closest('.animation-stage');
function isGuideRoute(){return route==='ai'||route==='assistant-07';}
function positionGuide(){if(route==='assistant-07'){const host=document.querySelector('#assistant-07 [data-name="IP+云"]');host.style.pointerEvents='none';host.append(animationStage);}else document.querySelector('#ai .ai-bg').after(animationStage);}
let raf=0,start=0,currentFrame=-1,animationGeneration=0,frameAbort=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),checkpoint=new URLSearchParams(location.search).get('frame');
const FRAME_COUNT=121,FRAME_CACHE_LIMIT=16,FRAME_LOOKAHEAD=8;
function draw(i){const im=frames.get(i);if(!im)return;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);canvas.dataset.frame=i;currentFrame=i;}
function loadFrame(i,generation=animationGeneration){
 if(frames.has(i))return Promise.resolve();if(pendingFrames.has(i))return pendingFrames.get(i);
 const task=fetch(`assets/animation/${String(i).padStart(3,'0')}.webp`,{signal:frameAbort?.signal}).then(r=>{if(!r.ok)throw new Error('Animation frame unavailable');return r.blob();}).then(blob=>createImageBitmap(blob)).then(bitmap=>{
  if(generation!==animationGeneration){bitmap.close();return;}frames.set(i,bitmap);
  while(frames.size>FRAME_CACHE_LIMIT){const oldest=frames.keys().next().value;frames.get(oldest).close();frames.delete(oldest);}
  canvas.dataset.cachedFrames=String(frames.size);
 }).catch(error=>{if(error.name!=='AbortError'&&generation===animationGeneration)console.warn('Animation frame',i,error.message);}).finally(()=>{if(generation===animationGeneration)pendingFrames.delete(i);});
 pendingFrames.set(i,task);return task;
}
function prefetchFrames(i){for(let k=0;k<FRAME_LOOKAHEAD;k++)loadFrame((i+k)%FRAME_COUNT);}
function tick(t){if(!isGuideRoute()||document.hidden)return;if(!start)start=t;const i=Math.floor((t-start)*24/1000)%FRAME_COUNT;if(i!==currentFrame)draw(i);prefetchFrames(i);raf=requestAnimationFrame(tick);}
async function startAnimation(){
 stopAnimation();positionGuide();const generation=animationGeneration;frameAbort=new AbortController();
 if(checkpoint!==null||reduced.matches){const i=checkpoint===null?0:Math.max(0,Math.min(120,Number(checkpoint)||0));await loadFrame(i,generation);if(generation===animationGeneration&&isGuideRoute())draw(i);return;}
 await Promise.all(Array.from({length:FRAME_LOOKAHEAD},(_,i)=>loadFrame(i,generation)));
 if(generation!==animationGeneration||!isGuideRoute())return;start=0;currentFrame=-1;draw(0);raf=requestAnimationFrame(tick);
}
function stopAnimation(){cancelAnimationFrame(raf);raf=0;animationGeneration++;frameAbort?.abort();frameAbort=null;for(const bitmap of frames.values())bitmap.close();frames.clear();pendingFrames.clear();canvas.dataset.cachedFrames='0';}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAnimation();else if(isGuideRoute())startAnimation();});
reduced.addEventListener('change',()=>{if(isGuideRoute())startAnimation();});
wireBindingScreens();
wireCatDetails();
render();
