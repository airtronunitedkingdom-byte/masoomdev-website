/* MasoomDev Layout Rebuild — visitor-side layout shuffle.
   Content never changes; only the layout (palette, fonts, nav, cards,
   background, density...) is randomised, entirely in the visitor's browser.
   The server always serves the default design: with no saved layout and no
   ?layout=N, this script only adds the floating control pill. */
(function () {
  "use strict";
  if (window.__mdRebuild) return;
  window.__mdRebuild = true;

  var PALETTES = [
    {name:"Indigo Sky",  bg:"#f6f7fb",surface:"#ffffff",surface2:"#eef1f8",glass:"rgba(255,255,255,.55)",text:"#161a26",muted:"#4c5468",accent:"#4f46e5",accent2:"#06b6d4",onAccent:"#ffffff",border:"#d9deeb",shadow:"rgba(22,26,38,.14)"},
    {name:"Midnight Neon",bg:"#0b0e1a",surface:"#151a2e",surface2:"#1d2440",glass:"rgba(21,26,46,.55)",text:"#eef1ff",muted:"#a7b0d0",accent:"#7c6cff",accent2:"#22d3ee",onAccent:"#ffffff",border:"#2b3358",shadow:"rgba(0,0,0,.5)"},
    {name:"Paper Cream", bg:"#faf6ee",surface:"#fffdf7",surface2:"#f1e9d8",glass:"rgba(255,253,247,.6)",text:"#2b2118",muted:"#6d5c4a",accent:"#b45309",accent2:"#d97706",onAccent:"#ffffff",border:"#e3d5bd",shadow:"rgba(80,55,20,.16)"},
    {name:"Forest Mist", bg:"#eef6f1",surface:"#ffffff",surface2:"#dcefe2",glass:"rgba(255,255,255,.55)",text:"#12261b",muted:"#44604f",accent:"#15803d",accent2:"#0d9488",onAccent:"#ffffff",border:"#c4dfcd",shadow:"rgba(18,60,35,.16)"},
    {name:"Rose Noir",   bg:"#17101a",surface:"#241627",surface2:"#301c35",glass:"rgba(36,22,39,.55)",text:"#fbeef7",muted:"#d3aec6",accent:"#ec4899",accent2:"#a855f7",onAccent:"#ffffff",border:"#472a4d",shadow:"rgba(0,0,0,.5)"},
    {name:"Ocean Deep",  bg:"#06202e",surface:"#0b3045",surface2:"#10405c",glass:"rgba(11,48,69,.55)",text:"#e8f6fd",muted:"#9fc6da",accent:"#0ea5e9",accent2:"#2dd4bf",onAccent:"#04222e",border:"#1b4f6e",shadow:"rgba(0,0,0,.45)"},
    {name:"Sunset Pop",  bg:"#fff4ec",surface:"#ffffff",surface2:"#ffe7d6",glass:"rgba(255,255,255,.55)",text:"#33180a",muted:"#7a4a30",accent:"#ea580c",accent2:"#db2777",onAccent:"#ffffff",border:"#f5d3ba",shadow:"rgba(120,50,10,.18)"},
    {name:"Slate Mono",  bg:"#f4f4f5",surface:"#ffffff",surface2:"#e7e7ea",glass:"rgba(255,255,255,.55)",text:"#18181b",muted:"#52525b",accent:"#27272a",accent2:"#71717a",onAccent:"#ffffff",border:"#d4d4d8",shadow:"rgba(0,0,0,.14)"},
    {name:"Lavender Air",bg:"#f5f2ff",surface:"#ffffff",surface2:"#eae3ff",glass:"rgba(255,255,255,.55)",text:"#241a45",muted:"#5c5185",accent:"#7c3aed",accent2:"#2563eb",onAccent:"#ffffff",border:"#d9cffb",shadow:"rgba(60,30,140,.16)"},
    {name:"Terminal",    bg:"#07120b",surface:"#0d2014",surface2:"#14301d",glass:"rgba(13,32,20,.55)",text:"#d9ffe3",muted:"#8fd3a5",accent:"#22c55e",accent2:"#a3e635",onAccent:"#06130a",border:"#1f4a2d",shadow:"rgba(0,0,0,.5)"}
  ];
  var FONTS = [
    {name:"Geometric", head:'"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif',
     body:'"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif',weight:"800",spacing:"-.02em"},
    {name:"Serif Display", head:'Georgia,"Times New Roman",Times,serif',
     body:'"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif',weight:"700",spacing:"0"},
    {name:"Rounded", head:'"Trebuchet MS","Comic Sans MS","Segoe UI",system-ui,sans-serif',
     body:'"Trebuchet MS","Segoe UI",system-ui,Arial,sans-serif',weight:"800",spacing:"0"},
    {name:"Mono Accent", head:'"Cascadia Code",Consolas,"Courier New",monospace',
     body:'"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif',weight:"700",spacing:"-.03em"},
    {name:"Classic Sans", head:'Verdana,Geneva,Tahoma,sans-serif',
     body:'Verdana,Geneva,Tahoma,sans-serif',weight:"700",spacing:"-.01em"}
  ];
  var HEROES  = ["left","centre","split"];
  var CARDS   = ["flat","outline","glass","elevated","bold"];
  var RADII   = [{name:"Sharp",r:"2px",rl:"4px",btn:"3px"},
                 {name:"Soft", r:"14px",rl:"22px",btn:"12px"},
                 {name:"Pill", r:"26px",rl:"34px",btn:"999px"}];
  var DENSITY = [{name:"Compact",space:".72"},{name:"Roomy",space:"1.12"}];
  var NAVS    = ["solid","pill","minimal"];
  var BGS     = [{id:"plain",name:"Plain"},{id:"dots",name:"Dot Grid"},{id:"grid",name:"Line Grid"},
                 {id:"mesh",name:"Gradient Mesh"},{id:"stripes",name:"Stripes"}];
  var GRIDS   = [{name:"Wide Cards",min:"460px"},{name:"Classic Grid",min:"320px"},
                 {name:"Dense Grid",min:"250px"}];
  var BTNS    = ["solid","outline","gradient"];
  var NAME_A  = ["Neon","Paper","Velvet","Cosmic","Amber","Crystal","Retro","Solar","Lunar","Electric","Quiet","Bold"];
  var NAME_B  = ["Grid","Serif","Waves","Blocks","Glow","Garden","Circuit","Meadow","Summit","Harbour","Studio","Drift"];

  var STORE_KEY = "masoomdev-layout-seed";
  var root = document.documentElement;
  var currentSeed = 0;
  var label = null;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

  function configForSeed(seed) {
    var rng = mulberry32(seed);
    var cfg = {
      palette: Math.floor(rng() * PALETTES.length),
      font:    Math.floor(rng() * FONTS.length),
      hero:    pick(rng, HEROES),
      card:    pick(rng, CARDS),
      radius:  Math.floor(rng() * RADII.length),
      density: Math.floor(rng() * DENSITY.length),
      nav:     pick(rng, NAVS),
      bg:      Math.floor(rng() * BGS.length),
      grid:    Math.floor(rng() * GRIDS.length),
      btn:     pick(rng, BTNS)
    };
    return { cfg: cfg, name: pick(rng, NAME_A) + " " + pick(rng, NAME_B) };
  }

  var VARS = ["--rb-bg","--rb-surface","--rb-surface2","--rb-glass","--rb-text",
    "--rb-muted","--rb-accent","--rb-accent2","--rb-on-accent","--rb-border",
    "--rb-shadow","--rb-radius","--rb-radius-lg","--rb-btn-radius","--rb-space",
    "--rb-card-min","--rb-font-head","--rb-font-body","--rb-head-weight",
    "--rb-head-spacing"];
  var ATTRS = ["data-rb","data-rb-hero","data-rb-card","data-rb-nav",
    "data-rb-bg","data-rb-btn","data-rb-density"];

  function apply(seed) {
    currentSeed = seed;
    var s = root.style;
    if (seed === 0) {
      ATTRS.forEach(function (a) { root.removeAttribute(a); });
      VARS.forEach(function (v) { s.removeProperty(v); });
      if (label) label.innerHTML = "Layout <b>#0</b><span class=\"rb-name\">Default</span>";
    } else {
      var out = configForSeed(seed), cfg = out.cfg;
      var p = PALETTES[cfg.palette], f = FONTS[cfg.font], r = RADII[cfg.radius];
      s.setProperty("--rb-bg", p.bg);
      s.setProperty("--rb-surface", p.surface);
      s.setProperty("--rb-surface2", p.surface2);
      s.setProperty("--rb-glass", p.glass);
      s.setProperty("--rb-text", p.text);
      s.setProperty("--rb-muted", p.muted);
      s.setProperty("--rb-accent", p.accent);
      s.setProperty("--rb-accent2", p.accent2);
      s.setProperty("--rb-on-accent", p.onAccent);
      s.setProperty("--rb-border", p.border);
      s.setProperty("--rb-shadow", p.shadow);
      s.setProperty("--rb-radius", r.r);
      s.setProperty("--rb-radius-lg", r.rl);
      s.setProperty("--rb-btn-radius", r.btn);
      s.setProperty("--rb-space", DENSITY[cfg.density].space);
      s.setProperty("--rb-card-min", GRIDS[cfg.grid].min);
      s.setProperty("--rb-font-head", f.head);
      s.setProperty("--rb-font-body", f.body);
      s.setProperty("--rb-head-weight", f.weight);
      s.setProperty("--rb-head-spacing", f.spacing);
      root.setAttribute("data-rb", "1");
      root.setAttribute("data-rb-hero", cfg.hero);
      root.setAttribute("data-rb-card", cfg.card);
      root.setAttribute("data-rb-nav", cfg.nav);
      root.setAttribute("data-rb-bg", BGS[cfg.bg].id);
      root.setAttribute("data-rb-btn", cfg.btn);
      root.setAttribute("data-rb-density", DENSITY[cfg.density].name.toLowerCase());
      if (label) label.innerHTML = "Layout <b>#" + seed + "</b><span class=\"rb-name\">" + out.name + "</span>";
    }
    try { localStorage.setItem(STORE_KEY, String(seed)); } catch (e) {}
    try {
      var url = new URL(window.location.href);
      if (seed === 0) url.searchParams.delete("layout");
      else url.searchParams.set("layout", String(seed));
      history.replaceState(null, "", url.toString());
    } catch (e) {}
  }

  function rebuild() {
    var seed;
    do { seed = 1 + Math.floor(Math.random() * 99999); } while (seed === currentSeed);
    apply(seed);
  }

  /* Apply any saved/shared layout immediately (script sits right after
     <body>, so this runs before first paint in practice). */
  var initial = 0;
  try {
    var q = new URLSearchParams(window.location.search).get("layout");
    if (q !== null && /^\d+$/.test(q)) initial = parseInt(q, 10);
    else {
      var saved = localStorage.getItem(STORE_KEY);
      if (saved !== null && /^\d+$/.test(saved)) initial = parseInt(saved, 10);
    }
  } catch (e) {}
  if (initial > 0) apply(initial);
  else currentSeed = 0;

  function buildPill() {
    if (document.querySelector(".rb-pill")) return;
    var pill = document.createElement("div");
    pill.className = "rb-pill";
    pill.setAttribute("role", "region");
    pill.setAttribute("aria-label", "Layout rebuild controls");
    label = document.createElement("span");
    label.className = "rb-label";
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "rb-reset";
    reset.textContent = "Reset";
    reset.title = "Back to the default design";
    reset.addEventListener("click", function () { apply(0); });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rb-rebuild";
    btn.textContent = "🔀 Rebuild";
    btn.title = "Rebuild the layout (press R)";
    btn.addEventListener("click", rebuild);
    pill.appendChild(btn);
    pill.appendChild(label);
    pill.appendChild(reset);
    document.body.appendChild(pill);
    /* refresh label for the seed applied before the pill existed */
    if (currentSeed > 0) {
      label.innerHTML = "Layout <b>#" + currentSeed + "</b><span class=\"rb-name\">" +
        configForSeed(currentSeed).name + "</span>";
    } else {
      label.innerHTML = "Layout <b>#0</b><span class=\"rb-name\">Default</span>";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildPill);
  } else {
    buildPill();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "r" && e.key !== "R") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
              t.tagName === "SELECT" || t.isContentEditable)) return;
    rebuild();
  });
})();
