const example = (() => {
  const books = [
    { title: '파도의 뒷면', genre: '장편소설', page: 156, total: 240, chapter: '7장 · 물이 빠진 자리',
      note: '조수표에 없는 섬을 찾아 떠나는 두 자매. 썰물에만 열리는 길 끝에서 오래된 등대 일지를 발견한다.' },
    { title: '새벽의 온실', genre: '산문집', page: 42, total: 168, chapter: '3장 · 밤새 자란 잎',
      note: '아무도 찾지 않는 식물원에서 이른 새벽을 보내는 정원사의 기록. 손바닥만 한 잎에도 계절이 담겨 있다.' },
    { title: '우체국 옥상', genre: '단편소설', page: 184, total: 200, chapter: '9장 · 일요일의 배달',
      note: '문을 닫은 우체국 옥상에 놓인 빨간 우편함. 일요일마다 발신인이 없는 편지가 한 통씩 도착한다.' }
  ]
  const steps = [
    { id: 'shelf', label: '목록 배치', heading: '어떤 방식으로 책을 찾고 싶으세요?',
      sub: '같은 세 권을 다른 배치로 비교하세요. 확대하고 책을 누르면 줄거리와 읽은 쪽수가 보여요.',
      options: [
        ['표지 책장', '세 권의 표지를 한눈에 비교', '표지 중심'],
        ['독서 목록', '책마다 읽은 쪽수와 진도를 표시', '정보 중심'],
        ['한 권에 집중', '최근 펼친 책과 다음 읽을 장을 강조', '한 권 강조']
      ] },
    { id: 'ink', label: '표지 색감', heading: '어떤 인쇄 색감이 마음에 드세요?',
      sub: '목록 배치와 책의 그림은 그대로 두고, 표지의 색 조합만 바꿨어요.',
      options: [
        ['원색 판화', '선명한 파랑과 주황, 깊은 녹색', '강한 보색 대비'],
        ['봄날의 수채', '살구와 연보라, 부드러운 청록', '밝은 파스텔'],
        ['먹빛과 황동', '짙은 먹색에 금빛으로 포인트', '저채도와 금색']
      ] }
  ].map(step => ({
    ...step,
    options: step.options.map(([title, description, trait], n) => (
      { id: step.id + '-' + n, title, description, trait, n }
    ))
  }))

  // Paper, ink, accent and shadow for each illustrated cover.
  const inks = [
    [['#1446ae','#fff2c7','#ff7840','#082969'], ['#ffdb58','#194632','#ff5e31','#09654e'], ['#f05732','#fff1d7','#ffce6a','#742641']],
    [['#c9e5ee','#29376a','#fb897a','#6c86bf'], ['#f8d8d1','#34473d','#ad75b9','#6ca795'], ['#dbcbf6','#4a2f66','#eaf7b7','#a1789b']],
    [['#202a36','#ebd29c','#ce9356','#455668'], ['#ebdfc2','#383b33','#b58140','#68684e'], ['#4c3934','#f6e7bf','#c59353','#1b2029']]
  ]
  const drawings = [
    // Rising sun, ink contour waves and a small sailing boat.
    `<circle cx="110" cy="111" r="37" fill="var(--b-accent)"/>
     <path d="M0 145Q39 105 88 141T177 126V216H0Z" fill="var(--b-deep)"/>
     <g fill="none" stroke="currentColor" stroke-width="1.65">
       ${Array.from({length: 10}, (_, n) => `<path d="M-8 ${152+n*6}q34 ${-42+n*2} 88 -5t94 -9"/>`).join('')}
     </g>
     <path d="M40 124l20-34v34zM65 106v18h11zM37 128h41l-7 6H45Z" fill="currentColor"/>`,
    // A vaulted greenhouse with a single vermilion flower.
    `<g fill="none" stroke="currentColor" stroke-width="2">
       <path d="M26 199v-72a55 55 0 01110 0v72zM43 199v-72a38 55 0 0176 0v72M81 72v127M26 126h110M26 170h110"/>
     </g>
     <path d="M80 200Q12 194 8 135q55 3 72 65m2 0q13-68 76-72-4 54-76 72m0-2q-40-39-27-84 34 27 27 84" fill="var(--b-deep)"/>
     <path d="M82 199Q75 148 105 114" stroke="currentColor" stroke-width="3" fill="none"/>
     <g transform="translate(105 111)" fill="var(--b-accent)">
       ${Array.from({length: 7}, (_, n) => `<ellipse cy="-12" rx="8" ry="14" transform="rotate(${n*360/7})"/>`).join('')}
       <circle r="6" fill="var(--b-page)"/>
     </g>`,
    // Envelope over an angular rooftop skyline.
    `<circle cx="53" cy="114" r="39" fill="var(--b-accent)"/>
     <path d="M0 158l44-23v14l52-26v43l64-33v80H0Z" fill="var(--b-deep)"/>
     <path d="M0 170l45-21v15l50-25v45l65-36v65H0Z" fill="var(--b-accent)"/>
     <path d="M0 201l68-32v21l33-17v21l59-30v52H0Z" fill="var(--b-deep)"/>
     <g transform="translate(82 94) rotate(-22)">
       <rect width="55" height="34" fill="currentColor"/>
       <path d="M0 0l27 21L55 0M0 34l20-18M55 34L35 16" stroke="var(--b-deep)" stroke-width="2" fill="none"/>
     </g>`
  ]
  function cover(n) {
    return `<span class="book-art" aria-hidden="true"><svg viewBox="0 0 160 236" focusable="false">
      <rect width="160" height="236" fill="var(--b-page)"/>
      <g fill="currentColor" font-family="inherit" text-anchor="middle">
        <text x="80" y="26" font-size="10" letter-spacing="2">서가 · 0${n+1}</text>
        <text x="80" y="55" font-size="22" font-weight="700" letter-spacing="-1.2">${books[n].title}</text>
      </g>
      ${drawings[n]}
      <rect y="214" width="160" height="22" fill="var(--b-page)"/>
      <text x="80" y="229" fill="currentColor" font-family="inherit" text-anchor="middle" font-size="10" letter-spacing="2">${books[n].genre}</text>
    </svg></span>`
  }
  function entry(n, detail = false) {
    const book = books[n]
    const pct = Math.round(book.page / book.total * 100)
    const tag = detail ? 'div' : 'button'
    const attrs = detail ? '' : `type="button" data-book="${n}" aria-label="${book.title} 상세 보기"`
    return `<${tag} class="book-item book-no-${n}" ${attrs}>
      ${cover(n)}
      <span class="book-data">
        <span class="book-genre">${book.genre}</span>
        <strong>${book.title}</strong>
        <span class="book-chapter">${book.chapter}</span>
        <span class="book-meter"><span class="book-rule"><i style="width:${pct}%"></i></span><b>${pct}%</b></span>
        <span class="book-pages">${book.page} / ${book.total}쪽</span>
      </span>
    </${tag}>`
  }
  function render(choices, idx, live) {
    const layout = choices[0]?.n ?? 0
    const palette = choices[1]?.n ?? 0
    const colors = inks[palette].map(([paper, ink, accent, deep], n) =>
      `--paper${n}:${paper};--ink${n}:${ink};--spot${n}:${accent};--deep${n}:${deep}`).join(';')
    return `<div class="books ${live ? 'live' : 'mini'}" style="${colors}" ${live ? '' : 'inert aria-hidden="true"'}>
      <div class="book-shelf book-layout-${layout}">
        <div class="book-heading">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M2 3q5-1 9 2v16q-4-3-9-2ZM22 3q-5-1-9 2v16q4-3 9-2Z"/>
          </svg>
          <strong>나만의 서재</strong>
        </div>
        <div class="book-section"><b>${layout === 2 ? '최근에 펼친 책' : '읽고 있는 책'}</b><span></span><small>3권</small></div>
        <div class="book-entries">${books.map((_, n) => entry(n)).join('')}</div>
      </div>
      <div class="book-panel" hidden></div>
    </div>`
  }
  function connect(root) {
    const shelf = root.querySelector('.book-shelf')
    const panel = root.querySelector('.book-panel')
    let previous
    function select(event) {
      const button = event.target.closest('[data-book]')
      if (button) {
        previous = button
        const n = Number(button.dataset.book)
        panel.innerHTML = `<button type="button" data-book-back>${ic('left',17)} 서재로 돌아가기</button>
          ${entry(n, true)}<div class="book-note">${books[n].note}</div>`
        shelf.hidden = true
        panel.hidden = false
        panel.querySelector('[data-book-back]').focus()
      } else if (event.target.closest('[data-book-back]')) {
        panel.hidden = true
        shelf.hidden = false
        previous.focus()
      }
    }
    root.addEventListener('click', select)
    return () => root.removeEventListener('click', select)
  }
  return {
    id: 'reading-list', project: '독서 목록', key: 'design-press.reading-list.v1',
    notice: '책을 눌러 줄거리와 읽은 쪽수를 확인하세요. 책과 독서 기록은 모두 가상입니다.',
    steps, render, connect
  }
})();
