function updateClock(){document.querySelector('#clock').textContent=new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}
function updateProgress(){const done=JSON.parse(localStorage.getItem('blackSantaMissions')||'[]');const n=Math.min(done.length,4);document.querySelector('#progress-count').textContent=Math.round(n*25);document.querySelector('#progress-bar').style.width=`${n*25}%`;document.querySelector('#progress-label').textContent=`미션 ${n} / 4 완료`}updateClock();updateProgress();setInterval(updateClock,30000);addEventListener('storage',updateProgress);

// 미션 완료 후 카카오톡 알림을 홈 화면에 표시합니다.
const homeAlert=document.querySelector('#home-alert');
const homeAlertText=document.querySelector('#home-alert-text');
const homeAlertTitle=document.querySelector('#home-alert-title');
function renderHomeAlert(){
  if(!homeAlert)return;
  let data=null;
  try{data=JSON.parse(localStorage.getItem('blackSantaHomeNotification')||'null')}catch(e){}
  if(!data||data.dismissed){homeAlert.classList.remove('show');return}
  homeAlertTitle.textContent=data.title||'카카오톡 · 친구들 단톡방';
  homeAlertText.textContent=data.message||'새 메시지가 도착했습니다.';
  homeAlert.classList.add('show');
}
function dismissHomeAlert(){
  let data=null;try{data=JSON.parse(localStorage.getItem('blackSantaHomeNotification')||'null')}catch(e){}
  if(data){data.dismissed=true;localStorage.setItem('blackSantaHomeNotification',JSON.stringify(data))}
  homeAlert?.classList.remove('show');
}
homeAlert?.addEventListener('click',event=>{
  if(event.target.closest('.home-alert-close')){event.stopPropagation();dismissHomeAlert();return}
  dismissHomeAlert();location.href='mail.html';
});
// 잠금화면에서 스와이프해 들어온 경우, 홈 화면 표시 후 2.5초 뒤 알립니다.
if(sessionStorage.getItem('blackSantaJustUnlocked')==='yes'){
  sessionStorage.removeItem('blackSantaJustUnlocked');
  const friendMessage={who:'나연',text:'얘들아, 블랙산타 얘기 들었어? 오늘 학교에서 이상한 걸 봤어.'};
  setTimeout(()=>{
    localStorage.setItem('blackSantaHomeNotification',JSON.stringify({title:'카카오톡 · 친구들 단톡방',message:`${friendMessage.who}: ${friendMessage.text}`,time:Date.now(),dismissed:false}));
    renderHomeAlert();
  },2500);
}
addEventListener('storage',event=>{if(event.key==='blackSantaHomeNotification')renderHomeAlert()});


// 미션 앱은 해당 QR을 카메라로 스캔한 뒤 열 수 있습니다.
const missionAppLinks=[...document.querySelectorAll('[data-mission-app]')];
const lockToast=document.querySelector('#toast');
let lockToastTimer;
function unlockedMissionApps(){
  try{const value=JSON.parse(localStorage.getItem('blackSantaUnlockedApps')||'[]');return Array.isArray(value)?value:[]}catch(e){return[]}
}
function showLockedToast(){
  if(!lockToast)return;
  lockToast.textContent='앱이 잠겨 있습니다.';
  lockToast.classList.add('show');
  clearTimeout(lockToastTimer);
  lockToastTimer=setTimeout(()=>lockToast.classList.remove('show'),2200);
}
function updateMissionAppLocks(){
  const unlocked=unlockedMissionApps();
  missionAppLinks.forEach(link=>{
    const isLocked=!unlocked.includes(link.dataset.missionApp);
    link.classList.toggle('is-locked',isLocked);
    link.setAttribute('aria-label',isLocked?`${link.textContent.trim()} · 잠김`:link.textContent.trim());
  });
}
missionAppLinks.forEach(link=>link.addEventListener('click',event=>{
  if(!unlockedMissionApps().includes(link.dataset.missionApp)){event.preventDefault();showLockedToast()}
}));
updateMissionAppLocks();
addEventListener('storage',event=>{if(event.key==='blackSantaUnlockedApps')updateMissionAppLocks()});
if(sessionStorage.getItem('blackSantaLockedAttempt')==='yes'){sessionStorage.removeItem('blackSantaLockedAttempt');showLockedToast()}
