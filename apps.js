/* 미션 진행 기록 */
const missionNames=['인형 1 · 음성 암호','인형 2 · 역재생 음원','인형 3 · BLACKSANTA 게시물','인형 4 · 모스 부호 세 단어'];
function completed(){return JSON.parse(localStorage.getItem('blackSantaMissions')||'[]')}
function completeMission(number,redirect=true){const done=completed();if(!done.includes(number)){done.push(number);done.sort();localStorage.setItem('blackSantaMissions',JSON.stringify(done));localStorage.setItem('mailUpdated',String(Date.now()))}if(redirect)location.href='mail.html'}
function showMissionMessage(text){const result=document.querySelector('.mission-result');if(result)result.textContent=text}

// 인형 1 음성: 페이지 진입 시 자동 재생을 시도합니다.
const clueAudio=document.querySelector('#clue-audio');
if(clueAudio){
  const message=document.querySelector('#audio-message');
  clueAudio.play().then(()=>{message.textContent='단서 음성이 재생 중입니다.'}).catch(()=>{message.textContent='브라우저가 자동 재생을 막았어요. 재생 버튼을 눌러 음성을 들어주세요.'});
  clueAudio.addEventListener('ended',()=>{message.textContent='음성 단서가 끝났어요. 힌트를 바탕으로 비밀번호를 입력하세요.'});
}

// 미션 1: 정답 SILENT를 입력해야 통과
const check=document.querySelector('#check');if(check)check.onclick=()=>{const ok=document.querySelector('#password').value.trim().toUpperCase()==='SILENT';document.querySelector('#result').textContent=ok?'정답입니다. 다음 단서 사진을 확인하세요.':'암호가 맞지 않습니다.';if(ok){document.querySelector('#next-photo')?.classList.remove('hidden');completeMission(1)}};

// 인스타 계정 화면에서 BLACKSANTA 게시물을 열고 두 이미지의 이진수를 각각 해독해야 통과
const post=document.querySelector('#black-santa');if(post)post.onclick=()=>document.querySelector('#binary-clues').classList.remove('hidden');
const decodedBinary=new Set();document.querySelectorAll('.decode-binary').forEach(button=>button.onclick=()=>{const id=button.dataset.target;const out=id==='binary-one'?'out-one':'out-two';const bits=document.querySelector('#'+id).value.replace(/\s/g,'');const bytes=bits.match(/[01]{8}/g)||[];const decoded=bytes.map(byte=>String.fromCharCode(parseInt(byte,2))).join('');document.querySelector('#'+out).textContent=decoded||'8자리 단위의 이진수를 입력하세요.';if(decoded)decodedBinary.add(id);if(decodedBinary.has('binary-one')&&decodedBinary.has('binary-two'))completeMission(3)});

// 미션 2: 제공된 오디오를 가져와 샘플 단위로 뒤집어 재생합니다.
const audioInput=document.querySelector('#audio-file');
if(document.querySelector('#play-reverse')){
  let context,buffer,source;
  const player=document.querySelector('#audio-player');
  const status=document.querySelector('#audio-result');
  async function loadAudioFromUrl(url){
    context ||= new(window.AudioContext||window.webkitAudioContext)();
    const response=await fetch(url);
    if(!response.ok) throw new Error('음원을 불러오지 못했습니다.');
    buffer=await context.decodeAudioData(await response.arrayBuffer());
    status.textContent='제공된 음원이 준비됐어요. 역재생해 단서를 들어보세요.';
  }
  loadAudioFromUrl('assets/AI_Voiceover_3_reversed.wav').catch(()=>{status.textContent='음원 파일을 불러오지 못했습니다. 페이지와 assets 폴더가 같은 서버에 있는지 확인하세요.'});
  if(audioInput) audioInput.onchange=async()=>{const file=audioInput.files[0];if(!file)return;try{context ||= new(window.AudioContext||window.webkitAudioContext)();buffer=await context.decodeAudioData(await file.arrayBuffer());player.src=URL.createObjectURL(file);status.textContent='선택한 음원이 준비됐어요.'}catch{status.textContent='이 음원 파일을 읽을 수 없습니다.'}};
  document.querySelector('#play-reverse').onclick=async()=>{
    if(!buffer){status.textContent='음원을 불러오는 중입니다. 잠시 후 다시 눌러주세요.';return}
    await context.resume();if(source){try{source.stop()}catch{}}
    const reversed=context.createBuffer(buffer.numberOfChannels,buffer.length,buffer.sampleRate);
    for(let channel=0;channel<buffer.numberOfChannels;channel++)reversed.copyToChannel(Float32Array.from(buffer.getChannelData(channel)).reverse(),channel);
    source=context.createBufferSource();source.buffer=reversed;source.connect(context.destination);
    source.onended=()=>completeMission(2);source.start();status.textContent='역재생 중입니다. 끝까지 들으면 미션이 완료돼요.';
  };
}

