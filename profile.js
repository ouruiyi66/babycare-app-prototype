import {withIcons} from './embedded-art.js';
import templates from './profile-templates.js?v=mobile-opt-1';
import {profileSpecs} from './profile-map.js?v=review-1203-r3';
const rootId='169:63076',catId='169:64016',byId=new Map(profileSpecs.map(s=>[s.id,s]));
const routeFor=id=>id===rootId?'profile':byId.has(id)?'profile-'+id.split(':')[1]:({'94:33407':'dashboard','94:33496':'scenes','94:33524':'ai'}[id]);
const node=(p,id)=>p.querySelector(`[data-node-id="${id}"]`);
function wire(el,route,label){el.dataset.profileRoute=route;el.dataset.hotspot='';el.setAttribute('role','button');el.setAttribute('aria-label',label);el.tabIndex=0;el.classList.add('profile-action');}
function normalize(root){root.querySelectorAll('p,h1,h2,h3').forEach(p=>p.style.margin='0');root.querySelectorAll('img').forEach(i=>i.draggable=false);root.querySelectorAll('[data-name="icon_24px/箭头"]').forEach(el=>{if(!/(?:size-|w-\[|h-\[)/.test(el.className)){el.style.width='24px';el.style.height='24px';el.style.transform='scaleX(-1)';}});root.querySelectorAll('[data-name]').forEach(el=>{if(/Status Bar|Home Indicator/.test(el.dataset.name))el.style.visibility='hidden';});root.querySelectorAll('[class~="bg-[red]"]').forEach(el=>el.remove());}
function layout(page,root,spec){
 const overlay=spec.children.some(c=>c.visible&&c.name==='Rectangle 346242081'),isHome=spec.id===rootId;
 for(const child of [...root.children]){const meta=spec.children.find(c=>c.id===child.dataset.nodeId);if(!meta)continue;
  if(meta.visible===false){child.hidden=true;continue;}
  if(meta.name==='顶部导航'||meta.name==='Top标题'){child.classList.add('profile-pinned-header');child.style.top='0';}
  if(meta.name==='底部固定操作区'){child.classList.add('profile-pinned-footer');child.style.top='auto';child.style.bottom='0';}
  if(meta.name==='我的背景'||meta.name==='背景-AI猫')child.classList.add('profile-background');
  if(!child.children.length&&!child.textContent.trim()&&!meta.name.startsWith('Rectangle')){child.style.pointerEvents='none';}
 }
 if(overlay){
  const dim=spec.children.find(c=>c.name==='Rectangle 346242081'),dimEl=node(page,dim.id);dimEl.style.zIndex='20';
  for(const c of root.children){const m=spec.children.find(r=>r.id===c.dataset.nodeId);if(!m)continue;if(m.id===dim.id)continue;if(m.b.y-spec.b.y>200)c.style.zIndex='30';else c.style.isolation='isolate';}
  return;
 }
 const rows=spec.children.filter(c=>c.visible&&!/顶部导航|Top标题|底部固定操作区|我的背景|背景-AI猫|^bottom$/.test(c.name)).filter(c=>{const el=node(page,c.id);return el&&(el.children.length||el.textContent.trim());});
 const footer=spec.children.find(c=>c.name==='底部固定操作区'),bottom=isHome?102:Math.min(102,footer?.b.height||34),top=isHome?0:88;
 const scroll=document.createElement('div'),plane=document.createElement('div'),origin=document.createElement('div');scroll.className='profile-scroll'+(isHome?' tab-scroll':'');scroll.setAttribute('aria-label',spec.name+'，可上下滚动');plane.className='profile-plane';origin.className='profile-origin';scroll.style.top=top+'px';scroll.style.bottom=bottom+'px';const end=Math.max(812-bottom,...rows.map(c=>c.b.y-spec.b.y+c.b.height));plane.style.height=(end-top+16)+'px';origin.style.top=-top+'px';rows.forEach(c=>origin.append(node(page,c.id)));plane.append(origin);scroll.append(plane);root.append(scroll);
}
export function mountProfile(){
 const oldHome=document.querySelector('#profile'),footer=oldHome.querySelector('.bottom').cloneNode(true);
 for(const spec of profileSpecs){const isHome=spec.id===rootId,page=isHome?oldHome:document.createElement('section');page.className='screen profile-page';page.id=routeFor(spec.id);page.hidden=true;page.dataset.nodeId=spec.id;page.setAttribute('aria-label',spec.name);page.innerHTML=withIcons(templates[spec.id.replace(':','-')]).replace(/<img\b(?![^>]*\bloading\s*=)/gi,'<img loading="lazy" decoding="async"');const root=page.firstElementChild;root.classList.add('profile-root');normalize(root);
  if(isHome){node(page,'169:63200')?.remove();const art=node(page,'169:63114');art.replaceChildren();const bg=document.createElement('img');bg.src='assets/membership-bg-source.png';bg.alt='';Object.assign(bg.style,{position:'absolute',left:'0',top:'0',width:'343px',height:'88px'});art.append(bg);page.append(footer);}
  if(spec.id===catId){const art=node(page,'169:64148');if(art){art.replaceChildren();const img=document.createElement('img');img.src='assets/cat-new-main.png';img.alt='';Object.assign(img.style,{width:'100%',height:'100%',objectFit:'contain'});Object.assign(art.style,{left:'48px',top:'240px',width:'280px',height:'400px'});art.append(img);}}
  if(['169:63283','169:63295'].includes(spec.id)){page.querySelectorAll('[data-node-id="52:9999"]').forEach(el=>{const inner=el.querySelector('[data-node-id="52:10000"]');if(!inner)return;const size=el.className.includes('size-[46px]')?46:32;Object.assign(inner.style,{display:'block',position:'absolute',left:'0',top:'0',width:'40px',height:'40px',transform:`scale(${size/40})`,transformOrigin:'top left'});});}
  layout(page,root,spec);
  page.querySelectorAll('.profile-pinned-header [data-name="icon_24px/箭头"]').forEach(arrow=>{const image=arrow.querySelector('img');if(image)image.src='assets/dfd2c.svg';arrow.style.transform='scaleX(-1)';if(arrow.parentElement?.classList.contains('-scale-y-100'))arrow.parentElement.style.transform='none';});
  for(const link of spec.links){if(isHome&&link.id.startsWith('I169:63200;'))continue;const dest=link.reactions.flatMap(r=>r.actions||[r.action]).find(a=>a?.destinationId)?.destinationId,route=routeFor(dest);if(!route)continue;let target=node(page,link.id);if(!target&&link.name==='page_textarea')target=node(page,'52:26152');if(!target){target=document.createElement('div');target.className='profile-hit';Object.assign(target.style,{left:link.b.x-spec.b.x+'px',top:link.b.y-spec.b.y+'px',width:link.b.width+'px',height:link.b.height+'px'});page.append(target);}const targetSpec=byId.get(dest);wire(target,route,link.name==='page_textarea'?'填写详细描述':targetSpec?.name||'返回');}
  if(spec.id===catId){page.dataset.readonly='true';page.querySelectorAll('a:not([data-profile-route]),button:not([data-profile-route]),input,textarea').forEach(el=>{el.removeAttribute('href');el.removeAttribute('tabindex');el.setAttribute('aria-disabled','true');});}
  if(!isHome)document.querySelector('.status-bar').before(page);
 }
 const phone=document.querySelector('#phone');phone.addEventListener('click',e=>{const el=e.target.closest('[data-profile-route]');if(!el||e.defaultPrevented||el.closest('[inert]')||el.getAttribute('aria-disabled')==='true')return;location.hash=el.dataset.profileRoute;});phone.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)&&e.target.matches('[data-profile-route]')){e.preventDefault();e.target.click();}});
}
export function enterProfile(route){if(!route.startsWith('profile-')||route==='profile-empty')return;const page=document.getElementById(route);if(!page)return;page.querySelector('.profile-scroll')?.scrollTo(0,0);}

