(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     Экран загрузки KUBUS (скрывается после готовности шрифтов/ресурсов)
     -------------------------------------------------------------------------- */
  const loader = document.getElementById('kubusLoader');
  const loaderPct = document.getElementById('kubusPct');

  const hideLoader = () => {
    if (!loader || loader.dataset.hidden) return;
    loader.dataset.hidden = '1';
    if (loaderPct) loaderPct.textContent = '100%';
    document.body.classList.remove('is-loading');

    if (!prefersReducedMotion && typeof gsap !== 'undefined') {
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => {
          loader.remove();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        },
      });
    } else {
      loader.remove();
    }
  };

  if (loader) {
    if (prefersReducedMotion) {
      hideLoader();
    } else {
      let pct = 12;
      const timer = setInterval(() => {
        pct = Math.min(92, pct + 14);
        if (loaderPct) loaderPct.textContent = `${String(pct).padStart(2, '0')}%`;
      }, 90);

      const finish = () => {
        clearInterval(timer);
        hideLoader();
      };

      window.addEventListener('load', () => setTimeout(finish, 180), { once: true });
      setTimeout(finish, 1500);
    }
  }

  /* --------------------------------------------------------------------------
     Мобильное меню
     -------------------------------------------------------------------------- */
  const mobToggle = document.getElementById('mobToggle');
  const mobMenu = document.getElementById('mobMenu');

  mobToggle?.addEventListener('click', () => {
    const open = mobMenu.classList.toggle('is-open');
    mobToggle.textContent = open ? 'Закрыть' : 'Меню';
  });

  /* --------------------------------------------------------------------------
     Защита фотографий: мгновенный архитектурный SVG-фолбэк при ошибке сети
     -------------------------------------------------------------------------- */
  const fallbackBlueprint = (label = 'KUBUS') => {
    const safe = String(label).replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#E8E6DF"/>
      <path d="M0 100H800M0 200H800M0 300H800M0 400H800M200 0V500M400 0V500M600 0V500" stroke="#121212" stroke-opacity="0.1"/>
      <rect x="64" y="64" width="160" height="160" fill="none" stroke="#0047FF" stroke-width="2"/>
      <text x="64" y="290" fill="#121212" font-family="sans-serif" font-size="32" font-weight="700">${safe}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackDone) return;
      img.dataset.fallbackDone = '1';
      img.src = fallbackBlueprint(img.dataset.fallback);
    });
  });

  /* --------------------------------------------------------------------------
     Переключатель этажей (index.html)
     -------------------------------------------------------------------------- */
  const floorData = {
    1: {
      title: 'Этаж 01 · Бетон и монолит',
      desc: 'Экспозиция брутализма 1960–1980-х годов: макеты в масштабе 1:25, архивные чертежи и бетонные рельефы.',
      img: 'images/concrete.jpg',
      specs: ['1 100 м²', '14 макетов', 'Бетон / Камень'],
    },
    2: {
      title: 'Этаж 02 · Стекло и атриум',
      desc: 'Современная высотная архитектура, параметрические фасады и естественное верхнее освещение.',
      img: 'images/glass.jpg',
      specs: ['950 м²', '9 павильонов', 'Стекло / Сталь'],
    },
    3: {
      title: 'Этаж 03 · Дерево и урбанистика',
      desc: 'Экологичное жилое строительство, клееный брус и сценарии развития малых городов.',
      img: 'images/wood.jpg',
      specs: ['820 м²', 'Библиотека', 'Дерево / Текстиль'],
    },
  };

  document.querySelectorAll('.floor-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = floorData[tab.dataset.floor];
      if (!f) return;
      document.querySelectorAll('.floor-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
      const img = document.getElementById('floorImg');
      if (img) {
        img.src = f.img;
        img.alt = f.title;
      }
      document.getElementById('floorTitle').textContent = f.title;
      document.getElementById('floorDesc').textContent = f.desc;
      const specsEl = document.getElementById('floorSpecs');
      if (specsEl) specsEl.innerHTML = f.specs.map((s) => `<span>${s}</span>`).join('');
    });
  });

  /* --------------------------------------------------------------------------
     Каталог экспозиций с липким превью (exhibitions.html)
     -------------------------------------------------------------------------- */
  const exRows = document.querySelectorAll('.ex-row');
  const exPills = document.querySelectorAll('.pill[data-filter]');
  const exSearch = document.getElementById('exSearch');
  let activeExCat = 'all';

  const updateStickyPreview = (row) => {
    if (!row) return;
    exRows.forEach((r) => r.classList.toggle('is-current', r === row));
    const img = document.getElementById('stickyImg');
    if (img && row.dataset.img) {
      img.src = row.dataset.img;
      img.alt = row.dataset.title || '';
    }
    const tag = document.getElementById('stickyTag');
    const title = document.getElementById('stickyTitle');
    const desc = document.getElementById('stickyDesc');
    if (tag) tag.textContent = row.dataset.meta || '';
    if (title) title.textContent = row.dataset.title || '';
    if (desc) desc.textContent = row.dataset.desc || '';
  };

  exRows.forEach((row) => {
    row.addEventListener('mouseenter', () => updateStickyPreview(row));
    row.addEventListener('click', () => updateStickyPreview(row));
  });

  const filterExhibitions = () => {
    const q = (exSearch?.value || '').trim().toLowerCase();
    let firstVisible = null;
    exRows.forEach((row) => {
      const matchCat = activeExCat === 'all' || row.dataset.cat === activeExCat;
      const matchText = !q || row.textContent.toLowerCase().includes(q);
      const show = matchCat && matchText;
      row.classList.toggle('is-hidden', !show);
      if (show && !firstVisible) firstVisible = row;
    });
    if (firstVisible) updateStickyPreview(firstVisible);
  };

  exPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeExCat = pill.dataset.filter || 'all';
      exPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      filterExhibitions();
    });
  });

  exSearch?.addEventListener('input', filterExhibitions);

  /* --------------------------------------------------------------------------
     Конструктор билетов + Интерактивный план комплекса (tickets.html)
     -------------------------------------------------------------------------- */
  const ticketForm = document.getElementById('ticketForm');
  if (ticketForm) {
    const dateInput = ticketForm.querySelector('input[name="date"]');
    if (dateInput && !dateInput.value) dateInput.valueAsDate = new Date();

    const counts = { adult: 1, student: 0, tour: 0 };
    const prices = { adult: 800, student: 450, tour: 1350 };
    let addonSum = 0;

    const recalc = () => {
      const total = counts.adult * prices.adult + counts.student * prices.student + counts.tour * prices.tour + addonSum;
      const el = document.getElementById('ticketTotal');
      if (el) el.textContent = `${total.toLocaleString('ru-RU')} ₽`;
      return total;
    };

    document.querySelectorAll('.stepper').forEach((st) => {
      const k = st.dataset.type;
      const val = st.querySelector('.stepper__val');
      st.querySelector('[data-op="-"]')?.addEventListener('click', () => {
        counts[k] = Math.max(0, counts[k] - 1);
        if (val) val.textContent = String(counts[k]);
        recalc();
      });
      st.querySelector('[data-op="+"]')?.addEventListener('click', () => {
        counts[k] = Math.min(10, counts[k] + 1);
        if (val) val.textContent = String(counts[k]);
        recalc();
      });
    });

    document.querySelectorAll('.addon-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('is-active');
        addonSum = [...document.querySelectorAll('.addon-chip.is-active')]
          .reduce((acc, el) => acc + Number(el.dataset.price || 0), 0);
        recalc();
      });
    });

    ticketForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const total = recalc();
      const name = ticketForm.querySelector('input[name="guest"]')?.value.trim() || 'Гость';
      const date = dateInput?.value || 'Сегодня';
      const box = document.getElementById('eTicket');
      const code = `KBS-${Math.floor(100000 + Math.random() * 900000)}`;
      if (box) {
        box.innerHTML = `<strong>Билет ${code}</strong><p style="margin-top:4px;font-size:0.9rem;">${name} · ${date} · Итого: ${total.toLocaleString('ru-RU')} ₽. Предъявите на стойке в Павильоне A.</p>`;
        box.classList.add('is-visible');
      }
    });
  }

  const zoneInfo = {
    A: { title: 'Павильон A · Главный атриум', desc: 'Бетонная ротонда 1934 года и выставка «Геометрия бетона».' },
    B: { title: 'Павильон B · Архив чертежей', desc: 'Редкие оригинальные кальки, планы городов и макеты жилых кварталов.' },
    C: { title: 'Павильон C · Мастерская дерева', desc: 'Современные деревянные конструкции, клееный брус и лекторий.' },
    D: { title: 'Павильон D · Читальный зал', desc: 'Книжный магазин архитектурных изданий, кафе и коворкинг.' },
  };

  document.querySelectorAll('.zone').forEach((z) => {
    z.addEventListener('click', () => {
      document.querySelectorAll('.zone').forEach((el) => el.classList.remove('is-active'));
      z.classList.add('is-active');
      const info = zoneInfo[z.dataset.zone];
      if (info) {
        document.getElementById('zoneTitle').textContent = info.title;
        document.getElementById('zoneDesc').textContent = info.desc;
      }
    });
  });

  /* --------------------------------------------------------------------------
     FAQ Аккордеон (about.html)
     -------------------------------------------------------------------------- */
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item?.querySelector('.faq-panel');
      if (!item || !panel) return;
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      panel.style.maxHeight = open ? `${panel.scrollHeight}px` : '0px';
    });
  });

  /* --------------------------------------------------------------------------
     GSAP + ScrollTrigger (без лагов при переключении страниц)
     -------------------------------------------------------------------------- */
  if (prefersReducedMotion || typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.to('.scroll-progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true },
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });

  const heroPhoto = document.querySelector('.hero-split__right img');
  if (heroPhoto) {
    gsap.to(heroPhoto, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: '.hero-split', start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.querySelector('.crosshair-cursor');
  if (canHover && cursor) {
    gsap.set(cursor, { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const mx = gsap.quickTo(cursor, 'x', { duration: 0.16, ease: 'power3.out' });
    const my = gsap.quickTo(cursor, 'y', { duration: 0.16, ease: 'power3.out' });
    window.addEventListener('mousemove', (e) => { mx(e.clientX); my(e.clientY); }, { passive: true });
    document.addEventListener('mouseover', (e) => {
      cursor.classList.toggle('is-hover', !!e.target.closest('a, button, .ex-row, .zone, .bento__cell'));
    });
  }
})();
