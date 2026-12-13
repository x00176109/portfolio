/* =========================================================================
   Portfolio behaviour.
   Custom JavaScript features (beyond Bootstrap's own):
     1. Dynamic content: grades, projects and the gallery are rendered from js/data.js
     2. Live project filter (by year) + search, with a detail modal per project
        and a live Tableau embed loaded only when its pop-up opens
     3. Live GitHub repository feed via the GitHub REST API (dynamic content)
     4. Credit-weighted grade averages and degree classification per year
     5. Photo gallery with category filter and a lightbox (arrow keys + swipe)
     6. Light/dark theme toggle remembered in localStorage
     7. Typing effect, animated counters and reveal-on-scroll
     8. Contact form validation, live character counter and mailto hand-off
     9. Copy-to-clipboard in the contact modal
   ========================================================================= */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initials = PROFILE.name.split(/[\s-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  /* ---------- Toast helper ---------- */
  const toast = (title, body) => {
    $("#toastTitle").textContent = title;
    $("#toastBody").textContent = body;
    bootstrap.Toast.getOrCreateInstance($("#appToast"), { delay: 4000 }).show();
  };

  /* ---------- Profile / hero ---------- */
  function renderProfile() {
    document.title = `${PROFILE.name} | Portfolio`;
    $("#heroName").textContent = PROFILE.name;
    $("#heroDiscipline").textContent = PROFILE.discipline;
    $("#heroTagline").textContent = PROFILE.tagline;
    $("#heroAvailability").textContent = PROFILE.availability;
    $("#footerName").textContent = PROFILE.name;
    $("#year").textContent = new Date().getFullYear();
    $("#brandInitials").textContent = initials;
    $("#modalInitials").textContent = initials;
    $("#modalName").textContent = PROFILE.name;
    $("#modalDiscipline").textContent = PROFILE.discipline;
    $("#profilePhoto").alt = `Photo of ${PROFILE.name}`;
    $("#cvLink").href = PROFILE.cvFile;

    const gh = `https://github.com/${PROFILE.github}`;
    $("#githubProfileLink").href = gh;

    const socials = [
      { icon: "bi-github", url: gh, label: "GitHub" },
      { icon: "bi-linkedin", url: PROFILE.linkedin, label: "LinkedIn" },
      { icon: "bi-bar-chart-line", url: PROFILE.tableau, label: "Tableau Public" },
      { icon: "bi-envelope", url: `mailto:${PROFILE.email}`, label: "Email" }
    ].filter((s) => s.url);
    $("#heroSocial").innerHTML = socials.map((s) =>
      `<li class="list-inline-item"><a href="${esc(s.url)}"${s.url.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"'} aria-label="${s.label}"
         data-bs-toggle="tooltip" title="${s.label}"><i class="bi ${s.icon}"></i></a></li>`).join("");

    const contacts = [
      { icon: "bi-envelope", label: PROFILE.email, href: `mailto:${PROFILE.email}`, copy: PROFILE.email },
      { icon: "bi-linkedin", label: "LinkedIn profile", href: PROFILE.linkedin, copy: PROFILE.linkedin },
      { icon: "bi-github", label: `github.com/${PROFILE.github}`, href: gh, copy: gh },
      { icon: "bi-bar-chart-line", label: "Tableau Public profile", href: PROFILE.tableau, copy: PROFILE.tableau },
      { icon: "bi-geo-alt", label: PROFILE.location, href: null, copy: PROFILE.location }
    ].filter((c) => c.copy);
    $("#contactList").innerHTML = contacts.map((c) =>
      `<li><i class="bi ${c.icon}"></i>${c.href ? `<a href="${esc(c.href)}"${/^(mailto|tel):/.test(c.href) ? "" : ' target="_blank" rel="noopener"'}>${esc(c.label)}</a>` : `<span>${esc(c.label)}</span>`}</li>`).join("");
    $("#modalContactList").innerHTML = contacts.map((c) =>
      `<li class="list-group-item"><i class="bi ${c.icon}"></i>
         ${c.href ? `<a href="${esc(c.href)}"${/^(mailto|tel):/.test(c.href) ? "" : ' target="_blank" rel="noopener"'}>${esc(c.label)}</a>` : `<span>${esc(c.label)}</span>`}
         <button type="button" class="copy-btn" data-copy="${esc(c.copy)}" aria-label="Copy ${esc(c.label)}">Copy</button></li>`).join("");
    $("#modalEmailBtn").href = `mailto:${PROFILE.email}`;
  }

  /* ---------- Typing effect ---------- */
  function startTyping() {
    const el = $("#typed");
    if (reduceMotion) { el.textContent = PROFILE.roles[0]; return; }
    let role = 0, char = 0, deleting = false;
    const tick = () => {
      const word = PROFILE.roles[role];
      el.textContent = word.slice(0, char);
      if (!deleting && char < word.length) { char++; setTimeout(tick, 70); }
      else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
      else if (char > 0) { char--; setTimeout(tick, 35); }
      else { deleting = false; role = (role + 1) % PROFILE.roles.length; setTimeout(tick, 300); }
    };
    tick();
  }

  /* ---------- Education + grade maths ---------- */
  const classify = (g) =>
    g >= 70 ? { label: "First", cls: "text-bg-success" } :
    g >= 60 ? { label: "2.1", cls: "text-bg-primary" } :
    g >= 50 ? { label: "2.2", cls: "text-bg-info" } :
    g >= 40 ? { label: "Pass", cls: "text-bg-warning" } : { label: "Fail", cls: "text-bg-danger" };

  // Pass/fail modules (grade: null) carry no mark, so they're left out of the average.
  const weightedAvg = (mods) => {
    const graded = mods.filter((m) => typeof m.grade === "number");
    const credits = graded.reduce((s, m) => s + m.credits, 0);
    return credits ? graded.reduce((s, m) => s + m.grade * m.credits, 0) / credits : 0;
  };

  function moduleRow(m) {
    const marked = typeof m.grade === "number";
    let c, gradeCell;
    if (marked) {
      c = classify(m.grade);
      gradeCell = `<div class="d-flex align-items-center gap-2"><span class="mono">${m.grade}%</span>
        <div class="progress grade-bar flex-grow-1" role="progressbar" aria-label="${esc(m.name)} grade" aria-valuenow="${m.grade}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width:${m.grade}%"></div></div></div>`;
    } else if (m.passed) {
      c = { label: "Passed", cls: "text-bg-success" };
      gradeCell = `<span class="text-muted-2 small">Grade held on previous student system</span>`;
    } else if (m.alpha) {
      c = { label: "Pass", cls: "text-bg-success" };
      gradeCell = `<span class="text-muted-2 small">Pass/fail module (not in average)</span>`;
    } else {
      c = { label: "Awaiting result", cls: "text-bg-secondary" };
      gradeCell = `<span class="text-muted-2 small">${m.term ? esc(m.term) : "Result not yet available"}</span>`;
    }
    const band = m.alpha ? `${esc(m.alpha)} · ${c.label}` : c.label;
    const code = m.code ? `<div class="module-code">${esc(m.code)}</div>` : "";
    return `<tr><td>${esc(m.name)}${code}</td><td class="text-center">${m.credits ?? "—"}</td>
      <td>${gradeCell}</td>
      <td class="text-end text-nowrap"><span class="badge grade-class ${c.cls}">${band}</span></td></tr>`;
  }

  function renderEducation() {
    const tabs = $("#eduTabs"), panes = $("#eduTabContent");
    EDUCATION.forEach((yr, i) => {
      const id = `edu-${i}`;
      const avg = weightedAvg(yr.modules);
      const hasMarks = yr.modules.some((m) => typeof m.grade === "number");
      const avgPill = hasMarks
        ? `<span class="avg-pill" data-bs-toggle="tooltip" title="Credit-weighted average for ${esc(yr.year)}">Avg ${avg.toFixed(1)}% · ${classify(avg).label}</span>`
        : `<span class="avg-pill">${!yr.modules.length ? "Results coming soon" : yr.modules.every((m) => m.passed) ? "All modules passed" : "Awaiting results"}</span>`;
      const body = !yr.modules.length
        ? `<p class="text-muted-2 p-4 mb-0"><i class="bi bi-hourglass-split me-2"></i>Module results for ${esc(yr.year)} will be added here.</p>`
        : `<div class="table-responsive">
              <table class="table grade-table">
                <thead><tr><th scope="col">Module</th><th scope="col" class="text-center">Credits</th><th scope="col">Grade</th><th scope="col" class="text-end">Band</th></tr></thead>
                <tbody>${yr.modules.map(moduleRow).join("")}</tbody>
              </table>
            </div>`;
      tabs.insertAdjacentHTML("beforeend",
        `<li class="nav-item" role="presentation">
           <button class="nav-link ${i === 0 ? "active" : ""}" id="${id}-tab" data-bs-toggle="pill" data-bs-target="#${id}"
             type="button" role="tab" aria-controls="${id}" aria-selected="${i === 0}">${esc(yr.year)}</button></li>`);
      panes.insertAdjacentHTML("beforeend",
        `<div class="tab-pane fade ${i === 0 ? "show active" : ""}" id="${id}" role="tabpanel" aria-labelledby="${id}-tab" tabindex="0">
          <div class="edu-card">
            <div class="edu-card-head">
              <div>
                <h3>${esc(yr.title)}</h3>
                <div class="text-muted-2"><i class="bi bi-building me-1"></i>${esc(yr.institution)} · ${esc(yr.dates)}</div>
              </div>
              ${avgPill}
            </div>
            ${yr.gpa ? `<div class="edu-official">
              <div><span class="eo-label">Stage GPA</span><span class="eo-value">${yr.gpa.toFixed(1)}</span></div>
              ${yr.progression ? `<div><span class="eo-label">Progression</span><span class="eo-value">${esc(yr.progression)}</span></div>` : ""}
              ${yr.creditsEarned ? `<div><span class="eo-label">Credits earned</span><span class="eo-value">${esc(yr.creditsEarned)}</span></div>` : ""}
            </div>` : ""}
            ${body}
            ${yr.note ? `<p class="edu-note small text-muted-2 px-3 py-2 mb-0"><i class="bi bi-info-circle me-1"></i>${esc(yr.note)}</p>` : ""}
          </div>
        </div>`);
    });

    const allMods = EDUCATION.flatMap((y) => y.modules);
    $("#statModules").dataset.count = allMods.filter((m) => typeof m.grade === "number" || m.alpha || m.passed).length;
    // Show the most recent official GPA if there is one, otherwise the calculated average.
    const latestGpa = EDUCATION.find((y) => y.gpa);
    if (latestGpa) {
      $("#statAvg").dataset.count = latestGpa.gpa;
      $("#statAvg").dataset.decimals = 1;
      $("#statAvg").dataset.suffix = "";
      $("#statAvgLabel").textContent = `${latestGpa.year} GPA`;
    } else {
      $("#statAvg").dataset.count = Math.round(weightedAvg(allMods));
    }
  }

  /* ---------- Projects: render, filter, search, modal ---------- */
  const ordinal = (n) => ({ 1: "1st year", 2: "2nd year", 3: "3rd year", 4: "4th year", personal: "Personal project" }[n] || String(n));
  let activeFilter = "all";

  /* Every card gets a picture: a real thumbnail if the project has one,
     otherwise generated cover art (gradient + icon picked from its tech). */
  const coverIcons = [
    [/tableau|visual/i, "bi-bar-chart-line"], [/hyper-v|cluster|windows server/i, "bi-hdd-network"],
    [/truenas|storage|nas/i, "bi-device-hdd"], [/mqtt|sensor|database/i, "bi-broadcast"],
    [/alpaca|trading/i, "bi-graph-up-arrow"], [/bootstrap|html|css/i, "bi-window-stack"],
    [/aws|cloud architecture/i, "bi-clouds"]
  ];
  function projectCover(p) {
    const thumb = p.thumb || p.image;
    if (thumb) return `<img src="${esc(thumb)}" class="project-thumb" alt="" loading="lazy">`;
    const hay = p.title + " " + p.tech.join(" ");
    const icon = (coverIcons.find(([re]) => re.test(hay)) || [, "bi-cloud"])[1];
    const hue = [...p.title].reduce((h, c) => h + c.charCodeAt(0), 0) % 4;
    return `<div class="project-cover cover-${hue}" aria-hidden="true">
      <i class="bi ${icon}"></i>
      <span class="cover-tags">${p.tech.slice(0, 3).map(esc).join(" · ")}</span></div>`;
  }

  function renderProjects() {
    $("#projectGrid").innerHTML = PROJECTS.map((p, i) =>
      `<div class="col-md-6 col-lg-4 project-col" data-year="${p.year}" data-search="${esc((p.title + " " + p.summary + " " + p.tech.join(" ")).toLowerCase())}">
        <article class="project-card">
          ${projectCover(p)}
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <span class="badge year-badge">${ordinal(p.year)}</span>
              <span class="d-flex gap-2">
                ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" class="text-muted-2" aria-label="${esc(p.title)} live demo" data-bs-toggle="tooltip" title="View live"><i class="bi bi-box-arrow-up-right fs-5"></i></a>` : ""}
                ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" class="text-muted-2" aria-label="${esc(p.title)} source code"><i class="bi bi-github fs-5"></i></a>` : ""}
              </span>
            </div>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.summary)}</p>
            <div class="d-flex flex-wrap gap-2 mb-3">${p.tech.slice(0, 4).map((t) => `<span class="tech-tag">${esc(t)}</span>`).join("")}</div>
            <button type="button" class="btn btn-outline-ink btn-sm align-self-start" data-project="${i}">
              Read more <i class="bi bi-arrow-right"></i></button>
          </div>
        </article>
      </div>`).join("");
    $("#statProjects").dataset.count = PROJECTS.length;
    // Hide a year's filter button until that year has at least one project.
    $$("#projectFilters [data-filter]").forEach((b) => {
      if (b.dataset.filter !== "all") b.classList.toggle("d-none", !PROJECTS.some((p) => String(p.year) === b.dataset.filter));
    });
  }

  function applyProjectFilter() {
    const q = $("#projectSearch").value.trim().toLowerCase();
    let shown = 0;
    $$(".project-col").forEach((col) => {
      const match = (activeFilter === "all" || col.dataset.year === activeFilter) && (!q || col.dataset.search.includes(q));
      if (match) {
        shown++;
        col.classList.remove("d-none");
        requestAnimationFrame(() => col.classList.remove("hiding"));
      } else {
        col.classList.add("hiding", "d-none");
      }
    });
    $("#noProjects").classList.toggle("d-none", shown > 0);
  }

  function bindProjects() {
    $("#projectFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      $$("#projectFilters .btn").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-pressed", b === btn); });
      activeFilter = btn.dataset.filter;
      applyProjectFilter();
    });
    $("#projectSearch").addEventListener("input", applyProjectFilter);

    const modal = new bootstrap.Modal($("#projectModal"));
    $("#projectGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-project]");
      if (!btn) return;
      const p = PROJECTS[btn.dataset.project];
      $("#projectModalLabel").textContent = p.title;
      $("#pmYear").textContent = ordinal(p.year);
      $("#pmDetails").textContent = p.details;
      // Live embed (e.g. Tableau): only load the iframe when the pop-up opens.
      $("#pmEmbedWrap").classList.toggle("d-none", !p.embed);
      $("#pmEmbed").src = p.embed || "about:blank";
      $("#projectModal .modal-dialog").classList.toggle("modal-xl", !!p.embed);
      $("#pmFigure").classList.toggle("d-none", !p.image);
      if (p.image) {
        $("#pmImage").src = p.image;
        $("#pmImage").alt = p.imageAlt || `${p.title} diagram`;
        $("#pmImageLink").href = p.image;
      }
      $("#pmStepsWrap").classList.toggle("d-none", !p.steps);
      $("#pmStepsTitle").textContent = p.stepsTitle || "Steps";
      $("#pmSteps").classList.toggle("pm-tags", !!p.stepsAsTags);
      $("#pmSteps").innerHTML = (p.steps || []).map((s) => `<li>${esc(s)}</li>`).join("");
      $("#pmTech").innerHTML = p.tech.map((t) => `<span class="tech-tag">${esc(t)}</span>`).join("");
      $("#pmLinks").innerHTML =
        (p.demo ? `<a class="btn btn-accent" href="${esc(p.demo)}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-1"></i>${p.demo.includes("tableau.com") ? "Open dashboard" : "Live demo"}</a>` : "") +
        (p.repo ? `<a class="btn btn-outline-ink" href="${esc(p.repo)}" target="_blank" rel="noopener"><i class="bi bi-github me-1"></i>Source</a>` : "") +
        `<button type="button" class="btn btn-link text-muted-2" data-bs-dismiss="modal">Close</button>`;
      modal.show();
    });
    // Stop the embed loading in the background once the pop-up is closed.
    $("#projectModal").addEventListener("hidden.bs.modal", () => { $("#pmEmbed").src = "about:blank"; });
  }

  /* ---------- Live GitHub feed ---------- */
  async function loadGitHub() {
    const list = $("#repoList");
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(PROFILE.github)}/repos?sort=updated&per_page=5`);
      if (!res.ok) throw new Error(res.status);
      const repos = await res.json();
      if (!repos.length) throw new Error("empty");
      $("#statRepos").dataset.count = repos.length;
      list.innerHTML = repos.map((r) => {
        const updated = new Date(r.updated_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
        return `<a href="${esc(r.html_url)}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center gap-3">
          <div><div class="repo-name">${esc(r.name)}</div>
            ${r.description ? `<div class="small">${esc(r.description)}</div>` : ""}</div>
          <div class="repo-meta text-end text-nowrap">${r.language ? esc(r.language) + " · " : ""}<i class="bi bi-star"></i> ${r.stargazers_count}<br>${updated}</div></a>`;
      }).join("");
      // Refresh the repo counter now that we know the real number.
      animateCounter($("#statRepos"));
    } catch {
      list.innerHTML = `<div class="list-group-item text-muted-2"><i class="bi bi-cloud-slash me-2"></i>
        Couldn't load repositories right now. <a class="link-accent" href="https://github.com/${esc(PROFILE.github)}" target="_blank" rel="noopener">Visit GitHub instead</a>.</div>`;
      $("#statRepos").dataset.count = 0;
    }
  }

  /* ---------- Photo gallery: filter + lightbox with keyboard/swipe ---------- */
  let galleryView = [];   // indexes of photos currently shown (after filtering)
  let lightboxPos = 0;

  function renderGallery() {
    const cats = ["All", ...new Set(GALLERY.map((g) => g.category))];
    $("#galleryFilters").innerHTML = cats.length > 2 ? cats.map((c, i) =>
      `<button type="button" class="btn ${i ? "" : "active"}" data-cat="${esc(c)}">${esc(c)}</button>`).join("") : "";
    const draw = (cat) => {
      galleryView = GALLERY.map((g, i) => i).filter((i) => cat === "All" || GALLERY[i].category === cat);
      $("#galleryGrid").innerHTML = galleryView.map((i, pos) => {
        const g = GALLERY[i];
        return `<div class="col-6 col-md-4 col-lg-3"><button type="button" class="gallery-tile" data-pos="${pos}" aria-label="Open photo: ${esc(g.caption)}">
          <img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy">
          <span class="gallery-caption"><span class="small">${esc(g.category)}</span>${esc(g.caption)}</span></button></div>`;
      }).join("");
    };
    draw("All");
    $("#galleryFilters").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b) return;
      $$("#galleryFilters .btn").forEach((x) => x.classList.toggle("active", x === b));
      draw(b.dataset.cat);
    });

    const lb = new bootstrap.Modal($("#lightbox"));
    const show = (pos) => {
      lightboxPos = (pos + galleryView.length) % galleryView.length;
      const g = GALLERY[galleryView[lightboxPos]];
      $("#lbImage").src = g.src;
      $("#lbImage").alt = g.caption;
      $("#lbCaption").textContent = g.caption;
      $("#lbCount").textContent = `${lightboxPos + 1} / ${galleryView.length}`;
    };
    $("#galleryGrid").addEventListener("click", (e) => {
      const t = e.target.closest("[data-pos]");
      if (!t) return;
      show(Number(t.dataset.pos));
      lb.show();
    });
    $("#lbPrev").addEventListener("click", () => show(lightboxPos - 1));
    $("#lbNext").addEventListener("click", () => show(lightboxPos + 1));
    $("#lightbox").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(lightboxPos - 1);
      if (e.key === "ArrowRight") show(lightboxPos + 1);
    });
    let startX = null;
    $("#lightbox").addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    $("#lightbox").addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(lightboxPos + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  /* ---------- Counters + reveal on scroll ---------- */
  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0, suffix = el.dataset.suffix || "";
    const dp = Number(el.dataset.decimals) || 0;
    if (reduceMotion) { el.textContent = target.toFixed(dp) + suffix; return; }
    const start = performance.now(), dur = 1200;
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(dp) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function observeScroll() {
    $$(".section-head, .stat-card, .edu-card, .project-card, .github-feed, .contact-form").forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$(".stat-num", e.target).forEach(animateCounter);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach((el) => io.observe(el));

    const toTop = $("#toTop");
    const onScroll = () => toTop.classList.toggle("show", window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  /* ---------- Theme toggle ---------- */
  function initTheme() {
    const root = document.documentElement, btn = $("#themeToggle");
    const saved = localStorage.getItem("console-theme");
    const apply = (t) => {
      root.setAttribute("data-bs-theme", t);
      btn.innerHTML = `<i class="bi ${t === "dark" ? "bi-sun" : "bi-moon-stars"}"></i>`;
      btn.setAttribute("aria-label", `Switch to ${t === "dark" ? "light" : "dark"} theme`);
    };
    apply(saved || "dark");   // the console look starts dark
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      apply(next);
      localStorage.setItem("console-theme", next);
    });
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    const form = $("#contactForm"), msg = $("#cfMessage"), count = $("#charCount");
    const max = Number(msg.getAttribute("maxlength"));
    msg.addEventListener("input", () => {
      count.textContent = `${msg.value.length} / ${max}`;
      count.classList.toggle("near", msg.value.length > max * 0.9);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid").focus(); return; }
      const name = $("#cfName").value.trim(), reason = $("#cfReason").value;
      const subject = encodeURIComponent(`${reason} – from ${name}`);
      const body = encodeURIComponent(`${msg.value}\n\n— ${name} (${$("#cfEmail").value})`);
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      toast("Message ready", `Thanks ${name}! Your email app should open with the message filled in.`);
      form.reset(); form.classList.remove("was-validated"); count.textContent = `0 / ${max}`;
    });
  }

  /* ---------- Copy to clipboard ---------- */
  function initCopy() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = "Copy"), 1500);
      } catch {
        toast("Couldn't copy", "Your browser blocked clipboard access. Please copy it manually.");
      }
    });

    // Email links open the visitor's email app, and also copy the address
    // in case they use webmail and no email app opens.
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="mailto:"]');
      if (!link) return;
      navigator.clipboard?.writeText(PROFILE.email).then(
        () => toast("Email address copied", `${PROFILE.email} is copied, in case your email app doesn't open.`),
        () => {}
      );
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderProfile();
    renderEducation();
    renderProjects();
    bindProjects();
    // Applegreen feature card opens the matching project pop-up.
    const agIdx = PROJECTS.findIndex((p) => /applegreen/i.test(p.title));
    ["#challengeBtn", "#challengeFigure"].forEach((sel) => $(sel)?.addEventListener("click", () =>
      $(`#projectGrid [data-project="${agIdx}"]`)?.click()));
    renderGallery();
    observeScroll();
    initContactForm();
    initCopy();
    startTyping();
    loadGitHub();
    $$('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
  });
})();
