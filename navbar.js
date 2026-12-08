const pearlHeader = document.querySelector(".site-header");
const disclosure = pearlHeader.querySelector(".nav-disclosure");
const phoneLayout = window.matchMedia("(max-width: 700px)");
const entryLayout = document.querySelector("#demo .entry-layout");
new ResizeObserver(() => {
  const height = entryLayout.getBoundingClientRect().height;
  if (height) pearlHeader.style.setProperty("--opening-photo-height", height + "px");
}).observe(entryLayout);
const hideDistance = 24;
const revealDistance = 12;
let turnY = 0;

function scrollPosition() {
  // Ignore the overshoot at either end of a swipe in mobile Safari.
  const page = document.scrollingElement;
  return Math.max(0, Math.min(window.scrollY, page.scrollHeight - page.clientHeight));
}

function revealHeader() {
  turnY = scrollPosition();
  pearlHeader.removeAttribute("data-collapsed");
  if (turnY <= 8 || !phoneLayout.matches) pearlHeader.removeAttribute("data-returned");
  pearlHeader.toggleAttribute("data-scrolled", turnY > 8);
}

function updateHeaderOnScroll() {
  const y = scrollPosition();
  pearlHeader.toggleAttribute("data-scrolled", y > 8);
  if (!phoneLayout.matches) return;
  const hidden = pearlHeader.hasAttribute("data-collapsed");
  if (y <= 8) pearlHeader.removeAttribute("data-returned");

  if (y <= pearlHeader.offsetHeight || disclosure.open || pearlHeader.querySelector(":focus-visible")) {
    turnY = y;
    if (hidden && y > 8) pearlHeader.setAttribute("data-returned", "");
    pearlHeader.removeAttribute("data-collapsed");
    return;
  }

  turnY = hidden ? Math.max(turnY, y) : Math.min(turnY, y);
  const change = hidden ? turnY - y : y - turnY;
  if (change >= (hidden ? revealDistance : hideDistance)) {
    pearlHeader.toggleAttribute("data-collapsed", !hidden);
    if (hidden) pearlHeader.setAttribute("data-returned", "");
    turnY = y;
  }
}

revealHeader();
window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
window.addEventListener("pageshow", revealHeader);
phoneLayout.addEventListener("change", revealHeader);
pearlHeader.addEventListener("focusin", revealHeader);
document.addEventListener("click", event => {
  if (!disclosure.contains(event.target) || event.target.closest("a")) disclosure.open = false;
});
document.addEventListener("focusin", event => {
  if (!disclosure.contains(event.target)) disclosure.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && disclosure.open) {
    disclosure.open = false;
    disclosure.querySelector("summary").focus();
  }
});
