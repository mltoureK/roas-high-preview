(() => {
  const mount = document.querySelector(".feature-pair .signal-art");
  if (!mount) return;

  const wide = matchMedia("(min-width: 760px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const artwork = {
    portrait: {
      size: "0 0 600 800",
      fit: "xMidYMid meet",
      path: "M 444 263 C 447 275 449 280 460 286 C 485 298 519 308 535 326 C 549 342 536 350 514 358 C 494 365 468 371 441 378 C 397 390 350 405 314 423",
      x: 340.5, y: 272,
      bounds: [285, 240, 290, 208],
    },
    wide: {
      size: "0 0 1000 334",
      fit: "xMidYMid slice",
      path: "M 299 246 C 300 254 311 256 325 260 C 348 267 373 270 395 263 C 436 254 456 226 497 205 C 532 186 562 184 586 188 C 611 191 637 199 666 207",
      x: 224.5, y: 254.5,
      bounds: [272, 160, 422, 137],
    },
  };

  let svg;
  let inView = true;
  function updatePlayback() {
    const active = inView && !document.hidden && !reduced.matches;
    if (!svg) return;
    svg.classList.toggle("is-paused", !active);
    if (active) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }

  function draw() {
    svg?.remove();
    const art = wide.matches ? artwork.wide : artwork.portrait;
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("cable-activity");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("viewBox", art.size);
    svg.setAttribute("preserveAspectRatio", art.fit);
    const [x, y, width, height] = art.bounds;
    svg.innerHTML = `
      <defs>
        <path id="cable-light-route" d="${art.path}"/>
        <radialGradient id="cable-light-window">
          <stop offset="0" stop-color="white"/>
          <stop offset=".24" stop-color="white" stop-opacity=".93"/>
          <stop offset=".63" stop-color="white" stop-opacity=".42"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="cable-light-led">
          <stop offset="0" stop-color="#f5fdff"/>
          <stop offset=".19" stop-color="#e4f8ff" stop-opacity=".96"/>
          <stop offset=".37" stop-color="#99d7ff" stop-opacity=".84"/>
          <stop offset=".62" stop-color="#3493ff" stop-opacity=".48"/>
          <stop offset="1" stop-color="#1971ff" stop-opacity="0"/>
        </radialGradient>
        <mask id="cable-light-sweep" maskUnits="userSpaceOnUse"
            x="${x}" y="${y}" width="${width}" height="${height}">
          <circle r="29" fill="url(#cable-light-window)">
            <animateMotion dur="4.4s" begin="-1.62s" repeatCount="indefinite" path="${art.path}"
                calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".24 .12 .73 .95"/>
          </circle>
        </mask>
      </defs>
      <g class="cable-flow" mask="url(#cable-light-sweep)" fill="none" stroke-linecap="round">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.87;1"
            dur="4.4s" begin="-1.62s" repeatCount="indefinite"/>
        <use href="#cable-light-route" stroke="#266dff" stroke-width="12" stroke-opacity=".18"/>
        <use href="#cable-light-route" stroke="#589dff" stroke-width="6.2" stroke-opacity=".47"/>
        <use href="#cable-light-route" stroke="#a0d4ff" stroke-width="3.1" stroke-opacity=".86"/>
        <use href="#cable-light-route" stroke="#e1f4ff" stroke-width="1.45"/>
      </g>
      <circle class="modem-light" cx="${art.x}" cy="${art.y}" r="8.5" fill="url(#cable-light-led)"/>
    `;
    mount.append(svg);
    updatePlayback();
  }

  draw();
  wide.addEventListener("change", draw);
  reduced.addEventListener("change", updatePlayback);
  document.addEventListener("visibilitychange", updatePlayback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(mount);
  }
})();
