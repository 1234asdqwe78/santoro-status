// api/status.js : 산토로 상태창 카드 이미지 생성 (Node.js 런타임, @vercel/og)

const BASE = 'https://1234asdqwe78.github.io/lkj1234l-3asdl/';

// id: [이름, '나이 · 역할']
const PEOPLE = {
  arturo: ['아르투로 산토로', '67 · 보스'],
  carmine: ['카르미네 산토로', '42 · 장남'],
  dominic: ['도미닉 산토로', '37 · 언더보스'],
  niccolo: ['니콜로 산토로', '31 · 참전 귀환병'],
  lucia: ['루치아 산토로', '23 · 여동생'],
  evelyn: ['에벌린 마시', '29 · 연인'],
  nora: ['노라 브래디', '33 · 꽃집 주인'],
  caterina: ['카테리나 산토로', '32 · 아내'],
  rachel: ['레이철 카플란', '34 · 경찰관'],
  dolly: ['돌리 산토로', '32 · 보스의 후처'],
  ruby: ['루비 라마', '35 · 클럽 가수'],
  tommaso: ['토마소 아마토', '58 · 콘실리에리'],
  lou: ['루 파스칼레', '40 · 행동대 간부'],
  morris: ['모리스 펠드먼', '46 · 회계'],
  benny: ['베니 카루소', '29 · 운전사'],
  emilio: ['에밀리오 라 로사', '55 · 라 로사 보스'],
  gino: ['지노 폰타나', '44 · 라 로사 참모'],
  carlo: ['칼 비탈레', '36 · 라 로사 행동대장'],
  pat: ['팻 던리비', '51 · 항만 노조'],
  jeremiah: ['제러마이아 플래너건', '58 · 시의원'],
  walter: ['월터 머피', '47 · 경감'],
  aaron: ['애런 하트먼', '39 · 검사보'],
  samuel: ['새뮤얼 템플턴', '61 · 판사'],
  maeve: ['메이브 오코넬', '35 · 의원실 실무'],
  stash: ['스타시 노박', '42 · 술집 주인'],
  karl: ['카를 리히터', '53 · 의사'],
  chan: ['찬 호이', '41 · 인쇄소'],
  mickey: ['미키 로드리게스', '13 · 신문팔이'],
  elijah: ['일라이자 워싱턴', '50 · 장의사'],
  frank: ['프랭크 키건', '38 · 기자'],
  michael: ['마이클 스위니', '57 · 신부'],
};

// JSX 대신 쓰는 요소 만들기 도우미
const h = (type, style, ...children) => ({
  type,
  props: { style, children: children.length === 1 ? children[0] : children },
});
const img = (src, width, height) => ({ type: 'img', props: { src, width, height } });

// 구글 폰트에서 필요한 글자만 잘라 받기 (한글 지원)
async function loadFont(text) {
  const url =
    'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&text=' +
    encodeURIComponent(text);
  const css = await (await fetch(url)).text();
  const m = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
  if (!m) throw new Error('font css failed');
  const res = await fetch(m[1]);
  if (res.status !== 200) throw new Error('font file failed');
  return await res.arrayBuffer();
}

// 밑줄은 띄어쓰기로, 길이는 30자까지
const fix = (v, d = '') => (v || d).replace(/_/g, ' ').slice(0, 30);

