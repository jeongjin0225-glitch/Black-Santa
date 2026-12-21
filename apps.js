/* 미션 앱 QR 잠금 */
function unlockedMissionApps(){try{const value=JSON.parse(localStorage.getItem('blackSantaUnlockedApps')||'[]');return Array.isArray(value)?value:[]}catch(e){return[]}}
function unlockMissionApp(id){const apps=unlockedMissionApps();if(!apps.includes(id)){apps.push(id);localStorage.setItem('blackSantaUnlockedApps',JSON.stringify(apps))}}
const nativeQrId=new URLSearchParams(location.search).get('qr');
const pageMissionIds={
  '/anagram.html':'anagram',
  '/reverse.html':'reverse',
  '/mock-instagram.html':'mock-instagram',
  '/frequency.html':'frequency'
};
const pageMissionId=pageMissionIds[location.pathname];
if(nativeQrId&&pageMissionId===nativeQrId){
  unlockMissionApp(nativeQrId);
  recordMissionQR(nativeQrId);
  if(nativeQrId==='mock-instagram'&&localStorage.getItem('blackSantaInstagramQrHintDelivered')!=='yes'){
    localStorage.setItem('blackSantaInstagramQrHintPending','yes');
    localStorage.setItem('blackSantaHomeNotification',JSON.stringify({title:'카카오톡 · 블랙 산타',message:'세 번째 장소 힌트가 도착했어요.',time:Date.now(),dismissed:false}));
  }
}
const currentMissionApp=document.querySelector('#check')?'anagram':document.querySelector('#wave-amplitude')?'reverse':document.querySelector('#instagram-cleared')?'mock-instagram':document.querySelector('#decode-morse')?'frequency':null;
if(currentMissionApp&&!unlockedMissionApps().includes(currentMissionApp)){sessionStorage.setItem('blackSantaLockedAttempt','yes');location.replace('index.html')}

/* 미션 진행 기록 */
const missionNames=['인형 1 · 음성 암호','인형 2 · 주파수 파형 맞추기','인형 3 · BLACKSANTA 게시물','인형 4 · 모스 부호 세 단어'];
function completed(){return JSON.parse(localStorage.getItem('blackSantaMissions')||'[]')}
function completeMission(number,redirect=true){const done=completed();if(!done.includes(number)){done.push(number);done.sort();localStorage.setItem('blackSantaMissions',JSON.stringify(done));localStorage.setItem('mailUpdated',String(Date.now()));localStorage.setItem('blackSantaHomeNotification',JSON.stringify({message:`미션 ${number}을 통과했어요. 다음 단서가 도착했어요.`,time:Date.now(),dismissed:false}));const pending=JSON.parse(localStorage.getItem('blackSantaPendingHints')||'[]');if(!pending.includes(number)){pending.push(number);pending.sort((a,b)=>a-b);localStorage.setItem('blackSantaPendingHints',JSON.stringify(pending))}}if(redirect)location.href='mail.html'}
function showMissionMessage(text){const result=document.querySelector('.mission-result');if(result)result.textContent=text}
function showAlreadyCleared(number){
  if(!completed().includes(number))return false;
  const shell=document.querySelector('.app-shell');
  const banner=document.createElement('div');banner.className='completed-banner';banner.textContent='이미 클리어한 미션입니다.';
  shell?.querySelector('.page-head')?.insertAdjacentElement('afterend',banner);
  shell?.querySelectorAll('button,input,textarea').forEach(control=>control.disabled=true);
  shell?.querySelectorAll('audio').forEach(audio=>{audio.pause();audio.controls=false});
  return true;
}
const instagramHomeCleared=document.querySelector('#instagram-cleared');if(instagramHomeCleared&&completed().includes(3))instagramHomeCleared.textContent='이미 클리어한 미션입니다.';
const instagramKakaoAlert=document.querySelector('#instagram-kakao-alert');if(instagramKakaoAlert&&localStorage.getItem('blackSantaInstagramQrHintPending')==='yes')instagramKakaoAlert.classList.remove('hidden');
const alreadyCleared = document.querySelector('#check') ? showAlreadyCleared(1)
  : document.querySelector('#wave-amplitude') ? showAlreadyCleared(2)
  : document.querySelector('#black-santa') ? showAlreadyCleared(3)
  : document.querySelector('#decode-morse') ? showAlreadyCleared(4) : false;
