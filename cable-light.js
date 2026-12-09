(() => {
  const mount = document.querySelector(".feature-pair .signal-art");
  if (!mount) return;

  const wide = matchMedia("(min-width: 760px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const artwork = {
    portrait: {
      size: "0 0 600 800",
      fit: "xMidYMid meet",
      runs: [
        "M 444 263 C 445 281 456 290 481 301 S 542 322 539 345 C 537 371 496 379 453 389 S 361 414 312 432",
        "M 295 347 C 303 312 280 291 246 286 C 205 278 166 289 135 310 C 98 334 76 368 76 398 C 72 431 93 451 130 462",
        "M 174 471 C 196 475 224 473 249 469",
        "M 416 444 C 455 445 480 460 479 483 C 478 518 428 540 377 553 C 320 568 278 566 226 574 C 143 583 86 603 40 648 L -14 693",
      ],
      // Between visible runs the wire passes behind the two support icons.
      joins: ["Q 302 398 295 347", "L 174 471", "Q 335 439 416 444"],
      x: 340.5, y: 272,
    },
    wide: {
      size: "0 0 1000 334",
      fit: "xMidYMid slice",
      runs: [
        "M 299 246 C 302 263 334 270 360 274 C 402 279 429 262 461 240 S 516 196 554 195 C 613 187 666 222 713 224 C 768 231 834 211 868 184 C 893 164 897 136 877 120 C 852 103 805 111 763 126",
        "M 751 70 C 760 45 741 30 713 28 C 677 24 646 37 622 53 C 594 73 582 102 594 128 C 600 140 616 149 633 154",
        "M 668 158 Q 693 161 718 157",
        "M 889 196 C 928 191 964 172 1010 141",
      ],
      joins: ["Q 749 106 751 70", "L 668 158", "Q 811 200 889 196"],
      x: 224.5, y: 254.5,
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
    const travel = art.runs.reduce((path, run, i) =>
      i === 0 ? run : path + " " + art.joins[i - 1] + run.replace(/^M [\d.]+ [\d.]+/, ""), "");
    const [, , width, height] = art.size.split(" ");
    svg.innerHTML = `
      <defs>
        <path id="cable-light-route" d="${art.runs.join(" ")}"/>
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
            x="0" y="0" width="${width}" height="${height}">
          <circle r="47" fill="url(#cable-light-window)">
            <animateMotion dur="6.3s" begin="-1.85s" repeatCount="indefinite" path="${travel}"
                calcMode="paced"/>
          </circle>
        </mask>
      </defs>
      <g class="cable-flow" mask="url(#cable-light-sweep)" fill="none" stroke-linecap="round">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.035;.96;1"
            dur="6.3s" begin="-1.85s" repeatCount="indefinite"/>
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
