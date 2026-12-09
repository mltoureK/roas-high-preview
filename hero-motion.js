(() => {
  const opening = document.querySelector("#demo .entry-layout");
  const campaigns = opening.querySelector(".entry-screen-crop");
  const scene = document.querySelector(".feature-pair");
  const art = scene.querySelector(".signal-art");
  const photo = art.querySelector(".feature-art");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let frame = 0;

  // Continue the top edge of the actual responsive photo into the existing fade.
  // This provides travel room without zooming in or exposing a strip of flat color.
  const edge = photo.cloneNode(true);
  edge.classList.add("edge-reflection");
  photo.after(edge);

  function shift(layer, distance) {
    const transform = distance > 0 ? `translate3d(0, ${distance.toFixed(2)}px, 0)` : "";
    if (layer.style.transform !== transform) layer.style.transform = transform;
  }

  function render() {
    frame = 0;
    const openingRect = opening.getBoundingClientRect();
    const sceneRect = scene.getBoundingClientRect();
    const scroll = Math.max(0, window.scrollY);
    const screenTravel = openingRect.bottom > 0 ? Math.min(scroll * .24, 42) : 0;

    // Move the cable artwork from the first swipe and settle it as the scene exits.
    const depth = scroll / (scroll + 220);
    const travelLimit = Math.min(86, sceneRect.height * .17);
    const remaining = Math.max(0, Math.min(1, sceneRect.bottom / Math.max(1, sceneRect.height * .48)));
    const settle = remaining * remaining * (3 - 2 * remaining);
    const photoTravel = travelLimit * depth * settle;
    shift(campaigns, screenTravel);
    shift(art, photoTravel);
  }

  function schedule() {
    if (motion.matches && !frame) frame = requestAnimationFrame(render);
  }

  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    window.removeEventListener("scroll", schedule);
    if (motion.matches && visible.size) window.addEventListener("scroll", schedule, { passive: true });
    schedule();
  }, { rootMargin: "64px 0px" });

  function syncMotion() {
    observer.disconnect();
    visible.clear();
    window.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
    if (motion.matches) {
      observer.observe(opening);
      observer.observe(scene);
      schedule();
    } else {
      shift(campaigns, 0);
      shift(art, 0);
    }
  }

  motion.addEventListener("change", syncMotion);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule);
  syncMotion();
})();