function tryCompleteInstagram(){
  const scans=JSON.parse(localStorage.getItem('blackSantaScannedQRs')||'[]');
  if(localStorage.getItem('blackSantaInstagramSolved')==='yes'&&scans.length>=4&&!completed().includes(3)){completeMission(3,false);showAlreadyCleared(3)}
}

// 인형 1 음성: 페이지 진입 시 자동 재생을 시도합니다.
const clueAudio=document.querySelector('#clue-audio');
if(clueAudio&&!alreadyCleared){
  const message=document.querySelector('#audio-message');
  clueAudio.play().then(()=>{message.textContent='단서 음성이 재생 중입니다.'}).catch(()=>{message.textContent='브라우저가 자동 재생을 막았어요. 재생 버튼을 눌러 음성을 들어주세요.'});
  clueAudio.addEventListener('ended',()=>{message.textContent='음성 단서가 끝났어요. 힌트를 바탕으로 비밀번호를 입력하세요.'});
}

// 미션 1: 정답 SILENT를 입력해야 통과
const check=document.querySelector('#check');if(check&&!alreadyCleared)check.onclick=()=>{const ok=document.querySelector('#password').value.trim().toUpperCase()==='SILENT';document.querySelector('#result').textContent=ok?'정답입니다. 다음 단서 사진을 확인하세요.':'암호가 맞지 않습니다.';if(ok){document.querySelector('#next-photo')?.classList.remove('hidden');completeMission(1)}};

// 인스타 계정 화면에서 BLACKSANTA 게시물을 열고 두 이미지의 이진수를 각각 해독해야 통과
const post=document.querySelector('#black-santa');if(post)post.onclick=()=>document.querySelector('#binary-clues').classList.remove('hidden');
const decodedBinary=new Set();document.querySelectorAll('.decode-binary').forEach(button=>button.onclick=()=>{const id=button.dataset.target;const out=id==='binary-one'?'out-one':'out-two';const bits=document.querySelector('#'+id).value.replace(/\s/g,'');const bytes=bits.match(/[01]{8}/g)||[];const decoded=bytes.map(byte=>String.fromCharCode(parseInt(byte,2))).join('');document.querySelector('#'+out).textContent=decoded||'8자리 단위의 이진수를 입력하세요.';if(decoded)decodedBinary.add(id);if(decodedBinary.has('binary-one')&&decodedBinary.has('binary-two')){localStorage.setItem('blackSantaInstagramSolved','yes');document.querySelector('#binary-clues .hint')?.insertAdjacentText('beforeend',' 두 단서를 확인했어요. 4번째 QR 스캔 때 미션이 완료됩니다.');tryCompleteInstagram()}});

// 미션 2: 진폭과 파동 수를 조절해 고정 파형과 일치시키면 통과
const amplitudeControl=document.querySelector('#wave-amplitude');
const waveCountControl=document.querySelector('#wave-count');
if(amplitudeControl&&waveCountControl&&!alreadyCleared){
  const target={amplitude:60,count:5};
  const reference=document.querySelector('#reference-wave');
  const adjustable=document.querySelector('#adjustable-wave');
  const amplitudeValue=document.querySelector('#amplitude-value');
  const countValue=document.querySelector('#wave-count-value');
  const status=document.querySelector('#wave-status');
  function wavePath(amplitude,count){
    const center=50,scale=0.42,points=[];
    for(let x=0;x<=320;x+=2){
      const y=center-Math.sin((x/320)*Math.PI*2*count)*amplitude*scale;
      points.push(`${x===0?'M':'L'}${x} ${y.toFixed(2)}`);
    }
    return points.join(' ');
  }
  function updateWave(){
    const amplitude=Number(amplitudeControl.value),count=Number(waveCountControl.value);
    reference.setAttribute('d',wavePath(target.amplitude,target.count));
    adjustable.setAttribute('d',wavePath(amplitude,count));
    amplitudeValue.textContent=`${amplitude}%`;
    countValue.textContent=`${count}회`;
    const matched=amplitude===target.amplitude&&count===target.count;
    if(matched){
      status.textContent='파형이 일치했습니다. 미션을 통과했어요.';
      if(!completed().includes(2))completeMission(2);
      return;
    }
    status.textContent='진폭과 파동 수를 조절해 기준 파동과 같은 모양을 만드세요.';
  }
  amplitudeControl.addEventListener('input',updateWave);
  waveCountControl.addEventListener('input',updateWave);
  updateWave();
}

