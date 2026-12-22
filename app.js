"use strict";
const root = document.documentElement;

try {
  if (localStorage.getItem("atlas-language") === "es") root.lang = "es";
} catch {}
if (!location.hash) root.classList.add("intro");

document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".language button");

  function update() {
    for (const button of buttons)
      button.setAttribute("aria-pressed", String(button.lang === root.lang));
    const label = document.querySelector(
      `.map a[href="${CSS.escape(location.hash)}"] [data-${root.lang}]`,
    );
    document.title = label
      ? `Sammy Vallejo · ${label.textContent}`
      : "Sammy Vallejo";
  }

  for (const button of buttons)
    button.addEventListener("click", () => {
      root.lang = button.lang;
      try {
        localStorage.setItem("atlas-language", root.lang);
      } catch {}
      update();
    });

  window.addEventListener("hashchange", () => {
    root.classList.remove("intro");
    root.classList.add("returning");
    update();
  });
  update();
  setUpFlight();
  drawStars(document.querySelector(".stars").children);
});

// Al elegir un destino, un punto sale del Sol, recorre la línea y el mapa
// se acerca al púlsar antes de abrir la sección. "Sobre mí" es el propio Sol:
// ahí no hay recorrido, solo el acercamiento.
function setUpFlight() {
  const DURATION = 650;
  const map = document.querySelector(".map");
  const traveler = map.querySelector(".traveler");
  const position = (link) =>
    link.querySelector(".pulsar").transform.baseVal.consolidate().matrix;
  const sun = map.querySelector(".here");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let animations = [];

  function stop() {
    for (const animation of animations) animation.cancel();
    animations = [];
    root.classList.remove("flying");
    map.querySelector(".destination")?.classList.remove("destination");
  }

  function fly(link) {
    stop();
    root.classList.remove("intro");
    const { e: x, f: y } = position(link);
    const { e: sunX, f: sunY } = position(sun);
    const duration = link === sun ? 420 : DURATION;
    const box = map.viewBox.baseVal;
    const left = ((x - box.x) / box.width) * 100;
    const top = ((y - box.y) / box.height) * 100;
    root.classList.add("flying");
    link.classList.add("destination");
    map.style.transformOrigin = `${left}% ${top}%`;

    const trip = traveler.animate(
      [
        {
          opacity: 1,
          transform: `translate(${sunX}px, ${sunY}px)`,
          easing: "cubic-bezier(.5, 0, .3, 1)",
        },
        { opacity: 1, transform: `translate(${x}px, ${y}px)`, offset: 0.62 },
        { opacity: 1, transform: `translate(${x}px, ${y}px)` },
      ],
      duration,
    );
    const zoom = map.animate(
      [
        { opacity: 1, transform: "none" },
        {
          opacity: 1,
          transform: "none",
          offset: link === sun ? 0 : 0.35,
          easing: "cubic-bezier(.6, 0, .9, .6)",
        },
        {
          opacity: 0,
          transform: `translate(${50 - left}%, ${50 - top}%) scale(2.6)`,
        },
      ],
      { duration, fill: "forwards" },
    );
    animations = [trip, zoom];
    zoom.onfinish = () => {
      location.assign(link.href.baseVal);
      stop();
    };
  }

  for (const link of map.querySelectorAll('a[href^="#"]'))
    link.addEventListener("click", (event) => {
      const newTab =
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
      if (newTab || reduced.matches) return;
      event.preventDefault();
      fly(link);
    });
  window.addEventListener("hashchange", stop);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") stop();
  });
}

// Cielo con semilla fija: siempre salen las mismas estrellas.
function drawStars(layers) {
  let seed = 15642;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const add = (layer, tag, attrs) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    layer.append(el);
  };
  for (let n = 0; n < 365; n++) {
    const cx = random() * 800;
    const cy = random() * 650;
    const glow = random() ** 3;
    const r = 0.44 + glow * 0.94;
    const layer = layers[n % 5 === 0 ? 1 + (n % 3) : 0];
    const shade = random();
    const fill = shade < 0.14 ? "#ffe3bd" : shade < 0.57 ? "#bcd9ff" : "#f3f7ff";
    if (glow > 0.82) {
      add(layer, "circle", { cx, cy, r: r * 2.9, fill, opacity: 0.075 });
      if (n % 3 === 0)
        add(layer, "path", {
          d: `M${cx - 3.8} ${cy}h7.6M${cx} ${cy - 3.8}v7.6`,
          stroke: fill,
          "stroke-width": 0.65,
          opacity: 0.65,
        });
    }
    add(layer, "circle", { cx, cy, r, fill, opacity: 0.34 + glow * 0.6 });
  }
}
