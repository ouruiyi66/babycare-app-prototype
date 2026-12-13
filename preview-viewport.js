export function fitPhonePreview(){
  const phone=document.querySelector('#phone');
  const shell=document.createElement('div');shell.className='phone-shell';
  phone.before(shell);shell.append(phone);
  let stableHeight=0;
  function fit(){
    const editing=document.activeElement?.matches('input,textarea,select');
    const mobile=window.innerWidth<=720;
    const scale=mobile?Math.min(window.innerWidth/375,1):1;
    if(!editing)stableHeight=window.innerHeight;
    const height=mobile?(stableHeight||window.innerHeight):812;
    shell.style.setProperty('--preview-scale',String(scale));
    shell.style.setProperty('--preview-height',`${height/scale}px`);
    shell.classList.toggle('preview-mobile',mobile);
  }
  fit();window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);
  phone.addEventListener('focusout',()=>requestAnimationFrame(fit));
}
