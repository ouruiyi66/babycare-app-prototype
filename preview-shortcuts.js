(()=>{
  const onboarding=location.pathname.includes('/onboarding/');
  const nav=document.createElement('nav');
  nav.setAttribute('aria-label','预览快捷操作');
  nav.className='preview-shortcuts';
  const reset=document.createElement('a');
  reset.href='#';
  reset.textContent='重新开始';
  reset.addEventListener('click',event=>{
    event.preventDefault();
    if(!window.confirm('重新开始将还原测试数据，并返回手机桌面。确定继续吗？'))return;
    for(const storage of [sessionStorage,localStorage]){
      const keys=[];
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i);
        if(key==='prototype-cat-bound'||key==='scene-channel-complete'||key?.startsWith('babycare-test:'))keys.push(key);
      }
      keys.forEach(key=>storage.removeItem(key));
    }
    location.href=onboarding?'./':'./onboarding/';
  });
  nav.append(reset);document.body.append(nav);
  const style=document.createElement('style');
  style.textContent=`.preview-shortcuts{position:fixed;right:24px;bottom:24px;display:flex;gap:8px;z-index:9999}.preview-shortcuts a{font:14px -apple-system,BlinkMacSystemFont,sans-serif;color:#333;text-decoration:none;background:#fff;border:1px solid #ddd;border-radius:999px;padding:10px 16px;box-shadow:0 4px 16px #00000012}.preview-shortcuts a:hover{background:#f4f4f4}.preview-shortcuts a:focus-visible{outline:2px solid #e10042;outline-offset:2px}@media(max-width:720px){.preview-shortcuts{right:8px;bottom:8px}.preview-shortcuts a{font-size:12px;padding:8px 10px}}`;
  document.head.append(style);
})();
