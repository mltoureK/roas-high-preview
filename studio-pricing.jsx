import React, {useLayoutEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';

const benefitIcons = {
  budget: 'M3 7h16a2 2 0 0 1 2 2v9H5a2 2 0 0 1-2-2V7Zm0 0V6a2 2 0 0 1 2-2h11v3m5 4h-5v4h5',
  accounts: 'M3 21h18M5 21V4h10v17m0-12h4v12M8 8h1m2 0h1M8 12h1m2 0h1m-4 9v-5h4v5',
  connection: 'M2.5 8a15.5 15.5 0 0 1 19 0M5.5 12a10.5 10.5 0 0 1 13 0m-10 4a5.7 5.7 0 0 1 7 0M12 20h.01',
  tracking: 'M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4M8 14l3-4 3 2 3-5',
  swaps: 'M4 9a8 8 0 0 1 14-3l2 3m0-5v5h-5M20 15a8 8 0 0 1-14 3l-2-3m0 5v-5h5',
  bonus: 'M3 6.5c3.1-1.3 6.3-1 9 1.1 2.7-2.1 5.9-2.4 9-1.1v12c-3.2-1.1-6-1-9 1.2-3-2.2-5.8-2.3-9-1.2Zm9 1.1v12.1'
};

function readFeature(row) {
  const topic = row.dataset.topic;
  const value = row.querySelector('[data-spec]')?.textContent.trim();
  const tags = {
    budget: value && value + ' FEE',
    accounts: value && value + (value === '1' ? ' BM' : ' BMs'),
    connection: value && value + (value === '1' ? ' LINE' : ' LINES'),
    tracking: 'NATIVE',
    swaps: value?.toUpperCase(),
    bonus: 'BONUS'
  };
  return {
    topic, tag: tags[topic],
    title: row.querySelector('summary')?.textContent.trim(),
    description: row.querySelector('p')?.textContent.trim()
  };
}

// The same HTML supplies the no-JavaScript offer and the interactive plan picker.
function readOffer(source) {
  const plans = Array.from(source.querySelectorAll('.access-plan'), article => {
    const button = article.querySelector('[data-plan]');
    const rate = article.querySelector('.rate');
    return {
      name: button.dataset.plan,
      price: rate.querySelector('strong').textContent.trim(),
      invoice: rate.nextElementSibling.textContent.trim(),
      topUpFee: article.querySelector('[data-topic="budget"] [data-spec]')?.textContent.trim(),
      features: Array.from(article.querySelectorAll('.plan-features li'), readFeature),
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

function IncludedBenefits({plan}) {
  const [openTopic, setOpenTopic] = useState(null);
  return <section className="glass-included" aria-labelledby="glass-included-title">
    <h3 className="glass-included-heading" id="glass-included-title">Included with {plan.name}</h3>
    <div className="glass-accordion">
      {plan.features.map(({topic, title, tag, description}) => {
        const isOpen = openTopic === topic;
        const id = 'glass-benefit-' + topic;
        return <div key={topic} className="glass-benefit" data-open={isOpen}>
          <h4 className="glass-benefit-heading">
            <button className="glass-benefit-trigger" id={id + '-trigger'} type="button"
              aria-expanded={isOpen} aria-controls={id + '-panel'}
              onClick={() => setOpenTopic(isOpen ? null : topic)}>
              <svg className="glass-benefit-icon" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={benefitIcons[topic]} />
              </svg>
              <span className="glass-benefit-title">{title}</span>
              <span className="glass-benefit-tag">{tag}</span>
              <span className="glass-benefit-toggle" aria-hidden="true">+</span>
            </button>
          </h4>
          <div className="glass-benefit-panel" id={id + '-panel'} role="region"
            aria-labelledby={id + '-trigger'} aria-hidden={!isOpen} inert={!isOpen}>
            <div className="glass-benefit-inner"><p>{description}</p></div>
          </div>
        </div>;
      })}
    </div>
  </section>;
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
    section.style.setProperty('--desk-pan', (last ? position / last * 100 : 0) + '%');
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
          {plans.map((item, i) => (
            <section key={item.name} className="glass-slide" role="tabpanel"
              id={`glass-panel-${i}`} aria-labelledby={`glass-tab-${i}`} aria-hidden={i !== selected} inert={i !== selected}>
              <div className="glass-pane">
                <h3 className="glass-name">{item.name}</h3>
                <BenefitStrip plan={item} />
                <p className="glass-rate"><strong>{item.price}</strong><span>USD / month</span>
                  {item.topUpFee && <small className="glass-top-up-fee">{item.topUpFee} top-up fees</small>}
                </p>
                <button className="glass-cta" type="button" onClick={() => item.button.click()}>Get My Workspace</button>
              </div>
            </section>
          ))}
        </div>
      </div>
      <IncludedBenefits key={plan.name} plan={plan} />
    </div>
    <div className="glass-details">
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
  const complete = offer.plans.every(({benefits, features}) =>
    benefits.workspaces.length && benefits.connections && benefits.seats &&
    features.length === Object.keys(benefitIcons).length &&
    features.every(feature => feature.title && feature.description && feature.tag)
  );
  if (offer.plans.length && complete) {
    createRoot(mount).render(<StudioPricing offer={offer} section={section} source={source} />);
  }
}
