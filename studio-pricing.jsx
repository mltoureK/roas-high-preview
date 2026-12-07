import React, {useLayoutEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';

// The same HTML supplies the no-JavaScript offer and the interactive plan picker.
function readOffer(source) {
  const plans = Array.from(source.querySelectorAll('.access-plan'), article => {
    const button = article.querySelector('[data-plan]');
    const rate = article.querySelector('.rate');
    return {
      name: button.dataset.plan,
      price: rate.querySelector('strong').textContent.trim(),
      invoice: rate.nextElementSibling.textContent.trim(),
      features: Array.from(article.querySelectorAll('.plan-features li'), li => li.textContent.trim()),
      benefits: {
        workspaces: Array.from(article.querySelectorAll('[data-benefit="workspaces"]'), el => Number(el.textContent)),
        connections: article.querySelector('[data-benefit="connections"]')?.textContent,
        seats: article.querySelector('[data-benefit="seats"]')?.textContent
      },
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

function BenefitStrip({plan}) {
  const {workspaces, connections, seats} = plan.benefits;
  const total = workspaces.reduce((sum, count) => sum + count, 0);
  return <dl className="glass-facts" aria-label={plan.name + ' workspace benefits'}>
    <div><dt>{total === 1 ? 'Workspace' : 'Workspaces'}</dt><dd>{total}</dd></div>
    <div><dt>5G connections</dt><dd>{connections}</dd></div>
    <div><dt>{plan.name === 'Solo' ? 'Starter seat' : 'Team seats'}</dt>
      <dd className={seats === 'Unlimited' ? 'fact-word' : undefined}>{seats}</dd>
    </div>
  </dl>;
}

// Lead with the reason to pick this tier. Keep each published inclusion and qualifier together.
const firstBenefits = {
  Solo: ['Accounts', 'Connection', 'Launch'],
  'Growth Partner': ['Continuity', 'Accounts', 'Connection'],
  Enterprise: ['Accounts', 'Team access', 'Continuity']
};

function FeatureList({plan}) {
  const rows = plan.features.map(text => ({text, label: labelFeature(text)}));
  const order = firstBenefits[plan.name] ?? [];
  const rank = row => order.includes(row.label) ? order.indexOf(row.label) : order.length;
  rows.sort((a, b) => rank(a) - rank(b));
  return <dl className="studio-specs">
    {rows.map(({text, label}) => <div className="studio-spec" key={text}>
      <dt>{label}</dt><dd>{text}</dd>
    </div>)}
  </dl>;
}

function initialSelection(plans) {
  const aliases = {
    '#solo': 'Solo', '#growth-partner': 'Growth Partner',
    '#scale-partner': 'Growth Partner', '#enterprise': 'Enterprise'
  };
  return plans.findIndex(plan => plan.name === aliases[window.location.hash]);
}

// Each plan occupies one rail width. Moving the rail preserves the page position.
function scrollSlide(rail, index, behavior) {
  const left = rail.clientWidth * index;
  if (typeof rail.scrollTo === 'function') rail.scrollTo({left, behavior});
  else rail.scrollLeft = left;
}

function StudioPricing({offer, section, source}) {
  const plans = offer.plans;
  const [selected, setSelected] = useState(() => Math.max(0, initialSelection(plans)));
  const [destination, setDestination] = useState(null);
  const navigationIndex = destination ?? selected;
  const resizeIndex = useRef(navigationIndex);
  const railRef = useRef(null);
  const tabsRef = useRef(null);
  const plan = plans[selected];

  // Tabs, details and desktop artwork follow the displayed position, including mid-swipe.
  function syncFromRail(scrollEvent) {
    const rail = railRef.current;
    if (!rail?.clientWidth) return;
    const last = plans.length - 1;
    const position = Math.max(0, Math.min(last, rail.scrollLeft / rail.clientWidth));
    if (window.matchMedia('(min-width: 760px)').matches) {
      section.style.setProperty('--desktop-desk-pan', (last ? position / last * 100 : 0) + '%');
    }
    const nearest = Math.round(position);
    if (scrollEvent && nearest !== selected) {
      // Paint the new tab and details in the same frame the next panel becomes dominant.
      flushSync(() => setSelected(nearest));
    } else {
      setSelected(nearest);
    }
    setDestination(current =>
      current !== null && Math.abs(current * rail.clientWidth - rail.scrollLeft) <= 1 ? null : current
    );
  }

  // Keep the requested destination only for chained navigation and resizing while moving.
  function choose(index) {
    setDestination(index);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollSlide(railRef.current, index, reduced ? 'instant' : 'smooth');
    syncFromRail();
  }

  useLayoutEffect(() => {
    resizeIndex.current = navigationIndex;
  }, [navigationIndex]);

  useLayoutEffect(() => {
    source.hidden = true;
    section.classList.add('studio-ready');
    const rail = railRef.current;
    scrollSlide(rail, resizeIndex.current, 'instant');
    syncFromRail();
    if (initialSelection(plans) >= 0) section.scrollIntoView({behavior: 'instant'});

    let width = rail.clientWidth;
    function resizeRail() {
      if (width === rail.clientWidth) return;
      width = rail.clientWidth;
      scrollSlide(rail, resizeIndex.current, 'instant');
      syncFromRail();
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
          disabled={navigationIndex === 0} onClick={() => choose(navigationIndex - 1)}>←</button>
        <div className="glass-tabs" ref={tabsRef} role="tablist" aria-label="Workspace plans">
          {plans.map((item, i) => <button type="button" role="tab" className="glass-tab" key={item.name}
            id={`glass-tab-${i}`} aria-selected={i === selected} aria-controls={`glass-panel-${i}`}
            tabIndex={i === selected ? 0 : -1} onClick={() => choose(i)}
            onKeyDown={event => moveTab(event, i)}>{item.name}</button>)}
        </div>
        <button type="button" className="glass-next" aria-label="Next plan" aria-controls="glass-plan-rail"
          disabled={navigationIndex === plans.length - 1} onClick={() => choose(navigationIndex + 1)}>→</button>
      </nav>
      <div className="glass-rail" id="glass-plan-rail" ref={railRef} onScroll={syncFromRail}
        onPointerDown={() => setDestination(null)} onWheel={() => setDestination(null)}>
        <div className="glass-track" style={{'--plan-count': plans.length}}>
          <div className="glass-landscape" aria-hidden="true">
            <picture className="glass-laptop">
              <source media="(min-width: 760px)" srcSet="assets/studio-laptop-1100.webp" />
              <img src="assets/studio-laptop-600.webp" alt="" loading="lazy" decoding="async" />
            </picture>
            <picture className="glass-room">
              <source media="(min-width: 760px)" srcSet="assets/workspace-panorama-2172.webp" />
              <img src="assets/workspace-panorama-1600.webp" alt="" loading="lazy" decoding="async" />
            </picture>
          </div>
          {plans.map((item, i) => (
            <section key={item.name} className="glass-slide" role="tabpanel"
              id={`glass-panel-${i}`} aria-labelledby={`glass-tab-${i}`} aria-hidden={i !== selected} inert={i !== selected}>
              <div className="glass-pane">
                <h3 className="glass-name">{item.name}</h3>
                <BenefitStrip plan={item} />
                <p className="glass-rate"><strong>{item.price}</strong><span>USD / month</span></p>
                <button className="glass-cta" type="button" onClick={() => item.button.click()}>Get My Workspace</button>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
    <div className="glass-details">
      <section className="glass-included" aria-labelledby="glass-included-title">
        <h3 className="glass-included-heading" id="glass-included-title">Included with {plan.name}</h3>
        <FeatureList plan={plan} />
      </section>
      <details className="studio-disclosure studio-billing">
        <summary>{offer.billingHeading}</summary>
        <p>{plan.invoice}</p>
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
  if (offer.plans.length && offer.plans.every(plan => plan.benefits.workspaces.length && plan.benefits.connections && plan.benefits.seats)) createRoot(mount).render(<StudioPricing offer={offer} section={section} source={source} />);
}
