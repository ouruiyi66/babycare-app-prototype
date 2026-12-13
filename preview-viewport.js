export function fitPhonePreview(){
  const phone=document.querySelector('#phone');
  const shell=document.createElement('div');shell.className='phone-shell';
  phone.before(shell);shell.append(phone);
  function fit(){
    // Avoid shrinking the entire prototype when the keyboard opens for a field.
    if(document.activeElement?.matches('input,textarea,select'))return;
    const mobile=window.innerWidth<=720;
    const height=window.visualViewport?.height||window.innerHeight;
    const scale=mobile?Math.min(window.innerWidth/375,height/812,1):1;
    shell.style.setProperty('--preview-scale',String(scale));
  }
  fit();window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);
  phone.addEventListener('focusout',()=>requestAnimationFrame(fit));
}
