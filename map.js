/* 위치 단어를 지도 칸에 상시 표시하고, 층별 코드 패턴을 유지합니다. */
document.querySelectorAll('.floor-row').forEach((floorRow) => {
  const floor = floorRow.id.replace('rear-', '');
  let codeIndex = 0;
  floorRow.querySelectorAll('.room[data-place]').forEach((room) => {
    const place = room.dataset.place;
    const first = codeIndex;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const words = Array.from({ length: 3 }, (_, offset) => {
      const index = first + offset;
      return index < alphabet.length ? `${alphabet[index]}${floor}` : `0${floor}`;
    });
    codeIndex += 3;
    room.dataset.words = words.join(' ');
    room.replaceChildren();
    const name = document.createElement('span');
    name.className = 'room-name';
    name.textContent = place;
    const wordLine = document.createElement('span');
    wordLine.className = 'room-words';
    wordLine.textContent = words.join(' · ');
    room.append(name, wordLine);
    room.setAttribute('aria-label', `${place}: ${words.join(', ')}`);
  });
});

// 좁은 화면에서 배치도의 양 끝 교실도 버튼으로 확인할 수 있습니다.
const mapScroll = document.querySelector('#map-scroll');
document.querySelector('#map-left')?.addEventListener('click', () => mapScroll.scrollTo({ left: 0, behavior: 'smooth' }));
document.querySelector('#map-right')?.addEventListener('click', () => mapScroll.scrollTo({ left: mapScroll.scrollWidth, behavior: 'smooth' }));
