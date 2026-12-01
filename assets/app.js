(() => {
  const COURSE = window.COURSE;
  const KEY = "backend-roadmap-v1";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || { modules: {}, checks: {} };
    } catch {
      return { modules: {}, checks: {} };
    }
  };
  const save = (state) => localStorage.setItem(KEY, JSON.stringify(state));

  let state = load();
  let activeModule = null;

  const phaseColor = (id) => `var(--phase-${id})`;

  const ytUrl = (v) => {
    if (v.youtubeId) return `https://www.youtube.com/watch?v=${v.youtubeId}`;
    if (v.playlist) return `https://www.youtube.com/playlist?list=${v.playlist}`;
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(v.search || v.title)}`;
  };
  const thumb = (v) =>
    v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : null;

  const moduleDone = (id) => !!state.modules[id];
  const checkKey = (modId, i) => `${modId}:${i}`;
  const checkOn = (modId, i) => !!state.checks[checkKey(modId, i)];

  const progress = () => {
    const total = COURSE.modules.length;
    const done = COURSE.modules.filter((m) => moduleDone(m.id)).length;
    return { total, done, pct: Math.round((done / total) * 100) };
  };

  const updateChrome = () => {
    const { done, total, pct } = progress();
    const pill = $("#progressPill");
    if (pill) {
      pill.querySelector(".ring").style.setProperty("--p", pct);
      pill.querySelector(".pct").textContent = `${done}/${total}`;
    }
  };

  const hash = () => location.hash.replace(/^#/, "") || "/";

  const setNav = (route) => {
    $$(".nav a, .nav button.linkish").forEach((el) => {
      const r = el.getAttribute("data-route");
      el.classList.toggle("is-active", r === route || (r === "/" && route === "/"));
    });
  };

  const renderHome = () => {
    const path = COURSE.requestPath
      .map(
        (s, i) => `
        <div class="path-step">
          <small>${String(i + 1).padStart(2, "0")}</small>
          <strong>${s.label}</strong>
          <span>${s.text}</span>
        </div>`
      )
      .join("");

    const phases = COURSE.phases
      .map((p) => {
        const mods = COURSE.modules
          .filter((m) => m.phase === p.id)
          .map(
            (m) => `
            <button class="mod ${moduleDone(m.id) ? "is-done" : ""}" data-open="${m.id}" style="--c:${phaseColor(p.id)}">
              <div class="mod-top">
                <span>Неделя ${m.week}</span>
                <span class="dot"></span>
              </div>
              <h4>${m.title}</h4>
              <div class="meta">${m.artifact} · ${m.hours}</div>
            </button>`
          )
          .join("");
        return `
          <section class="phase" id="phase-${p.id}" style="--c:${phaseColor(p.id)}">
            <div class="phase-head">
              <div>
                <div class="phase-id">ФАЗА ${String(p.id).padStart(2, "0")}</div>
                <h3>${p.title}</h3>
                <p class="blurb">${p.blurb}</p>
              </div>
              <div class="weeks-badge">${p.weeks} нед.</div>
            </div>
            <div class="modules">${mods}</div>
          </section>`;
      })
      .join("");

    $("#view").innerHTML = `
      <section class="hero wrap">
        <div class="kicker">Node.js · NestJS · PostgreSQL · Kafka</div>
        <h1>Backend<br>Roadmap</h1>
        <p class="lede">${COURSE.tagline} 22 модуля, каждое видео подобрано под тему — сначала русскоязычные, иначе английские.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/module/1">Начать с модуля 1</a>
          <a class="btn btn-ghost" href="#/weeks">План по неделям</a>
        </div>
        <div class="stats">
          ${COURSE.stats.map((s) => `<div class="stat"><b>${s.value}</b><span>${s.label}</span></div>`).join("")}
        </div>
      </section>
      <section class="section wrap">
        <h2>Путь GET /api/v1/accounts</h2>
        <p class="hint">Это задание модуля 1. Пройдите цепочку и подпишите каждый шаг на своей схеме.</p>
        <div class="path">${path}</div>
      </section>
      <section class="section wrap">
        <h2>Карта курса</h2>
        <p class="hint">Клик по модулю открывает темы, видео, материалы, задание и чек-лист. Прогресс пишется в браузер.</p>
        <div class="roadmap">${phases}</div>
      </section>
    `;
  };

  const renderWeeks = () => {
    const rows = COURSE.modules
      .map(
        (m) => `
        <a class="week-row" href="#/module/${m.id}">
          <b>Неделя ${m.week}</b>
          <div>
            <strong>${m.title}</strong>
            <div style="color:var(--muted);font-size:13px">${COURSE.phases[m.phase].title}</div>
          </div>
          <span>${moduleDone(m.id) ? "готово" : m.artifact}</span>
        </a>`
      )
      .join("");
    $("#view").innerHTML = `
      <section class="hero wrap">
        <div class="kicker">22 недели</div>
        <h1>Сводный план</h1>
        <p class="lede">Один модуль — одна неделя. Выпускной можно растянуть, если стек ещё сырой.</p>
      </section>
      <section class="wrap weeks-table" style="padding-bottom:80px">${rows}</section>
    `;
  };

  const renderProject = () => {
    const p = COURSE.project;
    $("#view").innerHTML = `
      <section class="hero wrap">
        <div class="kicker">Модуль 22</div>
        <h1>Выпускной проект</h1>
        <p class="lede">${p.idea}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/module/22">Открыть модуль 22</a>
        </div>
      </section>
      <section class="wrap" style="padding-bottom:80px">
        <div class="project-hero">
          <h2 style="margin-top:0">Что сдать</h2>
          <ul>${p.deliverables.map((d) => `<li>${d}</li>`).join("")}</ul>
        </div>
        <h2>Стек, который должен работать</h2>
        <div class="stack-grid">
          ${p.stack.map((s) => `<div class="stack-card"><b>${s.name}</b><p>${s.text}</p></div>`).join("")}
        </div>
      </section>
    `;
  };

  const videoCard = (v) => {
    const src = thumb(v);
    const lang = v.lang === "en" ? "EN" : "RU";
    const meta = [v.channel, v.duration, v.note].filter(Boolean).join(" · ");
    const canEmbed = Boolean(v.youtubeId);
    return `
      <a class="video" href="${ytUrl(v)}" ${canEmbed ? `data-embed="${v.youtubeId}"` : `target="_blank" rel="noreferrer"`}>
        <div class="thumb">
          ${src ? `<img src="${src}" alt="">` : `<div style="height:100%;display:grid;place-items:center;color:#8b95a8;font-size:12px;padding:8px">YouTube поиск</div>`}
          <div class="play">▶</div>
        </div>
        <div class="video-body">
          <small>${lang} · ${v.channel}</small>
          <strong>${v.title}</strong>
          <p>${meta}</p>
        </div>
      </a>`;
  };

  const renderDrawer = (mod) => {
    const done = moduleDone(mod.id);
    const checks = mod.checklist
      .map(
        (c, i) => `
        <button class="check ${checkOn(mod.id, i) ? "is-on" : ""}" data-check="${i}">
          <input type="checkbox" ${checkOn(mod.id, i) ? "checked" : ""} tabindex="-1">
          <span>${c}</span>
        </button>`
      )
      .join("");
    const materials = mod.materials
      .map(
        (m) => `
        <a class="material" href="${m.url}" target="_blank" rel="noreferrer">
          <span>${m.title}</span>
          <span class="kind">${m.kind}</span>
        </a>`
      )
      .join("");

    $("#drawer").classList.add("open");
    $("#drawerBg").classList.add("open");
    document.body.style.overflow = "hidden";
    $("#drawerInner").innerHTML = `
      <button class="drawer-close" data-close>×</button>
      <div class="badge-row">
        <span class="badge">Неделя ${mod.week}</span>
        <span class="badge">${COURSE.phases[mod.phase].title}</span>
        <span class="badge">${mod.hours}</span>
        ${done ? `<span class="badge ok">модуль закрыт</span>` : ""}
      </div>
      <h2>${mod.title}</h2>
      <p style="color:var(--muted);margin-top:0">Ключевой артефакт: <strong style="color:var(--text)">${mod.artifact}</strong></p>

      <div class="block">
        <h3>Темы</h3>
        <ol class="topics">${mod.topics.map((t) => `<li>${t}</li>`).join("")}</ol>
      </div>
      <div class="block">
        <h3>Видео</h3>
        <div class="videos">${mod.videos.map(videoCard).join("")}</div>
      </div>
      <div class="block">
        <h3>Материалы</h3>
        <div class="materials">${materials}</div>
      </div>
      <div class="block">
        <h3>Задание</h3>
        <div class="task">
          <strong>${mod.assignment.title}</strong>
          <p>${mod.assignment.body}</p>
        </div>
      </div>
      <div class="block">
        <h3>Чек-лист</h3>
        <div class="checks">${checks}</div>
        <button class="btn ${done ? "btn-ghost" : "btn-primary"} complete-btn" data-complete>
          ${done ? "Снять отметку о завершении" : "Модуль пройден"}
        </button>
      </div>
    `;
  };

  const closeDrawer = () => {
    activeModule = null;
    $("#drawer").classList.remove("open");
    $("#drawerBg").classList.remove("open");
    document.body.style.overflow = "";
  };

  const openModule = (id) => {
    const mod = COURSE.modules.find((m) => m.id === Number(id));
    if (!mod) return;
    activeModule = mod;
    renderDrawer(mod);
  };

  const render = () => {
    const route = hash();
    updateChrome();
    if (route.startsWith("/module/")) {
      const id = route.split("/")[2];
      if (!$("#view").querySelector(".roadmap")) renderHome();
      setNav("/");
      openModule(id);
      return;
    }
    closeDrawer();
    if (route.startsWith("/weeks")) {
      setNav("/weeks");
      renderWeeks();
      return;
    }
    if (route.startsWith("/project")) {
      setNav("/project");
      renderProject();
      return;
    }
    setNav("/");
    renderHome();
  };

  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) {
      location.hash = `#/module/${open.dataset.open}`;
      return;
    }
    if (e.target.closest("[data-close]") || e.target.id === "drawerBg") {
      location.hash = "#/";
      return;
    }
    const complete = e.target.closest("[data-complete]");
    if (complete && activeModule) {
      state.modules[activeModule.id] = !state.modules[activeModule.id];
      save(state);
      renderDrawer(activeModule);
      updateChrome();
      return;
    }
    const check = e.target.closest("[data-check]");
    if (check && activeModule) {
      const k = checkKey(activeModule.id, check.dataset.check);
      state.checks[k] = !state.checks[k];
      save(state);
      renderDrawer(activeModule);
      return;
    }
    const embed = e.target.closest("[data-embed]");
    if (embed) {
      e.preventDefault();
      const id = embed.dataset.embed;
      $("#lightbox").classList.add("open");
      $("#lightbox").querySelector(".frame").innerHTML =
        `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
  });

  $("#lightbox .x").addEventListener("click", () => {
    $("#lightbox").classList.remove("open");
    $("#lightbox .frame").innerHTML = "";
  });
  $("#lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") {
      $("#lightbox").classList.remove("open");
      $("#lightbox .frame").innerHTML = "";
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("#lightbox").classList.contains("open")) {
        $("#lightbox").classList.remove("open");
        $("#lightbox .frame").innerHTML = "";
        return;
      }
      if ($("#drawer").classList.contains("open")) location.hash = "#/";
    }
  });

  $("#search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      $$(".mod").forEach((el) => (el.style.display = ""));
      return;
    }
    COURSE.modules.forEach((m) => {
      const hay = [m.title, m.artifact, ...m.topics].join(" ").toLowerCase();
      const el = document.querySelector(`[data-open="${m.id}"]`);
      if (el) el.style.display = hay.includes(q) ? "" : "none";
    });
    if (hash() !== "/" && hash() !== "") location.hash = "#/";
  });

  window.addEventListener("hashchange", render);
  render();
})();
