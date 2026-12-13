/* =========================================================================
   Console-only features (on top of main.js):
     A. Command palette: Ctrl+K, "/" or the top-bar search. Searches
        sections, projects, skills and actions, with keyboard navigation.
     B. Breadcrumb that follows the section you are reading (scrollspy).
     C. Sidebar helpers: close the mobile sidebar after a link is picked.
     D. Scroll progress bar along the top of the page.
   ========================================================================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const goTo = (id) => $(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  const yearLabel = (y) => ({ 2: "2nd year", 3: "3rd year", 4: "4th year", personal: "Personal" }[y] || String(y));

  /* ---------------- A. Command palette ---------------- */
  function palette() {
    const modalEl = $("#paletteModal");
    const modal = new bootstrap.Modal(modalEl);
    const input = $("#paletteInput"), list = $("#paletteList");

    // Build the searchable index once.
    const items = [];
    $$("#mainNav .nav-link").forEach((a) => items.push({
      group: "Sections", label: a.textContent.trim(), icon: a.querySelector(".bi").className.replace("bi ", ""),
      sub: a.getAttribute("href"), run: () => goTo(a.getAttribute("href"))
    }));
    PROJECTS.forEach((p, i) => items.push({
      group: "Projects", label: p.title, icon: "bi-box", sub: yearLabel(p.year), keys: p.tech.join(" ") + " " + p.summary,
      run: () => $(`#projectGrid [data-project="${i}"]`)?.click()
    }));
    // Skills are written in index.html, so read them from the page.
    $$(".skill-group").forEach((g) => {
      const group = $(".skill-group-name", g).textContent.trim();
      $$(".tech-tag", g).forEach((t) => items.push({
        group: "Skills", label: t.textContent.trim(), icon: "bi-cpu", sub: group, run: () => goTo("#skills")
      }));
    });
    const actions = [
      { label: "Toggle light / dark theme", icon: "bi-circle-half", run: () => $("#themeToggle").click() },
      { label: "Contact card", icon: "bi-person-lines-fill", run: () => bootstrap.Modal.getOrCreateInstance("#contactModal").show() },
      { label: "Download CV", icon: "bi-file-earmark-arrow-down", sub: "PDF", run: () => $("#cvLink").click() },
      { label: "Copy email address", icon: "bi-clipboard", sub: PROFILE.email, run: async () => {
          try { await navigator.clipboard.writeText(PROFILE.email); flash("Email copied", PROFILE.email); }
          catch { flash("Couldn't copy", "Your browser blocked clipboard access."); } } },
      { label: "Open GitHub profile", icon: "bi-github", sub: PROFILE.github, run: () => window.open(`https://github.com/${PROFILE.github}`, "_blank", "noopener") },
      PROFILE.tableau && { label: "Open Tableau Public", icon: "bi-bar-chart-line", run: () => window.open(PROFILE.tableau, "_blank", "noopener") }
    ].filter(Boolean);
    actions.forEach((a) => items.push({ group: "Actions", ...a }));

    // Score: exact substring beats a scattered (subsequence) match; earlier is better.
    const score = (text, q) => {
      const t = text.toLowerCase(), i = t.indexOf(q);
      if (i >= 0) return 100 - i;
      let pos = 0;
      for (const ch of q) { pos = t.indexOf(ch, pos); if (pos < 0) return -1; pos++; }
      return 10;
    };
    const highlight = (text, q) => {
      if (!q) return esc(text);
      const i = text.toLowerCase().indexOf(q);
      return i < 0 ? esc(text) : esc(text.slice(0, i)) + `<mark>${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length));
    };

    let results = [], active = 0;
    const render = () => {
      const q = input.value.trim().toLowerCase();
      results = q
        ? items.map((it) => ({ it, s: Math.max(score(it.label, q), it.keys ? score(it.keys, q) - 50 : -1, it.sub ? score(String(it.sub), q) - 60 : -1) }))
            .filter((r) => r.s > -1).sort((a, b) => b.s - a.s).slice(0, 14).map((r) => r.it)
        : items.filter((it) => it.group === "Sections" || it.group === "Actions");
      active = 0;
      if (!results.length) { list.innerHTML = `<li class="palette-empty">No results for “${esc(input.value)}”.</li>`; return; }
      let html = "", last = "";
      results.forEach((it, i) => {
        if (it.group !== last) { html += `<li class="palette-group" role="presentation">${it.group}</li>`; last = it.group; }
        html += `<li class="palette-item${i === 0 ? " active" : ""}" role="option" id="pi-${i}" data-i="${i}" aria-selected="${i === 0}">
          <i class="bi ${it.icon}"></i><span>${highlight(it.label, q)}</span>${it.sub ? `<span class="pi-sub">${esc(it.sub)}</span>` : ""}</li>`;
      });
      list.innerHTML = html;
      input.setAttribute("aria-activedescendant", "pi-0");
    };
    const setActive = (i) => {
      if (!results.length) return;
      active = (i + results.length) % results.length;
      $$(".palette-item", list).forEach((el) => {
        const on = Number(el.dataset.i) === active;
        el.classList.toggle("active", on);
        el.setAttribute("aria-selected", on);
        if (on) el.scrollIntoView({ block: "nearest" });
      });
      input.setAttribute("aria-activedescendant", `pi-${active}`);
    };
    const choose = (i) => {
      const it = results[i];
      if (!it) return;
      modal.hide();
      // Run after the palette has closed so focus and scrolling behave.
      modalEl.addEventListener("hidden.bs.modal", () => it.run(), { once: true });
    };

    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") { e.preventDefault(); choose(active); }
    });
    list.addEventListener("click", (e) => { const el = e.target.closest(".palette-item"); if (el) choose(Number(el.dataset.i)); });
    list.addEventListener("mousemove", (e) => { const el = e.target.closest(".palette-item"); if (el && Number(el.dataset.i) !== active) setActive(Number(el.dataset.i)); });

    const open = () => { input.value = ""; render(); modal.show(); };
    modalEl.addEventListener("shown.bs.modal", () => input.focus());
    $("#cmdTrigger").addEventListener("click", open);
    $$("[data-open-palette]").forEach((b) => b.addEventListener("click", open));
    document.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
      else if (e.key === "/" && !typing && !document.querySelector(".modal.show")) { e.preventDefault(); open(); }
    });
  }

  const flash = (title, body) => {
    $("#toastTitle").textContent = title;
    $("#toastBody").textContent = body;
    bootstrap.Toast.getOrCreateInstance($("#appToast"), { delay: 3000 }).show();
  };

  /* ---------------- B. Breadcrumb follows scrollspy ---------------- */
  function breadcrumb() {
    const crumb = $("#crumbSection");
    const update = () => {
      // Near the top nothing may be "active" yet, so fall back to Home.
      const a = window.scrollY < 200 ? null : $("#mainNav .nav-link.active");
      crumb.textContent = a ? a.textContent.trim() : "Home";
    };
    window.addEventListener("activate.bs.scrollspy", update);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------------- C. Sidebar + small bits ---------------- */
  function sidebar() {
    const side = $("#sidebar");
    $$("#mainNav .nav-link").forEach((l) => l.addEventListener("click", () => {
      if (window.innerWidth < 992) bootstrap.Offcanvas.getInstance(side)?.hide();
    }));
    $("#sideAvailability").textContent = PROFILE.availability;
    $("#cvQuick").href = PROFILE.cvFile;
  }

  /* ---------------- D. Scroll progress ---------------- */
  function scrollProgress() {
    const bar = $("#scrollProgress");
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    scrollProgress();
    palette();
    breadcrumb();
    sidebar();
  });
})();
