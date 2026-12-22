/* Record each of the eight home apps when its page opens. */
const appIdByPage={
  'photos.html':'photos',
  'camera.html':'camera',
  'mail.html':'kakao',
  'map.html':'map',
  'anagram.html':'anagram',
  'reverse.html':'reverse',
  'mock-instagram.html':'mock-instagram',
  'frequency.html':'frequency'
};
const openedAppId=appIdByPage[location.pathname.split('/').pop()];
if(openedAppId){
  const unlocked=(()=>{try{return JSON.parse(localStorage.getItem('blackSantaUnlockedApps')||'[]')}catch(e){return[]}})();
  const isMission=['anagram','reverse','mock-instagram','frequency'].includes(openedAppId);
  if(!isMission||unlocked.includes(openedAppId)){
    let opened=[];
    try{opened=JSON.parse(localStorage.getItem('blackSantaOpenedApps')||'[]')}catch(e){}
    if(!Array.isArray(opened))opened=[];
    if(!opened.includes(openedAppId)){opened.push(openedAppId);localStorage.setItem('blackSantaOpenedApps',JSON.stringify(opened))}
    const allApps=['photos','camera','kakao','map','anagram','reverse','mock-instagram','frequency'];
    const allOpened=allApps.every(id=>opened.includes(id));
    let done=[];
    try{done=JSON.parse(localStorage.getItem('blackSantaMissions')||'[]')}catch(e){}
    if(allOpened&&Array.isArray(done)&&!done.includes(3)){
      done.push(3);done.sort();
      localStorage.setItem('blackSantaMissions',JSON.stringify(done));
      localStorage.setItem('mailUpdated',String(Date.now()));
      let pending=[];
      try{pending=JSON.parse(localStorage.getItem('blackSantaPendingHints')||'[]')}catch(e){}
      if(!Array.isArray(pending))pending=[];
      if(!pending.includes(3))pending.push(3);
      localStorage.setItem('blackSantaPendingHints',JSON.stringify(pending));
      localStorage.setItem('blackSantaHomeNotification',JSON.stringify({title:'카카오톡 · 블랙 산타',message:'모든 앱을 확인했어. 모의 인스타 미션 통과야.',time:Date.now(),dismissed:false}));
      const banner=document.querySelector('#instagram-cleared');
      if(banner)banner.textContent='모든 앱을 열었습니다. 모의 인스타 미션 통과!';
    }
  }
}
