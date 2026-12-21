/* 포함된 지도 칸을 누르면 장소명과 위치 단어 세 개를 팝업으로 표시합니다. */
const popup = document.querySelector('#word-popup');
const placeLabel = document.querySelector('#popup-place');
const wordsContainer = document.querySelector('#popup-words');

document.querySelectorAll('button.room[data-words]').forEach((room) => {
  room.addEventListener('click', () => {
    document.querySelector('#popup-title').textContent = '위치 단서';
    placeLabel.textContent = room.dataset.place;
    wordsContainer.replaceChildren(...room.dataset.words.split(' ').map((word) => {
      const item = document.createElement('span');
      item.textContent = word;
      return item;
    }));
    popup.showModal();
  });
});

document.querySelector('#popup-close').addEventListener('click', () => popup.close());
popup.addEventListener('click', (event) => {
  if (event.target === popup) popup.close();
});

// 좁은 화면에서 배치도의 양 끝 교실도 버튼으로 확인할 수 있습니다.
const mapScroll=document.querySelector('#map-scroll');
document.querySelector('#map-left')?.addEventListener('click',()=>mapScroll.scrollTo({left:0,behavior:'smooth'}));
document.querySelector('#map-right')?.addEventListener('click',()=>mapScroll.scrollTo({left:mapScroll.scrollWidth,behavior:'smooth'}));
