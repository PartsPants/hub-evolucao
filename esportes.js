/* =====================================================================
   Hub de Evolução · esportes
   Modalidades (cada uma com o seu ícone), o cálculo da carga e dos pontos
   de cada treino e os desenhos da tela de detalhes (batimentos, ritmo,
   altitude, percurso e zonas). Usado pelo app.js (window.Esportes).
   ===================================================================== */
(() => {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f1 = v => Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const f0 = v => Math.round(Number(v) || 0).toLocaleString('pt-BR');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const tempo = sec => { sec = Math.round(sec || 0); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`; };
  const ritmo = spk => { if (!spk || !Number.isFinite(spk)) return '—'; const t = Math.round(spk); return `${Math.floor(t / 60)}:${pad(t % 60)}`; };

  /* ---------- ícones (desenhados aqui, traço fino, 24×24) ---------- */
  const ICONES = {
    musculacao: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    funcional: '<path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M12 9a6 6 0 0 0-5.3 8.8l.8 2.2h9l.8-2.2A6 6 0 0 0 12 9Z"/>',
    corrida: '<circle cx="14.3" cy="4.6" r="1.9"/><path d="M12.5 7.8 11 13l3.5 2.8-1.3 4.7"/><path d="M11 13l-2.7 3.5-3.5.7"/><path d="M12.3 8.4l3.1 2.2 2.4-1.2"/><path d="M12.3 8.4 9.2 9.8l-1.6 2.8"/>',
    caminhada: '<path d="M7.2 3.5c-1.6 0-2.7 1.8-2.7 4.2 0 1.6.5 2.8.9 3.8h3.5c.4-1 .9-2.2.9-3.8 0-2.4-1-4.2-2.6-4.2Z"/><path d="M5.6 14h3.3v1.2a1.65 1.65 0 0 1-3.3 0Z"/><path d="M16.8 7.5c-1.6 0-2.7 1.8-2.7 4.2 0 1.6.5 2.8.9 3.8h3.5c.4-1 .9-2.2.9-3.8 0-2.4-1-4.2-2.6-4.2Z"/><path d="M15.2 18h3.3v1.2a1.65 1.65 0 0 1-3.3 0Z"/>',
    trilha: '<path d="M2.5 20 9 8.5l4 6.5 2.5-3.5 6 8.5Z"/><path d="M7.2 11.7 9 13l1.6-1.4"/><circle cx="17.5" cy="5.5" r="1.6"/>',
    ciclismo: '<circle cx="5.8" cy="16" r="3.5"/><circle cx="18.2" cy="16" r="3.5"/><path d="M5.8 16h5.7l3.6-6.2M5.8 16l3.7-6.2h5.6l3.1 6.2M11.5 16 9.5 9.8M8.3 9.8h2.4M15.1 9.8l.7-2.4h1.8"/>',
    natacao: '<circle cx="17" cy="6.5" r="1.8"/><path d="M4 12.5 8.5 9l3 2.3 3-2.3 2.5 1.8"/><path d="M2.5 16.5c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.1-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.1 1.2"/><path d="M2.5 20.5c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.1-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.1 1.2"/>',
    futebol: '<circle cx="12" cy="12" r="9"/><path d="M12 8.2l3.6 2.6-1.4 4.2H9.8l-1.4-4.2Z"/><path d="M12 8.2V3M15.6 10.8l4.8-1.6M14.2 15l2.9 4.3M9.8 15l-2.9 4.3M8.4 10.8 3.6 9.2"/>',
    basquete: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/><path d="M5.7 5.6c2.2 1.9 3.3 4 3.3 6.4s-1.1 4.5-3.3 6.4M18.3 5.6c-2.2 1.9-3.3 4-3.3 6.4s1.1 4.5 3.3 6.4"/>',
    volei: '<circle cx="12" cy="6.8" r="4"/><path d="M9.6 3.6c1.6 1.6 2.4 3.4 2.4 5.6M8.2 8.2c2.2-.6 4.4-.2 6.6 1.4"/><path d="M3 21v-6.5h18V21M3 17.8h18M7.5 14.5V21M12 14.5V21M16.5 14.5V21"/>',
    raquete: '<ellipse cx="9.5" cy="9.5" rx="5.5" ry="6.5" transform="rotate(-45 9.5 9.5)"/><path d="m13.6 13.6 6.4 6.4M6.6 8.4l3.9 3.9M8.4 6.6l3.9 3.9"/><circle cx="18.5" cy="5.5" r="1.6"/>',
    luta: '<path d="M8 4.5h5.5A4.5 4.5 0 0 1 18 9v3.5a4.5 4.5 0 0 1-4.5 4.5H10a4 4 0 0 1-4-4V6.5a2 2 0 0 1 2-2Z"/><path d="M8.5 17v3h7v-3"/><path d="M6 10.5h3.5a2 2 0 0 0 2-2"/>',
    escalada: '<path d="M9.5 3.5a3.5 3.5 0 0 1 3.3 2.3l4.6 11.4A2.8 2.8 0 0 1 14.8 21H9a3.5 3.5 0 0 1-3.5-3.5V7A3.5 3.5 0 0 1 9 3.5Z"/><path d="M9 8.5v7"/><path d="M12.4 4.6 14 3"/>',
    remo: '<path d="M3.5 20.5C6 14 12 8 20.5 3.5 18 10 12 16 3.5 20.5Z"/><path d="M6.5 6.5l11 11"/><path d="M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6" stroke-width="3.6"/>',
    surf: '<path d="M2.5 15.5c2.6 0 3.6-1.9 4.6-4.4C8.6 7.4 11.3 5 15.2 5c2.4 0 4.3 1 5.3 2.8-2.1-.4-4.3.3-5.3 2.2-1 2 .1 4.2 2.4 5.2"/><path d="M2.5 19.5c1.6 0 2.4-1 3.9-1s2.4 1 3.9 1 2.4-1 3.9-1 2.4 1 3.9 1 2.2-1 3.4-1"/>',
    patins: '<path d="M2.5 10.5c0 1.3.8 2 2 2h15c1.2 0 2-.7 2-2"/><circle cx="7" cy="16" r="1.8"/><circle cx="17" cy="16" r="1.8"/>',
    cardio: '<path d="M3 20h4.5v-4.5H12V11h4.5V6.5H21"/>',
    danca: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
    yoga: '<circle cx="12" cy="4.8" r="1.9"/><path d="M12 8v5"/><path d="M6.5 10.5 12 9l5.5 1.5"/><path d="M5 18.5c2.2-1.9 4.5-2.8 7-2.8s4.8.9 7 2.8"/><path d="M9 13.5 12 16l3-2.5"/>',
    pilates: '<circle cx="12" cy="12" r="7.5"/><path d="M10 4.5h4M10 19.5h4" stroke-width="3"/>',
    outro: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  };
  const icone = (id, tam = 20) => `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[id] || ICONES.outro}</svg>`;

  /* ---------- modalidades ----------
     rpe: [mínimo, padrão, máximo] de dificuldade (1 a 10) que a modalidade aceita.
     vel: km/h típica (estima o tempo quando só há distância). elev: metros de subida que valem 1 minuto a mais.
     forca: o batimento não mostra bem o esforço (vale a dificuldade marcada). */
  const LISTA = [
    ['corrida', 'Corrida', 'corrida', [2, 6, 10], { dist: true, vel: 10, elev: 10, ritmo: 'km' }],
    ['caminhada', 'Caminhada', 'pe', [1, 3, 7], { dist: true, vel: 5.5, elev: 8, ritmo: 'km' }],
    ['ciclismo', 'Ciclismo', 'bike', [2, 5, 10], { dist: true, vel: 22, elev: 25, ritmo: 'kmh' }],
    ['natacao', 'Natação', 'agua', [3, 6, 10], { dist: true, vel: 2.5, ritmo: '100m' }],
    ['futebol', 'Futebol', 'bola', [3, 7, 10], {}],
    ['funcional', 'Funcional · Crossfit', 'forca', [4, 8, 10], {}],
    ['trilha', 'Trilha', 'pe', [2, 5, 9], { dist: true, vel: 4, elev: 8, ritmo: 'km' }],
    ['raquete', 'Tênis · Padel', 'raquete', [2, 6, 10], {}],
    ['basquete', 'Basquete', 'bola', [3, 7, 10], {}],
    ['volei', 'Vôlei', 'bola', [2, 5, 9], {}],
    ['luta', 'Luta', 'luta', [4, 8, 10], {}],
    ['cardio', 'Cardio na academia', 'corrida', [2, 5, 9], {}],
    ['danca', 'Dança', 'calma', [2, 5, 9], {}],
    ['yoga', 'Yoga · Alongamento', 'calma', [1, 3, 6], {}],
    ['pilates', 'Pilates', 'calma', [1, 4, 7], {}],
    ['remo', 'Remo · Canoa', 'agua', [2, 6, 10], { dist: true, vel: 8, ritmo: 'kmh' }],
    ['escalada', 'Escalada', 'luta', [3, 6, 10], { forca: true }],
    ['surf', 'Surfe', 'agua', [2, 5, 9], {}],
    ['patins', 'Patins · Skate', 'bike', [2, 5, 9], { dist: true, vel: 12, ritmo: 'kmh' }],
    ['musculacao', 'Musculação', 'forca', [3, 7, 10], { forca: true }],
    ['outro', 'Outro esporte', 'outro', [1, 5, 10], {}],
  ];
  const MOD = {};
  for (const [id, nome, cor, rpe, o] of LISTA) MOD[id] = { id, nome, cor, rpe, ...o };
  const mod = id => MOD[id] || MOD.outro;
  const corVar = id => `var(--m-${mod(id).cor})`;
  /* bolinha com o ícone na cor da modalidade */
  const selo = (id, tam = 34) => `<span class="mic" style="--mc:${corVar(id)};width:${tam}px;height:${tam}px" title="${esc(mod(id).nome)}">${icone(id, Math.round(tam * 0.58))}</span>`;

  const RPE_TXT = ['', 'Muito leve', 'Leve', 'Moderado', 'Moderado', 'Forte', 'Forte', 'Muito forte', 'Muito forte', 'Quase no limite', 'Máximo'];

  /* ---------- batimento ---------- */
  function idade(nasc) {
    const m = String(nasc || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null;
    const n = new Date(); let a = n.getFullYear() - +m[1];
    if (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) a--;
    return a > 5 && a < 110 ? a : null;
  }
  /* FC máxima: a do perfil ou a estimativa de Tanaka (208 − 0,7 × idade). Repouso: a do perfil ou 60. */
  function fcParams(perfil) {
    const P = perfil || {}, id = idade(P.nasc);
    const fmax = num(P.fc_max) && P.fc_max > 120 && P.fc_max < 230 ? P.fc_max : null;
    const frep = num(P.fc_rep) && P.fc_rep > 30 && P.fc_rep < 110 ? P.fc_rep : null;
    const max = fmax || (id ? Math.round(208 - 0.7 * id) : 190);
    return { max, rep: Math.min(frep || 60, max - 50), estimada: !fmax, idade: id };
  }
  /* batimento → dificuldade (1 a 10) pela reserva cardíaca: 35% = 1, 95% = 10 */
  const rpeDaFc = (hr, fc) => clamp(1 + 9 * (((hr - fc.rep) / (fc.max - fc.rep)) - 0.35) / 0.6, 1, 10);
  /* fc_hist: segundos em cada faixa de 5 bpm, a partir de 40 bpm (36 faixas) */
  const meioFaixa = i => 42.5 + 5 * i;
  function intensidadeHist(hist, fc) {
    let s = 0, w = 0;
    hist.forEach((sec, i) => { if (!(sec > 0)) return; s += sec * rpeDaFc(meioFaixa(i), fc); w += sec; });
    return w ? { rpe: s / w, min: w / 60 } : null;
  }
  const ZONAS = [['Z1', 'Muito leve', '50–60%'], ['Z2', 'Leve', '60–70%'], ['Z3', 'Moderada', '70–80%'], ['Z4', 'Forte', '80–90%'], ['Z5', 'Máxima', '90%+']];
  function zonasHist(hist, fc) {
    const z = [0, 0, 0, 0, 0];
    hist.forEach((sec, i) => { if (!(sec > 0)) return; const p = meioFaixa(i) / fc.max; z[p < 0.6 ? 0 : p < 0.7 ? 1 : p < 0.8 ? 2 : p < 0.9 ? 3 : 4] += sec; });
    return z.map(Math.round);
  }

  /* =====================================================================
     CARGA E PONTOS
     carga = minutos × intensidade (1 a 10). 10 de carga = 1 ponto.
     A intensidade vem, nesta ordem:
       1. do batimento (relativo à sua FC máxima e de repouso), misturado 70/30 com a dificuldade marcada;
       2. da dificuldade que a pessoa marcou (dentro do que a modalidade permite);
       3. do padrão da modalidade.
     Musculação: o tempo vale até 5 min por série (mais séries = mais carga; enrolar não conta).
     ===================================================================== */
  const VERSAO = 1;
  function calcular(a, perfil) {
    const M = mod(a.modalidade), fc = fcParams(perfil);
    let min = num(a.seg) > 0 ? a.seg / 60 : 0, estimado = false;
    if (!min && num(a.km) > 0 && M.vel) { min = a.km / M.vel * 60; estimado = true; }
    if (M.id === 'musculacao' && a.series != null) {
      const sets = num(a.series) || 0;
      if (!min) { min = sets ? sets * 2.5 + 10 : 45; estimado = true; }
      else if (sets) min = Math.min(min, sets * 5 + 20);
    }
    if (!min && M.id === 'musculacao') { min = 45; estimado = true; }
    if (M.id === 'musculacao' && !(num(a.series) > 0) && min > 90) min = 90;   // sem exercícios anotados, conta até 90 min
    min = Math.min(min, 360);
    const nota = num(a.rpe) >= 1 ? clamp(Math.round(a.rpe), M.rpe[0], M.rpe[2]) : null;
    let fcI = null;
    if (Array.isArray(a.fc_hist) && a.fc_hist.some(x => x > 0)) { const h = intensidadeHist(a.fc_hist, fc); if (h && h.min >= Math.min(5, min * 0.5)) fcI = h.rpe; }
    if (fcI == null && num(a.fc) > 50) fcI = rpeDaFc(a.fc, fc);
    let rpe, base;
    if (fcI != null && !M.forca) { rpe = nota != null ? 0.7 * fcI + 0.3 * nota : fcI; base = 'fc'; }
    else if (nota != null) { rpe = nota; base = 'nota'; }
    else { rpe = M.rpe[1]; base = 'padrao'; }
    let minEf = min;
    if (base !== 'fc' && M.elev && num(a.elev) > 0) minEf += Math.min(a.elev, 3000) / M.elev;
    rpe = Math.round(rpe * 10) / 10;
    const carga = Math.round(minEf * rpe);
    return { carga, pts: Math.round(carga / 10), min: Math.round(min), rpe, base, estimado, fc };
  }
  /* pontos de esforço do dia: até 600 de carga conta cheio (60 pontos); acima, metade, até 90 */
  const ptsDia = c => c <= 600 ? c / 10 : 60 + Math.min(30, (c - 600) / 20);
  function textoCalc(c, M) {
    const como = c.base === 'fc' ? 'pelo batimento' : c.base === 'nota' ? 'pela dificuldade marcada' : `padrão de ${M.nome.toLowerCase()}`;
    return `${f0(c.min)} min${c.estimado ? ' (estimado)' : ''} × intensidade ${f1(c.rpe)} (${como}) = carga ${f0(c.carga)}`;
  }

  /* ---------- Strava → modalidade ---------- */
  const STRAVA = {
    Run: 'corrida', TrailRun: 'corrida', VirtualRun: 'corrida', Walk: 'caminhada', Hike: 'trilha', Snowshoe: 'trilha',
    Ride: 'ciclismo', MountainBikeRide: 'ciclismo', GravelRide: 'ciclismo', EBikeRide: 'ciclismo', EMountainBikeRide: 'ciclismo', VirtualRide: 'ciclismo', Velomobile: 'ciclismo', Handcycle: 'ciclismo',
    Swim: 'natacao', Soccer: 'futebol', Basketball: 'basquete', Volleyball: 'volei',
    Tennis: 'raquete', Badminton: 'raquete', Pickleball: 'raquete', Racquetball: 'raquete', Squash: 'raquete', TableTennis: 'raquete', Padel: 'raquete',
    WeightTraining: 'musculacao', Crossfit: 'funcional', HighIntensityIntervalTraining: 'funcional', Yoga: 'yoga', Pilates: 'pilates', Dance: 'danca',
    Rowing: 'remo', VirtualRow: 'remo', Kayaking: 'remo', Canoeing: 'remo', StandUpPaddling: 'remo', RockClimbing: 'escalada',
    Surfing: 'surf', Kitesurf: 'surf', Windsurf: 'surf', InlineSkate: 'patins', Skateboard: 'patins', IceSkate: 'patins', RollerSki: 'patins',
    Elliptical: 'cardio', StairStepper: 'cardio', Boxing: 'luta', MartialArts: 'luta',
  };
  function modDoStrava(tipo, nome) {
    const n = String(nome || '').toLowerCase();
    const porNome = /muay|jiu|jitsu|boxe|\bbox|luta|karat|jud[oô]|taekw|mma|kick/.test(n) ? 'luta'
      : /futsal|futebol|pelada|society|soccer/.test(n) ? 'futebol'
      : /beach ?t[eê]nis|padel|t[eê]nis|squash/.test(n) ? 'raquete'
      : /crossfit|hiit|funcional|tabata/.test(n) ? 'funcional'
      : /dan[cç]a|zumba|ballet|bal[eé]/.test(n) ? 'danca'
      : /yoga|alonga|mobilidade/.test(n) ? 'yoga'
      : /pilates/.test(n) ? 'pilates'
      : /muscula|academia|treino de (peito|costas|perna|bra[cç]o|ombro)|gym/.test(n) ? 'musculacao' : null;
    const t = STRAVA[String(tipo || '')];
    if (t && t !== 'outro') return t;
    return porNome || 'outro';
  }

  /* ---------- formatos ---------- */
  function ritmoTxt(r) {
    const M = mod(r.modalidade);
    if (!(r.km > 0) || !(r.seg > 0) || !M.dist) return '';
    if (M.ritmo === 'km') return `${ritmo(r.seg / r.km)} /km`;
    if (M.ritmo === '100m') return `${ritmo(r.seg / (r.km * 10))} /100 m`;
    return `${f1(r.km / (r.seg / 3600))} km/h`;
  }

  /* ---------- percurso (polyline do Strava) ---------- */
  function decodificar(s) {
    const out = []; let i = 0, lat = 0, lng = 0;
    s = String(s || '');
    while (i < s.length) {
      let b, sh = 0, r = 0;
      do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32 && i < s.length + 1);
      lat += (r & 1) ? ~(r >> 1) : (r >> 1);
      sh = 0; r = 0;
      do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32 && i < s.length + 1);
      lng += (r & 1) ? ~(r >> 1) : (r >> 1);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) break;
      out.push([lat / 1e5, lng / 1e5]);
    }
    return out;
  }
  function rotaSvg(poly, cor) {
    const p = decodificar(poly).filter(([a, b]) => Math.abs(a) <= 90 && Math.abs(b) <= 180);
    if (p.length < 2) return '';
    const lat0 = p.reduce((s, x) => s + x[0], 0) / p.length, k = Math.cos(lat0 * Math.PI / 180);
    const xs = p.map(x => x[1] * k), ys = p.map(x => -x[0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6);
    const W = 320, H = Math.round(clamp(W * h / w, 140, 300)), m = 14;
    const esc2 = Math.min((W - 2 * m) / w, (H - 2 * m) / h), ox = (W - w * esc2) / 2, oy = (H - h * esc2) / 2;
    const P = p.map((_, i) => [(xs[i] - x0) * esc2 + ox, (ys[i] - y0) * esc2 + oy]);
    const d = P.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    const a = P[0], z = P[P.length - 1];
    return `<svg class="rota" viewBox="0 0 ${W} ${H}" role="img" aria-label="Desenho do percurso"><path d="${d}" fill="none" stroke="${cor}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="5" fill="var(--good)" stroke="var(--surface)" stroke-width="2"><title>Início</title></circle><circle cx="${z[0].toFixed(1)}" cy="${z[1].toFixed(1)}" r="5" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"><title>Fim</title></circle></svg>`;
  }

  /* ---------- gráfico de uma série ao longo do treino ---------- */
  function passo(range, n) { const raw = range / Math.max(1, n); const p = Math.pow(10, Math.floor(Math.log10(raw || 1))); const f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  const quantil = (arr, q) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))]; };
  function serieSvg(o) {
    const pts = [];
    for (let i = 0; i < o.x.length; i++) { const v = o.y[i]; if (v == null || !Number.isFinite(v)) continue; pts.push([o.x[i], v]); }
    if (pts.length < 3) return '';
    const W = o.W || 640, H = o.H || 150, m = { l: 46, r: 10, t: 10, b: 22 };
    const vs = pts.map(p => p[1]);
    let lo = o.robusto ? quantil(vs, 0.03) : Math.min(...vs), hi = o.robusto ? quantil(vs, 0.97) : Math.max(...vs);
    if (o.minLo != null) lo = Math.min(lo, o.minLo);
    const pd = (hi - lo) * 0.12 || 1; lo -= pd; hi += pd;
    const st = passo(hi - lo, 3), tk = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) tk.push(v);
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0], sp = Math.max(1, x1 - x0);
    const sx = t => m.l + (t - x0) / sp * (W - m.l - m.r);
    const sy = v => { const c = clamp(v, lo, hi); return o.inv ? m.t + (c - lo) / (hi - lo) * (H - m.t - m.b) : m.t + (hi - c) / (hi - lo) * (H - m.t - m.b); };
    const g = [];
    if (o.bandas) for (const b of o.bandas) { const ya = sy(Math.min(hi, b.ate)), yb = sy(Math.max(lo, b.de)); if (b.ate <= lo || b.de >= hi) continue; g.push(`<rect x="${m.l}" y="${Math.min(ya, yb).toFixed(1)}" width="${W - m.l - m.r}" height="${Math.abs(yb - ya).toFixed(1)}" fill="${b.cor}" opacity=".09"/>`); }
    for (const v of tk) g.push(`<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}"/><text class="ax" x="${m.l - 6}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end">${esc(o.fmt ? o.fmt(v) : f0(v))}</text>`);
    const minTot = sp / 60, pm = passo(minTot, 5);
    for (let mm = 0; mm <= minTot + 1e-9; mm += pm) { const x = sx(x0 + mm * 60); g.push(`<text class="ax" x="${x.toFixed(1)}" y="${H - 6}" text-anchor="${mm === 0 ? 'start' : 'middle'}">${mm >= 60 ? `${Math.floor(mm / 60)}h${pad(Math.round(mm % 60))}` : `${Math.round(mm)}′`}</text>`); }
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');
    const base = H - m.b;
    g.push(`<path d="${d} L${sx(x1).toFixed(1)},${base} L${sx(x0).toFixed(1)},${base} Z" fill="${o.cor}" opacity=".12"/><path d="${d}" fill="none" stroke="${o.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
    return `<svg class="serie" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">${g.join('')}</svg>`;
  }

  /* ---------- zonas de batimento ---------- */
  const COR_Z = ['var(--z1)', 'var(--z2)', 'var(--z3)', 'var(--z4)', 'var(--z5)'];
  function zonasHtml(z) {
    const tot = (z || []).reduce((a, b) => a + (b || 0), 0);
    if (!tot) return '';
    return `<div class="zonas"><div class="zbar" role="img" aria-label="Tempo em cada zona de batimento">${z.map((s, i) => s ? `<i style="width:${(s / tot * 100).toFixed(2)}%;background:${COR_Z[i]}" title="${ZONAS[i][0]}: ${tempo(s)}"></i>` : '').join('')}</div>
      <div class="zleg">${z.map((s, i) => `<span><i style="background:${COR_Z[i]}"></i><b>${ZONAS[i][0]}</b><span>${ZONAS[i][1]} <small>${ZONAS[i][2]} da FC máx.</small></span><em>${tempo(s)} · ${Math.round(s / tot * 100)}%</em></span>`).join('')}</div></div>`;
  }
  const bandasFc = fc => [0.5, 0.6, 0.7, 0.8, 0.9].map((p, i) => ({ de: fc.max * p, ate: i === 4 ? 260 : fc.max * (p + 0.1), cor: COR_Z[i] }));

  window.Esportes = { LISTA: LISTA.map(x => x[0]), MOD, mod, icone, selo, corVar, RPE_TXT, ZONAS, VERSAO, fcParams, rpeDaFc, zonasHist, intensidadeHist, calcular, ptsDia, textoCalc, modDoStrava, ritmoTxt, decodificar, rotaSvg, serieSvg, zonasHtml, bandasFc, tempo, ritmo };
})();
