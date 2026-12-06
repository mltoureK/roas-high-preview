import React, {useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';

// The same HTML supplies the no-JavaScript offer and the interactive plan picker.
function readOffer(source) {
  const plans = Array.from(source.querySelectorAll('.access-plan'), article => {
    const button = article.querySelector('[data-plan]');
    const rate = article.querySelector('.rate');
    return {
      name: button.dataset.plan,
      badge: article.matches('.featured-plan') ? article.querySelector('.plan-badge')?.textContent.trim() : null,
      price: rate.querySelector('strong').textContent.trim(),
      invoice: rate.nextElementSibling.textContent.trim(),
      features: Array.from(article.querySelectorAll('.plan-features li'), li => li.textContent.trim()),
      button
    };
  });
  const addon = source.querySelector('.plan-add-ons a');
  return {
    plans,
    terms: source.querySelector('.access-terms').textContent.trim(),
    quote: source.querySelector(':scope > small').textContent.trim(),
    billingHeading: source.querySelector('.access-details summary').textContent.trim(),
    billingText: source.querySelector('.access-details p').textContent.trim(),
    addonHeading: source.querySelector('.plan-add-ons h4').textContent.trim(),
    addonText: addon.textContent.trim(),
    addonHref: addon.getAttribute('href')
  };
}

// The published text stays intact; these short row labels help people scan it.
const featureLabels = [
  [/top-up fees/i, 'Ad spend'],
  [/verified US Meta Business Manager|isolated US Meta Business Managers/i, 'Accounts'],
  [/dedicated US 5G modem/i, 'Connection'],
  [/own Meta Pixel|own Pixel|Native pixel/i, 'Tracking'],
  [/Pre-warmed US profile/i, 'Launch'],
  [/standby Business Managers?/i, 'Continuity'],
  [/free replacements|priority replacements|same-day replacements/i, 'Replacements'],
  [/team seats/i, 'Team access']
];

function labelFeature(feature) {
  return featureLabels.find(([pattern]) => pattern.test(feature))?.[1] || 'Included';
}

const scenes = {
  Solo: {
    key: 'solo', summary: 'One prepared Meta workspace.',
    mobile: 'studio-laptop-600', desktop: 'studio-laptop-1100'
  },
  'Growth Partner': {
    key: 'growth', summary: 'Two isolated Meta workspaces.',
    mobile: 'glass-growth-640', desktop: 'glass-growth-1200'
  },
  Enterprise: {
    key: 'enterprise', summary: 'Workspaces for Meta, TikTok and Google.',
    mobile: 'glass-enterprise-640', desktop: 'glass-enterprise-1200'
  }
};

function initialSelection(plans) {
  const aliases = {
    '#solo': 'Solo', '#growth-partner': 'Growth Partner',
    '#scale-partner': 'Growth Partner', '#enterprise': 'Enterprise'
  };
  return plans.findIndex(plan => plan.name === aliases[window.location.hash]);
}

// Measure slide starts inside the rail. Scrolling this element keeps the page at its current height.
function slideStart(rail, index) {
  const origin = rail.getBoundingClientRect().left + rail.clientLeft;
  return rail.scrollLeft + rail.children[index].getBoundingClientRect().left - origin;
}

function scrollSlide(rail, index, behavior) {
  const left = slideStart(rail, index);
  if (typeof rail.scrollTo === 'function') rail.scrollTo({left, behavior});
  else rail.scrollLeft = left;
}

function StudioPricing({offer, section, source}) {
  const plans = offer.plans;
  const [selected, setSelected] = useState(() => Math.max(0, initialSelection(plans)));
  const indexRef = useRef(selected);
  const scrollTarget = useRef(null);
  const railRef = useRef(null);
  const tabsRef = useRef(null);
  const plan = plans[selected];

  function select(index) {
    indexRef.current = index;
    setSelected(index);
  }

  function choose(index) {
    select(index);
    scrollTarget.current = index;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollSlide(railRef.current, index, reduced ? 'instant' : 'smooth');
  }

  function syncFromRail() {
    const rail = railRef.current;
    if (!rail?.clientWidth) return;
    if (scrollTarget.current !== null) {
      const remaining = Math.abs(slideStart(rail, scrollTarget.current) - rail.scrollLeft);
      if (remaining > 1) return;
      scrollTarget.current = null;
    }
    let nearest = 0;
    let distance = Infinity;
    for (let i = 0; i < rail.children.length; i++) {
      const delta = Math.abs(slideStart(rail, i) - rail.scrollLeft);
      if (delta < distance) {
        nearest = i;
        distance = delta;
      }
    }
    select(nearest);
  }

  function useNativeScroll() {
    scrollTarget.current = null;
  }

  useLayoutEffect(() => {
    source.hidden = true;
    section.classList.add('studio-ready');
    const rail = railRef.current;
    scrollSlide(rail, indexRef.current, 'instant');
    if (initialSelection(plans) >= 0) section.scrollIntoView({behavior: 'instant'});

    let width = rail.clientWidth;
    function resizeRail() {
      if (width === rail.clientWidth) return;
      width = rail.clientWidth;
      scrollTarget.current = indexRef.current;
      scrollSlide(rail, indexRef.current, 'instant');
    }
    const observer = window.ResizeObserver ? new ResizeObserver(resizeRail) : null;
    observer?.observe(rail);
    if (!observer) window.addEventListener('resize', resizeRail);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resizeRail);
      source.hidden = false;
      section.classList.remove('studio-ready');
    };
  }, [plans, section, source]);

  function moveTab(event, index) {
    const last = plans.length - 1;
    const moves = {
      ArrowRight: (index + 1) % plans.length,
      ArrowLeft: (index + last) % plans.length,
      Home: 0, End: last
    };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const next = moves[event.key];
    choose(next);
    tabsRef.current.children[next].focus({preventScroll: true});
  }

  return <>
    <div className="glass-stage">
      <nav className="glass-nav" aria-label="Choose a workspace">
        <button type="button" className="glass-prev" aria-label="Previous plan" aria-controls="glass-plan-rail"
          disabled={selected === 0} onClick={() => choose(selected - 1)}>←</button>
        <div className="glass-tabs" ref={tabsRef} role="tablist" aria-label="Workspace plans">
          {plans.map((item, i) => <button type="button" role="tab" className="glass-tab" key={item.name}
            id={`glass-tab-${i}`} aria-selected={i === selected} aria-controls={`glass-panel-${i}`}
            tabIndex={i === selected ? 0 : -1} onClick={() => choose(i)}
            onKeyDown={event => moveTab(event, i)}>{item.name}</button>)}
        </div>
        <button type="button" className="glass-next" aria-label="Next plan" aria-controls="glass-plan-rail"
          disabled={selected === plans.length - 1} onClick={() => choose(selected + 1)}>→</button>
      </nav>
      <div className="glass-rail" id="glass-plan-rail" ref={railRef} onScroll={syncFromRail}
        onPointerDown={useNativeScroll} onWheel={useNativeScroll}>
        {plans.map((item, i) => {
          const scene = scenes[item.name];
          return <section key={item.name} className={`glass-slide glass-${scene.key}`} role="tabpanel"
            id={`glass-panel-${i}`} aria-labelledby={`glass-tab-${i}`} aria-hidden={i !== selected} inert={i !== selected}>
            <picture className="glass-backdrop">
              <source media="(min-width: 700px)" srcSet={`assets/${scene.desktop}.webp`} />
              <img src={`assets/${scene.mobile}.webp`} alt="" loading="lazy" decoding="async" />
            </picture>
            <div className="glass-pane">
              <h3 className="glass-name">{item.name}</h3>
              <p className="glass-summary">{scene.summary}{item.badge && <> <span className="glass-badge">{item.badge}</span></>}</p>
              <p className="glass-rate"><strong>{item.price}</strong><span>USD / month</span></p>
              <p className="glass-invoice">{item.invoice}</p>
              <p className="glass-fine">Before tax. Ad spend is separate.</p>
              <button className="glass-cta" type="button" onClick={() => item.button.click()}>Get My Workspace</button>
            </div>
          </section>;
        })}
      </div>
    </div>
    <div className="glass-details">
      <details className="studio-disclosure">
        <summary>Included with {plan.name}</summary>
        <dl className="studio-specs">
          {plan.features.map(feature => <div key={feature} className="studio-spec">
            <dt>{labelFeature(feature)}</dt><dd>{feature}</dd>
          </div>)}
        </dl>
      </details>
      <details className="studio-disclosure studio-billing">
        <summary>{offer.billingHeading}</summary>
        <p>{offer.terms} {offer.billingText}</p>
        <p>{offer.quote}</p>
        <h5>{offer.addonHeading}</h5>
        <a href={offer.addonHref}>{offer.addonText}</a>
      </details>
    </div>
  </>;
}

const mount = document.getElementById('studio-pricing');
const section = mount?.closest('#plans');
const source = section?.querySelector('.managed-plans');
if (mount && source) {
  const offer = readOffer(source);
  if (offer.plans.length && offer.plans.every(plan => scenes[plan.name])) createRoot(mount).render(<StudioPricing offer={offer} section={section} source={source} />);
}