// 미션 4: 모스 부호를 해독해 정확히 세 단어를 얻으면 통과
const morseInput=document.querySelector('#morse-input');
if(morseInput){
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
    completeMission(4,false);
    status.textContent='미션 4 통과 · 성취율이 반영됐어요.';
    document.querySelector('#map-link').classList.remove('hidden');
  };
}

// 사진 앱에 사용자가 고른 단서 이미지를 보관
const photoUpload=document.querySelector('#photo-upload');function renderPhotos(){const grid=document.querySelector('#photo-grid');if(!grid)return;grid.innerHTML='';JSON.parse(localStorage.getItem('cluePhotos')||'[]').forEach(src=>{const image=new Image();image.src=src;grid.append(image)})}if(photoUpload)photoUpload.onchange=()=>{const saved=JSON.parse(localStorage.getItem('cluePhotos')||'[]');[...photoUpload.files].forEach(file=>{const reader=new FileReader();reader.onload=()=>{saved.push(reader.result);localStorage.setItem('cluePhotos',JSON.stringify(saved));renderPhotos()};reader.readAsDataURL(file)})};renderPhotos();
// 미션 통과 후 메일함에 순서대로 진행 내용을 표시
const mailList=document.querySelector('#mail-list');if(mailList){const done=completed();mailList.innerHTML=missionNames.map((name,index)=>`<article class="mail-item"><b>${done.includes(index+1)?'✓':'✉'} ${name}</b><p>${done.includes(index+1)?'통과 완료 · 다음 순서의 미션 안내':'아직 도착한 메일이 없습니다.'}</p></article>`).join('')}
// 카메라 QR: 미션 앱 또는 최종 크레딧 페이지로 이동
const startQR=document.querySelector('#start-qr');
if(startQR) startQR.onclick=async()=>{
  const status=document.querySelector('#camera-status'),video=document.querySelector('#qr-camera');
  if(!('BarcodeDetector' in window)){status.textContent='이 브라우저는 QR 인식을 지원하지 않습니다.';return}
  try{
    const detector=new BarcodeDetector({formats:['qr_code']});
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    video.srcObject=stream;await video.play();status.textContent='QR 코드를 비춰주세요.';
    async function scan(){
      if(!stream.active)return;
      for(const code of await detector.detect(video)){
        const raw=code.rawValue.trim();
        const creditsQR=raw==='black-santa:credits'||/\/credits\.html(?:$|[?#])/.test(raw);
        if(creditsQR){
          const done=completed();
          if(done.length>=4){stream.getTracks().forEach(track=>track.stop());location.href='credits.html';return}
          status.textContent=`아직 성취율이 100%가 아니에요 (${done.length*25}%). 네 미션을 모두 통과하세요.`;
          continue;
        }
        const match=raw.match(/^black-santa:(anagram|reverse|mock-instagram|frequency)$/);
        if(match){
          stream.getTracks().forEach(track=>track.stop());
          if(localStorage.getItem('blackSantaIntroSeen')!=='yes'){
            localStorage.setItem('blackSantaIntroSeen','yes');localStorage.setItem('blackSantaFirstQr',match[1]);location.href='lock.html';
          }else location.href=match[1]+'.html';
          return;
        }
      }
      requestAnimationFrame(scan);
    }
    scan();
  }catch{status.textContent='카메라 권한이 필요합니다. HTTPS 또는 로컬 서버에서 실행해주세요.'}
};
