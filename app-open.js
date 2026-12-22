/* Record the four QR-locked mission apps when each page opens. */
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
const missionApps=['anagram','reverse','mock-instagram','frequency'];
// Migrate mission app visits stored by the previous all-app tracker.
if(!localStorage.getItem('blackSantaOpenedMissionApps')){
  let previouslyOpened=[];
  try{previouslyOpened=JSON.parse(localStorage.getItem('blackSantaOpenedApps')||'[]')}catch(e){}
  if(Array.isArray(previouslyOpened)){
    const migrated=missionApps.filter(id=>previouslyOpened.includes(id));
    if(migrated.length)localStorage.setItem('blackSantaOpenedMissionApps',JSON.stringify(migrated));
  }
}
if(openedAppId&&missionApps.includes(openedAppId)){
  let unlocked=[];
  try{unlocked=JSON.parse(localStorage.getItem('blackSantaUnlockedApps')||'[]')}catch(e){}
  if(!Array.isArray(unlocked))unlocked=[];
  if(unlocked.includes(openedAppId)){
    let opened=[];
    try{opened=JSON.parse(localStorage.getItem('blackSantaOpenedMissionApps')||'[]')}catch(e){}
    if(!Array.isArray(opened))opened=[];
    if(!opened.includes(openedAppId)){
      opened.push(openedAppId);
      localStorage.setItem('blackSantaOpenedMissionApps',JSON.stringify(opened));
    }
    const allMissionAppsOpened=missionApps.every(id=>opened.includes(id));
    let done=[];
    try{done=JSON.parse(localStorage.getItem('blackSantaMissions')||'[]')}catch(e){}
    if(allMissionAppsOpened&&Array.isArray(done)&&!done.includes(3)){
      done.push(3);done.sort();
      localStorage.setItem('blackSantaMissions',JSON.stringify(done));
      localStorage.setItem('mailUpdated',String(Date.now()));
      let pending=[];
      try{pending=JSON.parse(localStorage.getItem('blackSantaPendingHints')||'[]')}catch(e){}
      if(!Array.isArray(pending))pending=[];
      if(!pending.includes(3))pending.push(3);
      localStorage.setItem('blackSantaPendingHints',JSON.stringify(pending));
      localStorage.setItem('blackSantaHomeNotification',JSON.stringify({title:'카카오톡 · 블랙 산타',message:'네 미션 앱을 모두 열었어. 모의 인스타 미션 통과야.',time:Date.now(),dismissed:false}));
      const banner=document.querySelector('#instagram-cleared');
      if(banner)banner.textContent='네 미션 앱을 모두 열었습니다. 모의 인스타 미션 통과!';
    }
  }
}
