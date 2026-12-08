// api/diag.js : 상태창 함수가 어느 단계에서 막히는지 글자로 보여주는 진단용 파일 (확인 후 삭제해도 됨)

export async function GET() {
  const out = { node: process.version, steps: [] };

  const step = async (name, fn) => {
    const t = Date.now();
    try {
      const info = await fn();
      out.steps.push({ name, ok: true, ms: Date.now() - t, info });
    } catch (e) {
      out.steps.push({
        name,
        ok: false,
        ms: Date.now() - t,
        error: String(e && e.message),
        stack: String(e && e.stack).slice(0, 400),
      });
    }
  };

  let ImageResponse;
  let fontCss = '';

  await step('1. import @vercel/og', async () => {
    ({ ImageResponse } = await import('@vercel/og'));
    return typeof ImageResponse;
  });

  await step('2. google font css', async () => {
    const r = await fetch(
      'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&text=' +
        encodeURIComponent('산토로')
    );
    fontCss = await r.text();
    return { status: r.status, head: fontCss.slice(0, 300) };
  });

  await step('3. font file', async () => {
    const m = fontCss.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!m) throw new Error('css 안에 truetype/opentype 주소가 없음');
    const r = await fetch(m[1]);
    const b = await r.arrayBuffer();
    return { status: r.status, bytes: b.byteLength };
  });

  await step('4. render png', async () => {
    const res = new ImageResponse(
      {
        type: 'div',
        props: {
          style: { display: 'flex', width: '100%', height: '100%', background: '#efe6cf', fontSize: 40 },
          children: 'ok',
        },
      },
      { width: 300, height: 100 }
    );
    const b = await res.arrayBuffer();
    return { bytes: b.byteLength, contentType: res.headers.get('content-type') };
  });

  await step('5. github image', async () => {
    const r = await fetch('https://1234asdqwe78.github.io/lkj1234l-3asdl/test.png', { method: 'HEAD' });
    return { status: r.status };
  });

  return new Response(JSON.stringify(out, null, 2), {
    status: 200,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
