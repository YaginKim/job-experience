// End-of-day work report: what was done/missed, skills, job info, reflection. Print or save as image.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderReport(root, job, summary, { onAgain, again = '' }) {
  const pct = summary.maxScore ? Math.round((summary.score / summary.maxScore) * 100) : 0;
  const skills = Object.entries(summary.skills).sort((a, b) => b[1].max - a[1].max);
  const best = skills.filter(([, v]) => v.max).map(([k, v]) => [k, v.got / v.max]).sort((a, b) => b[1] - a[1])[0];
  const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  root.innerHTML = `
  <article class="report" id="report">
    <header>
      <span class="emoji">${esc(job.emoji)}</span>
      <div><h1>${esc(job.name)} 업무 보고서</h1><p>${today} · ${esc(job.dayStart)}~${esc(job.dayEnd)} 근무</p></div>
      <div class="who"><label>이름 / 학번<br><input id="rp-name" placeholder="예: 3학년 2반 홍길동" /></label></div>
    </header>

    <div class="score-big"><b>${Math.round(summary.score)}</b><span>/ ${summary.maxScore}점 (${pct}%)</span></div>
    <p style="color:var(--ink-2);margin:6px 0 0">${pct >= 85 ? '하루를 아주 훌륭하게 해냈어요!' : pct >= 60 ? '바쁜 하루를 잘 버텨 냈어요.' : '쉽지 않은 하루였죠? 그게 바로 이 일의 현실이에요.'}${best ? ` 특히 <b>${esc(best[0])}</b>이(가) 돋보였어요.` : ''}</p>

    <div class="report-cols">
      <section><h2>✅ 처리한 업무 (${summary.done.length})</h2>
        <ul>${summary.done.map(t => `<li>${esc(t.name)}${t.quality < 1 ? ` <small style="color:var(--muted)">(${Math.round(t.quality * 10)}점)</small>` : ''}</li>`).join('') || '<li>없음</li>'}</ul></section>
      <section class="missed"><h2>⏰ 놓친 업무 (${summary.missed.length})</h2>
        <ul>${summary.missed.map(t => `<li>${esc(t.name)}</li>`).join('') || '<li style="color:var(--ok)">없음 — 모두 해냈어요!</li>'}</ul></section>
    </div>

    <h2>📊 역량별 결과</h2>
    ${skills.map(([k, v]) => `<div class="skill-row"><span>${esc(k)}</span><div class="bar"><i style="width:${v.max ? (v.got / v.max) * 100 : 0}%"></i></div><span>${Math.round(v.got)}/${v.max}</span></div>`).join('')}

    ${job.competencies.length ? `<h2>💡 이 직업에 필요한 역량</h2><div class="tags">${job.competencies.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}

    <section class="info"><h2>📘 직업 알아보기</h2><dl>
      ${job.info.does ? `<dt>하는 일</dt><dd>${esc(job.info.does)}</dd>` : ''}
      ${job.info.path ? `<dt>되는 길</dt><dd>${esc(job.info.path)}</dd>` : ''}
      ${job.info.related ? `<dt>관련 직업</dt><dd>${esc(job.info.related)}</dd>` : ''}
    </dl></section>

    <section class="reflect"><h2>✍️ 오늘을 돌아보며</h2>
      ${job.reflection.map((q, i) => `<label for="rp-q${i}">${i + 1}. ${esc(q)}</label><textarea id="rp-q${i}" placeholder="내 생각을 적어 보세요"></textarea>`).join('')}
    </section>
  </article>
  <div class="report-actions">
    <button class="btn primary" id="rp-image">🖼 이미지로 저장</button>
    <button class="btn" id="rp-print">🖨 인쇄 / PDF 저장</button>
    <button class="btn" id="rp-again">${esc(again || '다른 직업 체험하기')}</button>
  </div>`;
  root.scrollTop = 0;
  root.querySelector('#rp-print').addEventListener('click', () => window.print());
  root.querySelector('#rp-again').addEventListener('click', onAgain);
  root.querySelector('#rp-image').addEventListener('click', () => {
    const answers = job.reflection.map((q, i) => [q, root.querySelector(`#rp-q${i}`).value]);
    const name = root.querySelector('#rp-name').value;
    const canvas = drawReportImage(job, summary, { name, answers, today, pct });
    const a = document.createElement('a');
    a.download = `${job.name}_업무보고서${name ? `_${name}` : ''}.png`.replace(/[\\/:*?"<>|]/g, '');
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}

function wrap(ctx, text, maxW) {
  const out = [];
  for (const para of String(text || '').split('\n')) {
    let line = '';
    for (const ch of para) {
      if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch;
    }
    out.push(line);
  }
  return out;
}

export function drawReportImage(job, summary, { name, answers, today, pct }) {
  const W = 1080; const P = 64; const font = "'Pretendard Variable', 'Malgun Gothic', sans-serif";
  const c = document.createElement('canvas'); c.width = W; c.height = 4000;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height);
  let y = P;
  const text = (s, size, { weight = 400, color = '#1d2433', lh = 1.55, indent = 0 } = {}) => {
    x.font = `${weight} ${size}px ${font}`; x.fillStyle = color;
    for (const l of wrap(x, s, W - P * 2 - indent)) { x.fillText(l, P + indent, y + size); y += size * lh; }
  };
  const gap = h => { y += h; };
  x.fillStyle = job.color || '#2f6fe4'; x.fillRect(0, 0, W, 14);
  text(`${job.emoji} ${job.name} 업무 보고서`, 46, { weight: 800 });
  text(`${today} · ${job.dayStart}~${job.dayEnd} 근무${name ? ` · ${name}` : ''}`, 24, { color: '#7b8496' });
  gap(10); x.fillStyle = '#1d2433'; x.fillRect(P, y, W - P * 2, 3); gap(28);
  text(`업무 점수 ${Math.round(summary.score)} / ${summary.maxScore}점 (${pct}%)`, 36, { weight: 800 });
  gap(10);
  text(`✅ 처리한 업무 (${summary.done.length})`, 28, { weight: 700 });
  for (const t of summary.done) text(`· ${t.name}`, 24, { indent: 12 });
  gap(8);
  text(`⏰ 놓친 업무 (${summary.missed.length})`, 28, { weight: 700, color: '#b0503a' });
  for (const t of summary.missed) text(`· ${t.name}`, 24, { indent: 12, color: '#b0503a' });
  if (!summary.missed.length) text('· 없음', 24, { indent: 12 });
  gap(12);
  text('📊 역량별 결과', 28, { weight: 700 });
  for (const [k, v] of Object.entries(summary.skills)) {
    x.font = `400 24px ${font}`; x.fillStyle = '#1d2433'; x.fillText(k, P + 12, y + 24);
    x.fillStyle = '#eceae4'; x.fillRect(P + 220, y + 6, 560, 20);
    x.fillStyle = '#2e9b5c'; x.fillRect(P + 220, y + 6, v.max ? 560 * (v.got / v.max) : 0, 20);
    x.fillStyle = '#7b8496'; x.fillText(`${Math.round(v.got)}/${v.max}`, P + 800, y + 24);
    y += 40;
  }
  if (job.competencies.length) { gap(8); text('💡 필요한 역량', 28, { weight: 700 }); text(job.competencies.join(' · '), 24, { indent: 12 }); }
  gap(12);
  text('✍️ 오늘을 돌아보며', 28, { weight: 700 });
  answers.forEach(([q, a], i) => {
    text(`${i + 1}. ${q}`, 24, { weight: 700, indent: 12 });
    text(a || '(작성하지 않음)', 24, { indent: 32, color: a ? '#1d2433' : '#9aa3b5' });
    gap(6);
  });
  gap(P / 2);
  const out = document.createElement('canvas'); out.width = W; out.height = Math.ceil(y);
  out.getContext('2d').drawImage(c, 0, 0);
  return out;
}