// 미션 4: 모스 부호를 해독해 정확히 세 단어를 얻으면 통과
const morseInput=document.querySelector('#morse-input');
if(morseInput&&!alreadyCleared){
  const alphabet={'.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G','....':'H','..':'I','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','.--.':'P','--.-':'Q','.-.':'R','...':'S','-':'T','..-':'U','...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z','-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9'};
  document.querySelector('#decode-morse').onclick=()=>{
    const raw=morseInput.value.trim();
    const words=raw?raw.split('/').map(word=>word.trim()).filter(Boolean).map(word=>word.split(/\s+/).map(code=>alphabet[code]||'?').join('')):[];
    const valid=words.length===3&&words.every(word=>word.length>0&&!word.includes('?'));
    const output=document.querySelector('#morse-output');
    const status=document.querySelector('#mission-status');
    if(!valid){output.textContent=words.length?`읽은 내용: ${words.join(' ')} — 정확한 세 단어가 되도록 다시 확인하세요.`:'모스 부호를 입력하세요. 단어는 / 로 구분합니다.';status.textContent='';document.querySelector('#map-link').classList.add('hidden');return}
    output.textContent=`해독한 세 단어: ${words.join(' · ')}`;
    localStorage.setItem('blackSantaMorseWords',JSON.stringify(words));
    localStorage.setItem('blackSantaMorseSolved','yes');
    status.textContent='세 단어를 확인했어요. 마지막 QR을 스캔하면 미션이 완료됩니다.';
    document.querySelector('#map-link').classList.remove('hidden');
  };
}

