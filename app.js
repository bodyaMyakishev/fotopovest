(() => {
  'use strict';
  const S = window.SITE, C = window.CHAPTERS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = !!(window.gsap && window.ScrollTrigger) && !reduce;

  /* ---------------- данные -> разметка ---------------- */
  const CAM = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.2"/><path d="M8.5 7l1.3-2h4.4l1.3 2"/></svg>';

  const cap = (p, extra = '') => {
    const line = [p.year, p.place].filter(Boolean).join(' · ') || p.cap || '';
    return `<figcaption class="cap">${line ? `<span class="hand">${line}</span>` : ''}${p.text ? `<span class="who">${p.text}</span>` : ''}${extra}</figcaption>`;
  };

  const fig = (p, o = {}) => {
    const key = p.src.replace(/^.*\//, '').replace(/\.[^.]+$/, '');
    const alive = (S.livePhotos || []).includes(key) && !reduce;
    const alt = [p.cap, p.text, p.place, p.year].filter(Boolean).join(', ') || 'Фотография из семейного архива';
    const [rw, rh] = String(p.ratio).split('/').map(Number), rn = (rw / (rh || 1)).toFixed(3);
    return `<figure class="fig reveal ${o.cls || ''}" style="--rn:${rn};${o.style || ''}">
      <div class="frame" data-speed="${o.speed ?? .3}">
        <div class="ph ${p.kb ? 'kb' : ''}" style="--r:${p.ratio}">
          <div class="ph-empty">${CAM}<b>Здесь будет фото</b><small>${p.src}</small></div>
          <img data-src="${p.src}" alt="${alt.replace(/"/g, '&quot;')}" style="object-position:${p.pos}" decoding="async">
          ${alive ? `<video class="alive" src="videos/${key}.mp4" muted loop playsinline preload="metadata" aria-hidden="true"></video>` : ''}
        </div>${cap(p)}
      </div></figure>`;
  };

  const blocks = {
    full:  b => `<div class="blk full">${fig(b.photos[0], { speed: .15 })}</div>`,
    solo:  b => `<div class="blk solo">${fig(b.photos[0], { speed: .2 })}</div>`,
    pair:  b => `<div class="blk pair">${b.photos.map((p, i) => fig(p, { speed: i ? .5 : .25 })).join('')}</div>`,
    textphoto: b => `<div class="blk textphoto">${fig(b.photos[0])}<div class="txt reveal"><p class="big">${b.quote || ''}</p><p>${b.text || ''}</p></div></div>`,
    album: b => `<div class="blk album"><div class="album-page reveal">
        <div class="album-head hand"><span>${b.date || ''}</span></div>
        <div class="album-grid">${b.photos.map(p => fig(p, { speed: .15 }).replace('reveal', '')).join('')}</div>
      </div></div>`,
    collage: b => {
      const sd = { 3: [7, 5, 12], 4: [7, 5, 5, 7] }[b.photos.length] || [4, 4, 4, 4, 4];
      const sm = { 3: [2, 1, 1], 4: [2, 1, 1, 2] }[b.photos.length] || [1, 1, 1, 1, 1];
      return `<div class="blk"><div class="collage">${b.photos.map((p, i) =>
        fig(p, { speed: i % 2 ? .45 : .2, style: `--sd:${sd[i]};--sm:${sm[i]}` })).join('')}</div>
        ${b.note ? `<p class="note hand reveal">${b.note}</p>` : ''}</div>`;
    },
    phrase: b => `<div class="phrase reveal"><p>${b.text}</p>${b.sub ? `<span class="hand">${b.sub}</span>` : ''}</div>`,
    train: b => `<div class="blk train">
        <div class="ticket hand reveal"><span>${b.from}</span><em>билет</em><span>${b.to}</span>${b.date ? `<span>${b.date}</span>` : ''}</div>
        <div class="strip">${b.photos.map(p => fig(p, { speed: 0 }).replace('reveal', '')).join('')}</div>
        <div class="rails" aria-hidden="true"><div class="sleepers"></div></div></div>`,
    film: b => `<div class="blk film"><div class="snow" aria-hidden="true"></div>
        <div class="film-frames">${b.photos.map(p => fig(p, { speed: .25 })).join('')}</div></div>`,
    finale: b => `<div class="blk finale"><div class="collage">${b.photos.map((p, i) =>
        fig(p, { speed: 0, style: `--sd:${[5, 7, 4, 4, 4][i]};--sm:${[2, 1, 1, 1, 1][i]}` }).replace('reveal', 'gather')).join('')}</div>
        ${b.note ? `<p class="note hand reveal">${b.note}</p>` : ''}</div>`
  };

  function chapterHTML(c, i) {
    return `<section class="chapter" id="ch${c.num}" data-i="${i}">
      <header class="ctitle"><div class="glow" data-bg="1" aria-hidden="true"></div>
        <div class="in">
          <p class="kicker reveal">Глава ${c.num} из ${C.length}</p>
          <h2 class="reveal">${c.title}</h2>
          ${c.year ? `<p class="year hand reveal">${c.year}</p>` : ''}
          <div class="rule reveal"></div>
          ${c.intro.map(t => `<p class="lead reveal">${t}</p>`).join('')}
        </div></header>
      <div class="cbody">${c.blocks.map(b => blocks[b.t](b)).join('')}</div>
      ${i === C.length - 1 ? outroHTML() : ''}
    </section>`;
  }

  function outroHTML() {
    return `<section class="outro" id="outro">
      <h2 class="reveal">Тебе — от нас</h2>
      <div class="messages">${S.messages.map(m => `<article class="msg reveal"><h3>От ${m.from}</h3><p>${m.text}</p></article>`).join('')}</div>
      <p class="closing hand reveal">${S.closing}</p>
      <button class="btn btn-gold reveal" id="share" type="button">Поделиться</button>
    </section>`;
  }

  /* ---------------- сборка ---------------- */
  document.title = S.shareTitle || document.title;
  $('#cKicker').textContent = S.kicker;
  $('#cTitle').textContent = S.title;
  $('#cFrom').textContent = S.from;
  if (S.coverPhoto) { const im = $('#coverBg'); im.src = S.coverPhoto; im.hidden = false; }
  $('#story').innerHTML = C.map(chapterHTML).join('');

  /* ---------------- ожившие фото: видео поверх обычного фото ---------------- */
  const aliveIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); p && p.catch(() => {}); } else v.pause();
  }), { threshold: .45 });
  $$('video.alive').forEach(v => {
    v.addEventListener('playing', () => v.classList.add('on'), { once: true });
    v.addEventListener('error', () => v.remove());      // файла нет — остаётся обычное фото
    aliveIO.observe(v);
  });

  /* ---------------- ленивая подгрузка: только ближайшие фото ---------------- */
  const lazy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const im = e.target; lazy.unobserve(im);
    im.onload = () => im.classList.add('on');
    im.onerror = () => im.remove();               // нет файла -> остаётся рамка-заполнитель
    im.src = im.dataset.src;
  }), { rootMargin: '150% 0px' });
  $$('img[data-src]').forEach(im => lazy.observe(im));

  /* ---------------- прокрутка ---------------- */
  let lenis = null;
  function toStory() {
    const el = $('#ch1'); if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 2.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------------- анимации ---------------- */
  if (animate) {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ duration: 1.25, smoothWheel: true, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // мягкое появление; фото «проявляются» из тёплой плёночной дымки
    $$('.reveal').forEach(el => {
      const photo = el.classList.contains('fig');
      const st = { trigger: el, start: 'top 88%', once: true };
      gsap.from(el, { opacity: 0, y: photo ? 50 : 28, duration: photo ? 1.8 : 1.4, ease: 'power2.out', scrollTrigger: st });
      if (photo) gsap.fromTo($('.ph', el), { filter: 'sepia(1) brightness(1.3) contrast(.72)' },
        { filter: 'sepia(.12) brightness(1) contrast(1)', duration: 2.8, ease: 'power1.out', scrollTrigger: st });
    });

    // параллакс фото и фона
    $$('[data-speed]').forEach(el => {
      const s = parseFloat(el.dataset.speed); if (!s) return;
      gsap.fromTo(el, { y: -s * 46 }, { y: s * 46, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-bg]').forEach(el => gsap.fromTo(el, { yPercent: -10 }, { yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.ctitle .in').forEach(el => gsap.to(el, { y: -50, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'center center', end: 'bottom top', scrub: true } }));

    // Ken Burns — только на самых сильных кадрах (kb:true)
    $$('.kb').forEach(box => {
      gsap.fromTo($$('img,.ph-empty,video', box), { scale: 1.02, yPercent: 2 }, { scale: 1.11, yPercent: -2, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
    });

    // поезд: фото едут вдоль рельсов, шпалы бегут быстрее (ближний план)
    $$('.train').forEach(t => {
      const strip = $('.strip', t), sl = $('.sleepers', t);
      const dist = () => Math.max(innerWidth * .1, strip.scrollWidth - innerWidth + innerWidth * .08);
      const st = { trigger: t, start: 'top 90%', end: 'bottom 25%', scrub: 1, invalidateOnRefresh: true };
      gsap.fromTo(strip, { x: () => innerWidth * .04 }, { x: () => -dist(), ease: 'none', scrollTrigger: st });
      gsap.fromTo(sl, { backgroundPositionX: '0px' }, { backgroundPositionX: () => -dist() * 1.8 + 'px', ease: 'none', scrollTrigger: st });
    });

    // тихий снег в домашнем кино
    $$('.film').forEach(f => gsap.fromTo($('.snow', f), { backgroundPositionY: '0px' }, { backgroundPositionY: '420px', ease: 'none',
      scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));

    // финал: фото мягко собираются в альбом
    const gather = $$('.gather');
    if (gather.length) gather.forEach((f, i) => gsap.from(f, {
      opacity: 0, y: 90, x: (i % 2 ? 1 : -1) * (30 + i * 12), rotation: (i % 2 ? 1 : -1) * 7, duration: 2.1, delay: i * .12,
      ease: 'power3.out', scrollTrigger: { trigger: f.parentElement, start: 'top 80%', once: true } }));
    $$('.gather .ph').forEach(ph => gsap.fromTo(ph, { filter: 'sepia(1) brightness(1.3) contrast(.72)' },
      { filter: 'sepia(.12) brightness(1) contrast(1)', duration: 3, ease: 'power1.out',
        scrollTrigger: { trigger: ph.closest('.collage'), start: 'top 80%', once: true } }));
  }

  /* ---------------- индикатор прогресса ---------------- */
  const bar = $('#progress'); let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; tick = false;
    });
  }, { passive: true });

  /* ---------------- музыка: плавные переходы между главами ---------------- */
  const Music = (() => {
    const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    const MAX = S.musicVolume ?? .3, FADE = 2600;
    const deck = [new Audio(), new Audio()];
    deck.forEach(a => {
      a.preload = 'auto'; a.volume = 0;
      // по окончании — снова с нужной секунды (а не с долгого вступления)
      a.addEventListener('ended', () => {
        if (a._ch === undefined) return;
        a.currentTime = a._start || 0;
        const p = a.play(); p && p.catch(() => {});
      });
    });
    let on = false, active = -1, chapter = 0;
    const btn = $('#soundBtn'), now = $('#now');

    const fade = (a, to, ms, end) => {
      cancelAnimationFrame(a._raf);
      const from = a.volume, t0 = performance.now();
      const step = n => {
        const k = Math.min(1, (n - t0) / ms);
        a.volume = Math.max(0, Math.min(1, from + (to - from) * k * k * (3 - 2 * k)));
        if (k < 1) a._raf = requestAnimationFrame(step); else if (end) end();
      };
      a._raf = requestAnimationFrame(step);
    };
    const ui = () => {
      btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', on ? 'Выключить музыку' : 'Включить музыку');
      const t = C[chapter]?.song.title;
      now.textContent = on && t ? `♪ ${t}` : '';
      now.classList.toggle('show', on);
    };
    function play(i) {
      chapter = i; ui();
      if (!on) return;
      const prev = active >= 0 ? deck[active] : null;
      if (prev && prev._ch === i) {                     // та же глава — просто вернуть звук
        if (prev.paused) { const p = prev.play(); p && p.catch(() => {}); }
        fade(prev, MAX, FADE); return;
      }
      const next = deck[active < 0 ? 0 : 1 - active];
      active = deck.indexOf(next);
      next._ch = i; next.loop = false; next._start = C[i].song.start || 0;
      next.src = C[i].song.src; next.volume = 0;
      if (next._start > 0) {                            // пропустить вступление (пробуем на нескольких этапах загрузки)
        const seek = () => {
          if (next._ch !== i) return;
          if (Math.abs(next.currentTime - next._start) > 1) { try { next.currentTime = next._start; } catch (e) {} }
        };
        ['loadedmetadata', 'canplay', 'playing'].forEach(ev => next.addEventListener(ev, seek, { once: true }));
      }
      const p = next.play(); p && p.catch(() => {});    // нет файла — тишина, без ошибок
      fade(next, MAX, FADE);
      if (prev) fade(prev, 0, FADE, () => prev.pause());
    }
    return {
      setChapter(i) { play(i); },
      enable(i = chapter) {                             // вызывается из клика — разблокирует звук на телефоне
        on = true;
        deck.forEach(a => { a._ch = undefined; a.loop = false; a.src = SILENT; const p = a.play(); p && p.catch(() => {}); });
        active = -1; play(i);
      },
      disable() {
        on = false; ui();
        deck.forEach(a => fade(a, 0, 900, () => a.pause()));
      },
      toggle() { on ? this.disable() : this.enable(chapter); },
      pauseAll() { deck.forEach(a => a.pause()); },
      resume() { if (on && active >= 0) { const p = deck[active].play(); p && p.catch(() => {}); } },
      get on() { return on; }
    };
  })();

  $('#btnMusic').addEventListener('click', () => { Music.enable(0); toStory(); });
  $('#btnQuiet').addEventListener('click', toStory);
  $('#soundBtn').addEventListener('click', () => Music.toggle());
  document.addEventListener('visibilitychange', () => document.hidden ? Music.pauseAll() : Music.resume());

  // какая глава сейчас на экране -> та песня и играет
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) Music.setChapter(+e.target.dataset.i);
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('.chapter').forEach(c => io.observe(c));

  /* ---------------- просмотр фото крупно (нажмите на фото) ---------------- */
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Фото крупно');
  lb.innerHTML = '<button class="lb-x" type="button" aria-label="Закрыть">&times;</button><div class="lb-scroll"><img alt=""></div><p class="lb-cap"></p><p class="lb-hint">Нажмите на фото, чтобы приблизить</p>';
  document.body.appendChild(lb);
  const lbImg = $('img', lb), lbScroll = $('.lb-scroll', lb);
  const openLB = fig => {
    const im = $('img.on', fig); if (!im) return;          // пока фото не загрузилось — ничего
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
    $('.lb-cap', lb).textContent = ($('.hand', fig) || {}).textContent || '';
    lb.classList.remove('zoom'); lb.classList.add('open');
    if (lenis) lenis.stop(); document.documentElement.style.overflow = 'hidden';
    $('.lb-x', lb).focus();
  };
  const closeLB = () => {
    lb.classList.remove('open', 'zoom');
    if (lenis) lenis.start(); document.documentElement.style.overflow = '';
  };
  $('#story').addEventListener('click', e => { const f = e.target.closest('.fig'); if (f) openLB(f); });
  lb.addEventListener('click', e => {
    if (e.target === lbImg) {                               // нажали на фото: приблизить / вернуть
      lb.classList.toggle('zoom');
      lbScroll.scrollLeft = (lbScroll.scrollWidth - lbScroll.clientWidth) / 2;
      lbScroll.scrollTop = (lbScroll.scrollHeight - lbScroll.clientHeight) / 2;
    } else closeLB();                                       // нажали мимо фото или на крестик
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) closeLB(); });

  /* ---------------- поделиться ---------------- */
  const toast = msg => {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800);
  };
  $('#share').addEventListener('click', async () => {
    const data = { title: S.shareTitle, text: S.shareText, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(location.href);
      toast('Ссылка скопирована');
    } catch (e) {
      if (e && e.name !== 'AbortError') toast('Скопируйте адрес страницы из браузера');
    }
  });
})();
