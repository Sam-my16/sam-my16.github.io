"use strict";

// Galería 3D: las fotos giran en una órbita. Se gira arrastrando, con las
// flechas o tocando una foto; la del frente se abre en grande.
document.addEventListener("DOMContentLoaded", () => {
  const TILT = 9; // inclinación de la órbita, en grados

  const gallery = document.querySelector(".gallery");
  const stage = gallery.querySelector(".stage");
  const orbit = gallery.querySelector(".orbit");
  const controls = gallery.querySelector(".controls");
  const path = gallery.querySelector(".orbit-path");
  const viewer = document.querySelector(".viewer");
  const tabs = gallery.querySelectorAll(".tabs button");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let frames = [];
  let turn = 0; // posición actual, en fotos
  let target = 0;
  let raf = 0;

  const mod = (a, n) => ((a % n) + n) % n;
  const front = () => mod(Math.round(target), frames.length);

  function draw() {
    const width = stage.clientWidth;
    if (!width || !frames.length) return;
    const card = frames[0].offsetWidth;
    const rx = Math.min(width * 0.42, width / 2 - card * 0.32);
    const rz = Math.max(230, rx * 0.9);
    orbit.style.transform = `translate3d(0, ${-rz * 0.08}px, ${-rz}px) rotateX(${-TILT}deg)`;
    path.style.width = `${2 * rx}px`;
    path.style.height = `${2 * rz}px`;
    frames.forEach((frame, i) => {
      const angle = ((i - turn) / frames.length) * 2 * Math.PI;
      const depth = (Math.cos(angle) + 1) / 2; // 1 al frente, 0 al fondo
      frame.style.transform =
        `translate(-50%, -50%) translate3d(${rx * Math.sin(angle)}px, 0, ${rz * Math.cos(angle)}px) ` +
        `rotateX(${TILT}deg) rotateY(${28 * Math.sin(angle)}deg)`;
      frame.style.filter = `brightness(${0.3 + 0.7 * depth ** 1.5})`;
      // Las del fondo no reciben toques: podían tapar a la del frente.
      frame.style.pointerEvents = depth > 0.5 ? "" : "none";
      frame.tabIndex = i === front() ? 0 : -1;
    });
  }

  // Suavizado según el tiempo real: gira igual a 30, 60 o 120 cuadros por segundo.
  let last = 0;
  function animate(now) {
    turn += (target - turn) * (1 - Math.exp(-Math.min(Math.max(now - last, 0), 200) / 110));
    last = now;
    if (Math.abs(target - turn) < 0.002) turn = target;
    draw();
    raf = turn === target ? 0 : requestAnimationFrame(animate);
  }

  function goTo(position) {
    target = position;
    if (reduced.matches) turn = target;
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(animate);
  }

  // Lleva la foto i al frente por el camino más corto.
  function bring(i) {
    const n = frames.length;
    let step = mod(i - target, n);
    if (step > n / 2) step -= n;
    goTo(Math.round(target + step));
  }

  // En grande se ve siempre la foto del frente: al pasar, la órbita acompaña.
  function enlarge() {
    const photo = frames[front()].photo;
    const img = viewer.querySelector("img");
    img.src = photo.src;
    img.alt = photo[document.documentElement.lang] ?? "";
    for (const n of [-1, 1])
      new Image().src = frames[mod(front() + n, frames.length)].photo.src;
  }
  function pass(n) {
    if (frames.length < 2) return;
    step(n);
    enlarge();
  }

  function show(group) {
    for (const tab of tabs)
      tab.setAttribute("aria-pressed", String(tab.dataset.group === group));
    for (const text of gallery.querySelectorAll(".group-text"))
      text.hidden = text.dataset.group !== group;

    for (const frame of frames) frame.remove();
    // Los grupos sin fotos muestran solo su texto.
    const photos = FOTOS[group] ?? [];
    stage.hidden = controls.hidden = !photos.length;
    frames = photos.map((photo, i) => {
      const frame = document.createElement("button");
      frame.type = "button";
      frame.className = "frame";
      frame.photo = photo;
      const img = new Image();
      img.src = photo.src;
      img.alt = photo[document.documentElement.lang] ?? "";
      img.draggable = false;
      frame.append(img);
      frame.addEventListener("click", () => {
        if (dragged) return;
        if (i !== front()) return bring(i);
        enlarge();
        viewer.classList.toggle("single", frames.length < 2);
        viewer.showModal();
      });
      orbit.append(frame);
      return frame;
    });
    if (!frames.length) return;
    turn = 0;
    goTo(0);
    draw();
  }

  // Arrastre con el mouse o el dedo; el desplazamiento vertical sigue libre.
  let drag = null;
  let dragged = false;
  stage.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    dragged = false;
    drag = { x: event.clientX, from: target, last: event.clientX, speed: 0 };
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!dragged && Math.abs(dx) < 6) return;
    dragged = true;
    drag.speed = event.clientX - drag.last;
    drag.last = event.clientX;
    goTo(drag.from - dx / (stage.clientWidth * 0.3));
  });
  const release = () => {
    if (drag && dragged)
      goTo(Math.round(target - (drag.speed * 6) / stage.clientWidth));
    drag = null;
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  const step = (n) => goTo(Math.round(target) + n);
  gallery.querySelector(".previous").addEventListener("click", () => step(-1));
  gallery.querySelector(".next").addEventListener("click", () => step(1));
  stage.addEventListener("keydown", (event) => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!n) return;
    event.preventDefault();
    step(n);
    frames[front()].tabIndex = 0;
    frames[front()].focus({ preventScroll: true });
  });

  for (const tab of tabs)
    tab.addEventListener("click", () => show(tab.dataset.group));

  // Foto en grande: se pasa tocando el lado izquierdo o derecho, deslizando
  // o con las flechas; se cierra con la × o tocando fuera.
  viewer.querySelector(".previous").addEventListener("click", () => pass(-1));
  viewer.querySelector(".next").addEventListener("click", () => pass(1));
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", (event) => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (n) pass(n);
  });
  const large = viewer.querySelector("img");
  let press = null;
  large.addEventListener("pointerdown", (event) => {
    if (!event.button && event.isPrimary) press = event.clientX;
  });
  large.addEventListener("pointerup", (event) => {
    if (press === null) return;
    const dx = event.clientX - press;
    press = null;
    const box = large.getBoundingClientRect();
    if (Math.abs(dx) > 30) pass(dx < 0 ? 1 : -1);
    else pass(event.clientX < box.left + box.width / 2 ? -1 : 1);
  });
  large.addEventListener("pointercancel", () => (press = null));
  new ResizeObserver(draw).observe(stage);
  show("divulgacion");
});