// 사진 앱에 사용자가 고른 단서 이미지를 보관
const photoUpload=document.querySelector('#photo-upload');function renderPhotos(){const grid=document.querySelector('#photo-grid');if(!grid)return;grid.innerHTML='';JSON.parse(localStorage.getItem('cluePhotos')||'[]').forEach(src=>{const image=new Image();image.src=src;grid.append(image)})}if(photoUpload)photoUpload.onchange=()=>{const saved=JSON.parse(localStorage.getItem('cluePhotos')||'[]');[...photoUpload.files].forEach(file=>{const reader=new FileReader();reader.onload=()=>{saved.push(reader.result);localStorage.setItem('cluePhotos',JSON.stringify(saved));renderPhotos()};reader.readAsDataURL(file)})};renderPhotos();
// 미션 통과 후 메일함에 순서대로 진행 내용을 표시
const mailList=document.querySelector('#mail-list');if(mailList){const done=completed();mailList.innerHTML=missionNames.map((name,index)=>`<article class="mail-item"><b>${done.includes(index+1)?'✓':'✉'} ${name}</b><p>${done.includes(index+1)?'통과 완료 · 다음 순서의 미션 안내':'아직 도착한 메일이 없습니다.'}</p></article>`).join('')}
// 미션 QR을 한 번씩 기록하고, 네 번째 QR에서 모의 인스타 미션을 반영합니다.
function recordMissionQR(id){
  let scans=[];try{scans=JSON.parse(localStorage.getItem('blackSantaScannedQRs')||'[]')}catch(e){}
  if(!scans.includes(id))scans.push(id);
  localStorage.setItem('blackSantaScannedQRs',JSON.stringify(scans));
  if(scans.length>=4&&localStorage.getItem('blackSantaInstagramSolved')==='yes'&&!completed().includes(3))completeMission(3,false);
}
function finishWithFinalQR(status,stream){
  const done=completed();
  const ready=done.includes(1)&&done.includes(2)&&done.includes(3)&&localStorage.getItem('blackSantaMorseSolved')==='yes';
  if(!ready){status.textContent=`아직 마지막 QR을 열 수 없어요 (${done.length*25}%). 앞 미션을 통과하고 모스 부호 세 단어를 해독하세요.`;return false}
  if(!done.includes(4))completeMission(4,false);
  stream.getTracks().forEach(track=>track.stop());location.href='credits.html';return true;
}
const startQR=document.querySelector('#start-qr');
if(startQR)startQR.onclick=async()=>{
  const status=document.querySelector('#camera-status'),video=document.querySelector('#qr-camera');
  try{
    if(!navigator.mediaDevices?.getUserMedia){status.textContent='이 브라우저에서 카메라를 사용할 수 없습니다. HTTPS 주소로 접속해 주세요.';return}
    const detector='BarcodeDetector'in window?new BarcodeDetector({formats:['qr_code']}):null;
    if(!detector&&!window.jsQR){status.textContent='QR 해독기를 불러오지 못했습니다. 인터넷 연결 후 페이지를 새로고침해 주세요.';return}
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d',{willReadFrequently:true});
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});
    video.srcObject=stream;await video.play();status.textContent='QR 코드를 비춰주세요.';
    async function scan(){
      if(!stream.active)return;
      let codes=[];
      if(detector){
        try{codes=await detector.detect(video)}catch(e){}
      }else{
        const scale=Math.min(1,640/(video.videoWidth||640));
        canvas.width=Math.max(1,Math.round((video.videoWidth||640)*scale));
        canvas.height=Math.max(1,Math.round((video.videoHeight||480)*scale));
        context.drawImage(video,0,0,canvas.width,canvas.height);
        const pixels=context.getImageData(0,0,canvas.width,canvas.height);
        const decoded=window.jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'});
        if(decoded)codes=[{rawValue:decoded.data}];
      }
      for(const code of codes){
        const raw=code.rawValue.trim();
        let urlCode=null;
        try{
          const scannedUrl=new URL(raw);
          const allowedHost=scannedUrl.origin===location.origin||scannedUrl.hostname==='black-santa-five.vercel.app';
          if(allowedHost){
            urlCode=scannedUrl.searchParams.get('qr');
            if(!urlCode){
              const page=scannedUrl.pathname.split('/').filter(Boolean).pop()||'';
              urlCode=page.replace(/\.html$/,'');
            }
          }
        }catch(e){}
        if(raw==='black-santa:intro'||urlCode==='intro'||urlCode==='lock'){
          stream.getTracks().forEach(track=>track.stop());
          localStorage.setItem('blackSantaIntroSeen','yes');
          location.href='lock.html';
          return;
        }
        const finalQR=raw==='black-santa:final'||raw==='black-santa:credits'||urlCode==='final'||urlCode==='credits'||/\/(?:final|credits)\.html(?:$|[?#])/.test(raw);
        if(finalQR){if(finishWithFinalQR(status,stream))return;continue}
        const match=raw.match(/^black-santa:(anagram|reverse|mock-instagram|frequency)$/)||((['anagram','reverse','mock-instagram','frequency'].includes(urlCode))?[null,urlCode]:null);
        if(match){
          const id=match[1];unlockMissionApp(id);recordMissionQR(id);
          if(id==='mock-instagram'&&localStorage.getItem('blackSantaInstagramQrHintDelivered')!=='yes'){
            localStorage.setItem('blackSantaInstagramQrHintPending','yes');
            localStorage.setItem('blackSantaHomeNotification',JSON.stringify({title:'카카오톡 · 블랙 산타',message:'세 번째 장소 힌트가 도착했어요.',time:Date.now(),dismissed:false}));
          }
          stream.getTracks().forEach(track=>track.stop());
          location.href=id+'.html';
          return;
        }
      }
      setTimeout(scan,detector?80:180);
    }
    scan();
  }catch{status.textContent='카메라 권한이 필요합니다. HTTPS 또는 로컬 서버에서 실행해주세요.'}
};
