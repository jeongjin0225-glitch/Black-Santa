/* Optional record of which QR-locked mission apps have been opened. */
const appIdByPage={
  'anagram.html':'anagram',
  'reverse.html':'reverse',
  'mock-instagram.html':'mock-instagram',
  'frequency.html':'frequency'
};
const openedAppId=appIdByPage[location.pathname.split('/').pop()];
if(openedAppId){
  let unlocked=[];
  try{unlocked=JSON.parse(localStorage.getItem('blackSantaUnlockedApps')||'[]')}catch(e){}
  if(Array.isArray(unlocked)&&unlocked.includes(openedAppId)){
    let opened=[];
    try{opened=JSON.parse(localStorage.getItem('blackSantaOpenedMissionApps')||'[]')}catch(e){}
    if(!Array.isArray(opened))opened=[];
    if(!opened.includes(openedAppId)){
      opened.push(openedAppId);
      localStorage.setItem('blackSantaOpenedMissionApps',JSON.stringify(opened));
    }
  }
}