export function transitionProfileScreens(from,to,swap){
 if((from==='profile-63209'&&to==='profile-63229')||(from==='profile-63249'&&to==='profile-63261')||(['profile-63331','profile-63344'].includes(from)&&['profile-63331','profile-63344'].includes(to))){swap();return true;}
 if(from===to||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const source=profileSpecs.find(s=>routeFor(s.id)===from),target=profileSpecs.find(s=>routeFor(s.id)===to);if(!source||!target)return false;
 const action=source.links.flatMap(l=>l.reactions).flatMap(r=>r.actions||[r.action]).find(a=>routeFor(a?.destinationId)===to&&a?.transition);if(!action)return false;
 const duration=Math.round(action.transition.duration*1000),old=document.getElementById(from),ghost=old.cloneNode(true);ghost.id='profile-transition-ghost';ghost.className='profile-page profile-transition-ghost';ghost.hidden=false;ghost.inert=true;ghost.setAttribute('aria-hidden','true');document.querySelector('#profile-transition-ghost')?.remove();document.querySelector('#phone').append(ghost);const before=old.querySelectorAll('*'),after=ghost.querySelectorAll('*');before.forEach((e,i)=>{if(e.scrollTop)after[i].scrollTop=e.scrollTop;});swap();
 const page=document.getElementById(to),drawer=target.children.find(c=>c.visible&&(/抽屉|是否替换设备/.test(c.name)));if(drawer)node(page,drawer.id)?.animate([{translate:'0 36px',opacity:0},{translate:'0 0',opacity:1}],{duration,easing:'ease-out'});
 const fade=ghost.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out'});fade.finished.finally(()=>ghost.remove());return true;
}