export async function GET(request) {
  try {
    // 불러오기 단계의 오류도 화면에 글자로 보이도록 try 안에서 불러옴
    const { ImageResponse } = await import('@vercel/og');

    const q = new URL(request.url).searchParams;
    const date = fix(q.get('d'), '1947년 12월 25일');
    const user = fix(q.get('u'), '산토로');
    const loc = fix(q.get('l'), '미상');
    const body = fix(q.get('b'), '미상');
    const state = fix(q.get('s'), '미상');

    // c=id~관계~위치~상태~마지막만남~역할(선택)  (최대 6명)
    const cards = await Promise.all(
      q
        .getAll('c')
        .slice(0, 6)
        .map(async (raw) => {
          const [id0, rel, pos, st, last, role] = raw.split('~').map((x) => fix(x));
          const id = (id0 || '').trim();
          const p = PEOPLE[id] || [id || '미상', ''];
          const url = BASE + 'CHAR/' + id + '_default.jpg';
          let ok = false;
          try {
            ok = (await fetch(url, { method: 'HEAD' })).ok;
          } catch (e) {}
          return {
            id,
            name: p[0],
            role: role || p[1] || ' ',
            rel: rel || '미상',
            pos: pos || '미상',
            st: st || '미상',
            last: last || '미상',
            img: ok ? url : null,
          };
        })
    );

    const rows = [];
    for (let i = 0; i < cards.length; i += 3) rows.push(cards.slice(i, i + 3));
    const height = 270 + rows.length * 570 + 20;

    // 화면에 쓰일 글자만 모아 폰트 요청
    const all =
      [date, user, loc, body, state, '위치몸상태현재관계마지막만남'].join('') +
      cards.map((c) => [c.name, c.role, c.rel, c.pos, c.st, c.last].join('')).join('') +
      ' ·.,:-/0123456789';
    const text = Array.from(new Set(all)).join('');
    const font = await loadFont(text);

    const card = (c) =>
      h(
        'div',
        { display: 'flex', flexDirection: 'column', width: 268, marginRight: 14 },
        h(
          'div',
          {
            display: 'flex',
            width: 268,
            height: 350,
            background: '#b5b0a4',
            alignItems: 'center',
            justifyContent: 'center',
          },
          c.img
            ? img(c.img, 248, 330)
            : h('div', { display: 'flex', fontSize: 90 }, c.name.slice(0, 1))
        ),
        h('div', { display: 'flex', fontSize: 26, marginTop: 8 }, c.name),
        h('div', { display: 'flex', fontSize: 18, color: '#5a5448' }, c.role),
        h(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            background: '#f7f2e4',
            padding: 8,
            marginTop: 6,
            fontSize: 17,
          },
          h('div', { display: 'flex' }, '관계: ' + c.rel),
          h('div', { display: 'flex' }, '위치: ' + c.pos),
          h('div', { display: 'flex' }, '상태: ' + c.st),
          h('div', { display: 'flex' }, '마지막 만남: ' + c.last)
        )
      );

    const rowEls = rows.map((row) =>
      h('div', { display: 'flex', marginTop: 18 }, ...row.map(card))
    );

    const root = h(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: '#efe6cf',
        color: '#1d1a14',
        padding: '24px 28px',
        fontFamily: 'NotoSerifKR',
      },
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'center',
          fontSize: 34,
          borderTop: '5px solid #1d1a14',
          borderBottom: '1px solid #1d1a14',
          padding: '10px 0',
        },
        date
      ),
      h('div', { display: 'flex', fontSize: 28, marginTop: 14 }, user),
      h(
        'div',
        {
          display: 'flex',
          fontSize: 22,
          marginTop: 8,
          paddingBottom: 12,
          borderBottom: '5px solid #1d1a14',
        },
        h('div', { display: 'flex', marginRight: 28 }, '위치 ' + loc),
        h('div', { display: 'flex', marginRight: 28 }, '몸 ' + body),
        h('div', { display: 'flex' }, '상태 ' + state)
      ),
      ...rowEls
    );

    const res = new ImageResponse(root, {
      width: 900,
      height,
      fonts: [{ name: 'NotoSerifKR', data: font, weight: 700, style: 'normal' }],
    });
    // 브라우저·채팅에서 이미지로 인식되도록 형식을 명시
    const buf = await res.arrayBuffer();
    if (!buf.byteLength) throw new Error('empty image');
    return new Response(buf, {
      status: 200,
      headers: {
        'content-type': 'image/png',
        'content-disposition': 'inline; filename="status.png"',
        'cache-control': 'public, max-age=0, s-maxage=600',
      },
    });
  } catch (e) {
    return new Response(
      'error: ' + e.message + '\n' + String(e.stack).slice(0, 600),
      { status: 500 }
    );
  }
}
