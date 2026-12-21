/* 잠금화면: 위로 스와이프하면 홈 배경화면으로 이동 */
const screen=document.querySelector('#lock-screen');
const now=new Date();
const clock=new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false});
const date=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'long'});
function updateTime(){const value=clock.format(new Date());document.querySelector('#lock-time').textContent=value;document.querySelector('#lock-clock').textContent=value;document.querySelector('#lock-date').textContent=date.format(new Date())}
updateTime();setInterval(updateTime,30000);
let startY=null;
function begin(event){startY=event.touches?event.touches[0].clientY:event.clientY}
function finish(event){if(startY===null)return;const endY=event.changedTouches?event.changedTouches[0].clientY:event.clientY;const delta=startY-endY;startY=null;if(delta>55)unlock()}
let moving=false;
function unlock(){if(moving)return;moving=true;sessionStorage.setItem('blackSantaJustUnlocked','yes');screen.classList.add('unlocking');setTimeout(()=>location.href='index.html',420)}
screen.addEventListener('touchstart',begin,{passive:true});screen.addEventListener('touchend',finish,{passive:true});screen.addEventListener('pointerdown',begin);screen.addEventListener('pointerup',finish);
