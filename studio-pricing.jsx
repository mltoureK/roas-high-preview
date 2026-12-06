import React, {useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';

// The same HTML supplies the no-JavaScript offer and the interactive plan chapters.
function readOffer(source) {
  const plans = Array.from(source.querySelectorAll('.access-plan'), article => {
    const button = article.querySelector('[data-plan]');
    const rate = article.querySelector('.rate');
    return {
      name: button.dataset.plan,
      chapterId: article.id,
      badge: article.matches('.featured-plan') ? article.querySelector('.plan-badge')?.textContent.trim() : null,
      priceId: rate.id,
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

const chapterDetails = {
  solo: {
    theme: 'solo',
    subtitle: 'One prepared Meta workspace.',
    image: ['studio-laptop-600', 'studio-laptop-1100'],
    size: [600, 450],
    stats: [['1', 'Business Manager'], ['1', 'Ad account'], ['1', 'Dedicated 5G modem'], ['1', 'Starter seat']]
  },
  'growth-partner': {
    theme: 'growth',
    subtitle: 'Two isolated Meta workspaces.',
    image: ['tier-growth-640', 'tier-growth-1120'],
    size: [640, 427],
    stats: [['2', 'Isolated Business Managers'], ['2', 'Ad accounts total'], ['2', 'Dedicated 5G modems'], ['2', 'Team seats']]
  },
  enterprise: {
    theme: 'enterprise',
    subtitle: 'Workspaces for Meta, TikTok and Google.',
    image: ['tier-enterprise-640', 'tier-enterprise-1120'],
    size: [640, 427],
    stats: [['3', 'Meta Business Managers'], ['4', 'Dedicated 5G modems'], ['2', 'Standby Business Managers'], ['Unlimited', 'Team seats']]
  }
};

function PlanChapter({plan, offer}) {
  const {theme, subtitle, image, size, stats} = chapterDetails[plan.chapterId];
  return <section id={plan.chapterId} className={`tier-chapter tier-${theme}`} data-plan-chapter={plan.chapterId}
    aria-labelledby={`${plan.chapterId}-title`} tabIndex={-1}>
    <div className="tier-inner">
      <div className="tier-intro">
        <div className="tier-heading">
          <h3 className="tier-title" id={`${plan.chapterId}-title`}>{plan.name}</h3>
          {plan.badge && <span className="tier-badge">{plan.badge}</span>}
          <p className="tier-subtitle">{subtitle}</p>
        </div>
        <picture className="tier-art">
          <source media="(min-width: 700px)" srcSet={`assets/${image[1]}.webp`} />
          <img src={`assets/${image[0]}.webp`} width={size[0]} height={size[1]} alt="" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="tier-body">
        <dl className="tier-stats" aria-label={`${plan.name} infrastructure`}>
          {stats.map(([value, label]) => <div className="tier-stat" key={label}>
            <dt className="tier-label">{label}</dt>
            <dd className="tier-value">{value}</dd>
          </div>)}
        </dl>
        <div className="tier-purchase">
          <div className="tier-offer" id={plan.priceId} tabIndex={-1} role="group" aria-label={`${plan.name} price`}>
            <p className="studio-rate"><strong>{plan.price}</strong><span>USD / month</span></p>
            <p className="studio-invoice">{plan.invoice}</p>
            <p className="studio-fine">Before tax. Ad spend is separate.</p>
          </div>
          <button className="studio-cta" type="button" onClick={() => plan.button.click()}>Get My Workspace</button>
          <details className="studio-disclosure">
            <summary>Included with {plan.name}</summary>
            <dl className="studio-specs">
              {plan.features.map(feature =>
                <div key={feature} className="studio-spec">
                  <dt>{labelFeature(feature)}</dt>
                  <dd>{feature}</dd>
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
      </div>
    </div>
  </section>;
}

function StudioPricing({offer, section, source}) {
  const [active, setActive] = useState(0);
  const nav = useRef(null);
  useLayoutEffect(() => {
    // Hand the fragment targets from the server-rendered offers to the enhanced chapters.
    const fallbackAnchors = Array.from(source.querySelectorAll('.access-plan[id], .access-plan .rate[id]'), el => [el, el.id]);
    for (const [el] of fallbackAnchors) el.removeAttribute('id');
    source.hidden = true;
    section.classList.add('studio-ready');

    const chapters = Array.from(section.querySelectorAll('[data-plan-chapter]'));
    const shortcut = document.querySelector('.pricing-shortcut');
    const hashTarget = document.getElementById(window.location.hash.slice(1));
    if (hashTarget && section.contains(hashTarget)) hashTarget.scrollIntoView({behavior: 'instant'});

    let frame;
    function syncChapter() {
      frame = undefined;
      const readingLine = Math.max(0, Math.min(nav.current.getBoundingClientRect().bottom, window.innerHeight / 2)) + Math.min(48, window.innerHeight * 0.08);
      let selected = 0;
      const chapterBounds = chapters.map(chapter => chapter.getBoundingClientRect());
      chapterBounds.forEach((rect, index) => {
        if (rect.top <= readingLine) selected = index;
      });
      const {top, height} = chapterBounds[selected];
      const fraction = height > 0 ? Math.max(0, Math.min(1, (readingLine - top) / height)) : 0;
      nav.current.style.setProperty('--chapter-progress', String(fraction));
      setActive(selected);
      const bounds = section.getBoundingClientRect();
      const inside = bounds.top <= readingLine && bounds.bottom > readingLine;
      const priceHash = inside ? '#' + offer.plans[selected].priceId : '#plans';
      if (shortcut && shortcut.hash !== priceHash) shortcut.hash = priceHash;
    }
    function queueSync() {
      if (frame === undefined) frame = requestAnimationFrame(syncChapter);
    }
    syncChapter();
    window.addEventListener('scroll', queueSync, {passive: true});
    window.addEventListener('resize', queueSync);
    const observer = window.ResizeObserver ? new ResizeObserver(queueSync) : null;
    observer?.observe(section);
    return () => {
      window.removeEventListener('scroll', queueSync);
      window.removeEventListener('resize', queueSync);
      observer?.disconnect();
      cancelAnimationFrame(frame);
      if (shortcut) shortcut.hash = 'plans';
      for (const [el, id] of fallbackAnchors) el.id = id;
      source.hidden = false;
      section.classList.remove('studio-ready');
    };
  }, [offer, section, source]);

  const plan = offer.plans[active];
  return <>
    <nav className="tier-nav" aria-label="Workspace plans" ref={nav}>
      <div className="tier-nav-inner">
        {offer.plans.map((item, index) => <a key={item.chapterId} href={`#${item.chapterId}`}
          aria-current={index === active ? 'location' : undefined}>{item.name}</a>)}
        <a className="tier-price-link" href={`#${plan.priceId}`} aria-label={`Jump to ${plan.name} price`}>Price <span aria-hidden="true">↓</span></a>
      </div>
    </nav>
    {offer.plans.map(item => <PlanChapter key={item.chapterId} plan={item} offer={offer} />)}
  </>;
}

const mount = document.getElementById('studio-pricing');
const section = mount?.closest('#workspace-plans');
const source = section?.querySelector('.managed-plans');
if (mount && source) {
  const offer = readOffer(source);
  if (offer.plans.length && offer.plans.every(plan => chapterDetails[plan.chapterId])) {
    createRoot(mount).render(<StudioPricing offer={offer} section={section} source={source} />);
  }
}
