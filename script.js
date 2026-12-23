document.addEventListener("DOMContentLoaded", () => {
  /* ADD / EDIT PROJECTS HERE. folder = folder next to index.html, count = number of images (1 … n, png/jpg/jpeg).
     category: "branding" | "social" | "print"  — label is the text shown on the site. */
  const PROJECTS = [
    { title: "The Called Out", category: "social", label: "Social Media", folder: "Social Media 1", count: 8 },
    { title: "Winnie Co Brand Identity", category: "branding", label: "Branding", folder: "Branding 1", count: 6 },
    { title: "The Seat of Kings", category: "social", label: "Social Media", folder: "Social Media 2", count: 11 },
    { title: "SPE Oil & Gas Week", category: "social", label: "Social Media", folder: "Social Media 3", count: 7 },
    { title: "RCCG DTCE", category: "social", label: "Social Media", folder: "Social Media 4", count: 7 },
  ];
  const EMAIL = "olotubukunmi@gmail.com";
  const EXTS = ["png", "jpg", "jpeg", "PNG", "JPG", "JPEG"];
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, "0");
  PROJECTS.forEach((p) => (p.slug = p.folder.toLowerCase().replace(/[^a-z0-9]+/g, "-")));

  function setSrc(img, p, n) {
    const order = p.ext ? [p.ext, ...EXTS.filter((e) => e !== p.ext)] : EXTS;
    let i = 0;
    const next = () => { if (i < order.length) img.src = encodeURI(`${p.folder}/${n}.${order[i++]}`); else img.onerror = null; };
    img.onload = () => { p.ext = order[i - 1]; };
    img.onerror = next; next();
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  const watch = (root) => root.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));

  /* Cards */
  function cards(el) {
    PROJECTS.forEach((p, i) => {
      const a = document.createElement("a");
      a.className = "card reveal"; a.href = `#/work/${p.slug}`; a.dataset.category = p.category;
      a.innerHTML = `<div class="thumb"><img alt="${p.title}" loading="lazy" /></div>
        <div class="meta"><span class="num">${pad(i + 1)}</span><h3>${p.title}</h3><span class="cat">${p.label} →</span></div>`;
      setSrc(a.querySelector("img"), p, 1);
      el.appendChild(a);
    });
  }
  cards($("featGrid")); cards($("workGrid"));
  $("insideList").innerHTML = PROJECTS.map((p, i) => `<a href="#/work/${p.slug}">${pad(i + 1)} ${p.title}</a>`).join("");
  $("footProjects").innerHTML = PROJECTS.map((p) => `<li><a href="#/work/${p.slug}">${p.title}</a></li>`).join("");
  document.querySelectorAll(".yr").forEach((e) => (e.textContent = new Date().getFullYear()));

  /* Call-to-action blocks */
  document.querySelectorAll("[data-cta]").forEach((el) => {
    const home = el.dataset.cta === "home";
    el.innerHTML = `<section class="cta"><p class="eyebrow light reveal">Let's work together</p>
      <h2 class="reveal d1">Have a brand<br />to build?</h2>
      <p class="reveal d2">We create visuals that accurately represent your ideas to customers, clients or attendees. By aligning your visual identity with your core message, we maximize your sales, engagement and event turnout.</p>
      <div class="actions reveal d3">${home ? '<a href="#/contact" class="btn light">Start a project</a>' : ""}<a href="mailto:${EMAIL}" class="btn ${home ? "outline" : "light"}">${home ? "Email me" : EMAIL + " →"}</a></div></section>`;
  });

  /* Work filters */
  const wCards = [...$("workGrid").children];
  document.querySelectorAll(".filter-btn").forEach((btn) => btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    let shown = 0;
    wCards.forEach((c) => { const ok = btn.dataset.filter === "all" || c.dataset.category === btn.dataset.filter; c.hidden = !ok; if (ok) shown++; });
    $("empty").hidden = shown !== 0;
  }));

  /* Project page */
  function project(p) {
    const i = PROJECTS.indexOf(p), nx = PROJECTS[(i + 1) % PROJECTS.length];
    $("projectView").innerHTML = `<a href="#/work" class="arrow back">← All work</a>
      <p class="eyebrow reveal">${pad(i + 1)} — ${p.label}</p><h1 class="reveal d1">${p.title}</h1>
      <div class="shots"></div>
      <a href="#/work/${nx.slug}" class="next reveal"><span>Next project</span><b>${nx.title} →</b></a>`;
    const box = $("projectView").querySelector(".shots");
    for (let n = 1; n <= p.count; n++) {
      const img = document.createElement("img");
      img.className = "reveal"; img.alt = `${p.title} — image ${n}`; img.loading = n > 2 ? "lazy" : "eager";
      setSrc(img, p, n); box.appendChild(img);
    }
  }

  /* Router: #/  #/about  #/work  #/work/<slug>  #/contact */
  const TITLES = { home: "", about: "About me — ", work: "My work — ", contact: "Contact — " };
  function route() {
    const [page = "", slug] = location.hash.replace(/^#\/?/, "").split("/");
    let view = page || "home", p = null;
    if (view === "work" && slug) { p = PROJECTS.find((x) => x.slug === slug); view = p ? "project" : "work"; }
    if (!(view in TITLES) && view !== "project") view = "home";
    if (p) project(p);
    document.querySelectorAll("[data-view]").forEach((s) => (s.hidden = s.dataset.view !== view));
    document.querySelectorAll("#navLinks a").forEach((a) =>
      a.classList.toggle("active", a.dataset.r === (view === "project" ? "work" : view)));
    document.title = (p ? p.title + " — " : TITLES[view] || "") + "Olotu Bukunmi";
    scrollTo({ top: 0, behavior: "instant" });
    setMenu(false); requestAnimationFrame(() => watch(document.body));
  }

  /* Menu, nav, back to top */
  const links = $("navLinks"), mb = $("menuBtn");
  function setMenu(open) { links.classList.toggle("open", open); mb.setAttribute("aria-expanded", open); }
  mb.onclick = () => setMenu(!links.classList.contains("open"));
  const onScroll = () => $("nav").classList.toggle("scrolled", scrollY > 20);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  $("backTop").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  addEventListener("hashchange", route); route();
});
