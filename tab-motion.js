import {artwork} from './embedded-art.js';
// Connect the tab bars that belong to separate prototype screens.
const tabRoutes={home:0,dashboard:0,'scenes-empty':1,scenes:1,'profile-empty':3,profile:3};
const normal=['51dd4.svg','64626.svg','7c0b0.svg','bf386.svg'];
const selected=['5826d.svg','346af.svg',null,'29c87.svg'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
export function animateTabChange(from,to){
 const oldIndex=tabRoutes[from],newIndex=tabRoutes[to];
 if(oldIndex===undefined||newIndex===undefined||oldIndex===newIndex)return;
 const nav=document.querySelector(`#${to} .bottom nav`);
 if(!nav)return;
 const links=[...nav.querySelectorAll('a')];
 if(links.length!==4)return;
 const old=nav.querySelector('.tab-motion-pill');old?.remove();
 nav.querySelectorAll('.tab-motion-icon').forEach(el=>el.remove());
 const pill=document.createElement('span');pill.className='tab-motion-pill';
 Object.assign(pill.style,{position:'absolute',top:`${links[newIndex].offsetTop}px`,left:`${links[newIndex].offsetLeft}px`,width:`${links[newIndex].offsetWidth}px`,height:`${links[newIndex].offsetHeight}px`,borderRadius:'40px',background:'#2f2f2f',pointerEvents:'none',zIndex:'0'});
 nav.insertBefore(pill,nav.firstChild);nav.classList.add('tab-motion-ready');
 links.forEach((link,i)=>{
  link.style.position='relative';link.style.zIndex='1';
  const img=link.querySelector('img');if(!img)return;
  img.src=artwork('assets/'+(i===newIndex?selected[i]:normal[i]));
  if(i!==oldIndex&&i!==newIndex)return;
  const overlay=img.cloneNode();overlay.className='tab-motion-icon';overlay.src=artwork('assets/'+(i===oldIndex?selected[i]:normal[i]));
  Object.assign(overlay.style,{position:'absolute',pointerEvents:'none'});link.append(overlay);
  overlay.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease',fill:'forwards'}).finished.then(()=>overlay.remove()).catch(()=>{});
 });
 if(!reduce.matches){const delta=links[oldIndex].offsetLeft-links[newIndex].offsetLeft;pill.animate([{transform:`translateX(${delta}px)`},{transform:'translateX(0)'}],{duration:250,easing:'cubic-bezier(0.77, 0, 0.175, 1)'});}
}
