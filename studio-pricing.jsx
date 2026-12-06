import React, {useLayoutEffect, useState} from 'react';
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

function StudioPricing({offer, section, source}) {
  const [selected, setSelected] = useState(0);
  const plan = offer.plans[selected];

  useLayoutEffect(() => {
    source.hidden = true;
    section.classList.add('studio-ready');
    return () => {
      source.hidden = false;
      section.classList.remove('studio-ready');
    };
  }, [section, source]);

  function moveTab(event, index) {
    const last = offer.plans.length - 1;
    const moves = {
      ArrowRight: (index + 1) % offer.plans.length,
      ArrowLeft: (index + last) % offer.plans.length,
      Home: 0,
      End: last
    };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const next = moves[event.key];
    setSelected(next);
    event.currentTarget.parentElement.children[next].focus();
  }

  return <div className="studio-layout">
    <picture className="studio-scene" aria-hidden="true">
      <source media="(min-width: 700px)" srcSet="assets/studio-laptop-1100.webp" />
      <img src="assets/studio-laptop-600.webp" alt="" loading="lazy" decoding="async" />
    </picture>
    <div className="studio-config">
      <div className="studio-tabs" role="tablist" aria-label="Workspace plan">
        {offer.plans.map((item, i) =>
          <button key={item.name} id={`studio-plan-${i}`} type="button" role="tab"
            aria-selected={i === selected} aria-controls="studio-plan-offer" tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)} onKeyDown={event => moveTab(event, i)}>
            {item.name}
          </button>)}
      </div>
      <div id="studio-plan-offer" role="tabpanel" aria-labelledby={`studio-plan-${selected}`}>
        <div className="studio-offer" key={plan.name}>
          <h4 className="studio-name">{plan.name}</h4>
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
  </div>;
}

const mount = document.getElementById('studio-pricing');
const section = mount?.closest('#plans');
const source = section?.querySelector('.managed-plans');
if (mount && source) {
  const offer = readOffer(source);
  if (offer.plans.length) createRoot(mount).render(<StudioPricing offer={offer} section={section} source={source} />);
}
