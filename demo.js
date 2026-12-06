/* Interactive workspace preview. All actions stay on this page. */
const guided = document.getElementById('guided');
const panels = [...guided.querySelectorAll('[data-screen]')];

const stepHints = {
  'campaign-list': 'Tap the green Create button to start a practice draft.',
  'campaign-objective': 'Tap Sales, then Continue to name your campaign.',
  'campaign-draft': 'Keep the sample campaign name or use your own, then save your demo campaign.',
  inbox: 'Open the invitation email. It contains your link to the shared workspace.',
  join: 'Tap Join to connect your Multilogin account to the invited workspace.',
  signup: 'Use the sample password to start your demo sign-up.',
  verify: 'Preview email verification. In the real setup, this confirms you control the invited email address.',
  downloadapp: 'Choose your computer’s operating system. The desktop app runs your prepared browser profile.',
  appinstalled: 'Continue with the sample login. Signing in makes your shared workspaces available in the desktop app.',
  signin: 'Try the sample login, then Continue. Your existing account can access the workspace you joined.',
  select: 'Tap the N account menu in the top right to find your invited workspace.',
  setup: 'Next, preview the desktop download or open your installed profile.',
  installed: 'Next, preview the prepared profile.',
  help: 'Next, return to setup when you are ready.',
  'browser-tab': 'Tap Browser to see your desktop profiles.',
  folder: 'Open Studio North to find your prepared profile.',
  workspace: 'Press Play to launch your prepared browser profile and open Campaigns.'
};
for (const panel of panels) {
  if (['workspace', 'payment-tab', 'payment-card', 'complete'].includes(panel.dataset.screen)) continue;
  const hint = document.createElement('p');
  hint.className = 'demo-next-hint';
  hint.textContent = stepHints[panel.dataset.screen] || 'Choose an action below to continue.';
  panel.prepend(hint);
}

const progress = document.getElementById('tour-position');
let returning = true;
let current = 'workspace';
let billingReturn = 'workspace';
const accountPicker = document.getElementById('ad-account-picker');
const accountOptions = [...accountPicker.querySelectorAll('[data-account]')];
const accountActions = accountPicker.querySelector('.account-actions');
const addAccountButton = document.getElementById('manage-ad-accounts');
const selectedAdAccount = document.getElementById('selected-ad-account');

function showAccountActions(open) {
  accountActions.hidden = !open;
  addAccountButton.setAttribute('aria-expanded', String(open));
}

addAccountButton.onclick = () => showAccountActions(accountActions.hidden);

function selectAdAccount(option, announce = true) {
  selectedAdAccount.textContent = option.dataset.account;
  for (const button of accountOptions) {
    button.setAttribute('aria-pressed', String(button === option));
  }
  accountPicker.open = false;
  showAccountActions(false);
  document.getElementById('account-feedback').textContent = announce ? selectedAdAccount.textContent + ' selected.' : '';
  if (announce) accountPicker.querySelector('summary').focus();
}

function resetAdAccountPreview() {
  selectAdAccount(accountOptions.find(option => option.dataset.account === 'Studio North · Primary'), false);
}

for (const option of accountOptions) {
  option.onclick = () => selectAdAccount(option);
}

accountPicker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && accountPicker.open) {
    if (accountActions.hidden) {
      accountPicker.open = false;
      accountPicker.querySelector('summary').focus();
    } else {
      showAccountActions(false);
      addAccountButton.focus();
    }
  }
});
accountPicker.addEventListener('toggle', () => {
  if (!accountPicker.open) showAccountActions(false);
});
document.addEventListener('click', event => {
  if (accountPicker.open && !accountPicker.contains(event.target)) accountPicker.open = false;
});

const salesChoice = document.getElementById('choose-sales');
const continueObjective = document.getElementById('objective-continue');
const campaignName = document.getElementById('campaign-name');


function selectSales(selected) {
  const panel = salesChoice.closest('[data-screen]');
  document.getElementById('objective-image').src = selected ? 'assets/campaign-sales.webp' : 'assets/campaign-objectives.webp';
  salesChoice.setAttribute('aria-pressed', String(selected));
  salesChoice.hidden = selected;
  continueObjective.hidden = !selected;
  continueObjective.dataset.pointer = 'left';
  panel.querySelector('.demo-next-hint').textContent = selected ? 'Sales selected. Tap Continue.' : stepHints['campaign-objective'];
}
function frameObjective() {
  const viewport = salesChoice.closest('.objective-pan');
  viewport.scrollLeft = continueObjective.hidden ? 0 : viewport.scrollWidth - viewport.clientWidth;
}
salesChoice.onclick = () => {
  selectSales(true);
  frameObjective();
  continueObjective.focus({preventScroll:true});
};

const cardPreview = guided.querySelector('[data-screen="payment-card"]');
const cardAction = cardPreview.querySelector('.card-save-hit');
const cardValues = cardPreview.querySelectorAll('.sample-card-fields dd');
const cardStatus = cardPreview.querySelector('.card-fill-status');

function setExampleCardFilled(filled) {
  for (const value of cardValues) value.hidden = !filled;
  cardAction.textContent = filled ? (billingReturn === 'complete' ? 'Back to saved draft' : 'Finish billing preview') : 'Fill example details';
  cardStatus.textContent = filled ? 'Example card details filled.' : '';
}
cardAction.onclick = () => {
  if (cardValues[0].hidden) setExampleCardFilled(true);
  else renderStep(billingReturn);
};

function renderStep(step) {
  if (step === 'payment-tab' && current !== 'payment-card') {
    billingReturn = current === 'complete' ? 'complete' : 'workspace';
  }
  if (step === 'campaign-list' && current === 'workspace') resetAdAccountPreview();
  if (step === 'payment-card' && current === 'payment-tab') setExampleCardFilled(false);
  if (step === 'workspace' && current === 'complete') returning = true;
  if (step === 'campaign-objective' && current === 'campaign-list') {
    selectSales(false);
    campaignName.value = campaignName.defaultValue;
  }
  if (step === 'complete') {
    document.getElementById('ending-account').textContent = 'Sample ad account · ' + selectedAdAccount.textContent;
    document.getElementById('ending-status-text').textContent = 'Demo campaign saved';
    document.getElementById('campaign-structure').hidden = false;
    document.getElementById('structure-campaign-name').textContent = campaignName.value.trim() || campaignName.defaultValue;
    document.getElementById('ending-description').textContent = 'You created a Sales draft in this demo. In Ads Manager, you’d set your audience, budget and ad before publishing.';
  }
  current = step;
  const inTour = step !== 'workspace' || !returning;
  guided.classList.toggle('tour-active', inTour);
  document.getElementById('guide-foot').hidden = !inTour;
  const active = panels.find(panel => panel.dataset.screen === step);
  for (const panel of panels) panel.hidden = panel !== active;
  const labels = { inbox: 'Invitation', join: 'Invitation', verify: 'Your account', downloadapp: 'One-time setup', appinstalled: 'One-time setup', signup: 'Your account', signin: 'Your account', select: 'Your workspace', setup: 'One-time setup', installed: 'One-time setup', help: 'Help', 'browser-tab': 'Find your profile', folder: 'Find your profile', workspace: 'Ready to launch', 'payment-card': 'Card preview', 'campaign-list': 'Campaign · 1 of 3', 'campaign-objective': 'Campaign · 2 of 3', 'campaign-draft': 'Campaign · 3 of 3', complete: 'Finish' };
  active.scrollTop = 0;
  progress.textContent = ['workspace', 'payment-tab', 'payment-card', 'complete'].includes(step) ? '' : labels[step];
  if (step === 'campaign-objective') frameObjective();
  if (step === 'select') showWorkspaceMenu(false);
  if (step === 'signup') resetSignup();
  if (step === 'signin') {
    document.getElementById('sample-login-email').textContent = 'Sample email';
    document.getElementById('sample-login-password').hidden = true;
    document.getElementById('sample-login-status').textContent = '';
    document.querySelector('.signin-continue').classList.remove('sample-ready');
    document.getElementById('try-sample-login').hidden = false;
  }
  const heading = active.querySelector('h2, h3');
  const focusTarget = step === 'complete' ? document.getElementById('finished-campaign') : heading;
  focusTarget.focus({preventScroll:true});
  guided.scrollIntoView({block:'start',behavior:'instant'});
}

function openPath(existing) {
  returning = existing;
  renderStep(existing ? 'workspace' : 'inbox');
}

document.getElementById('exit-tour').onclick = () => {
  openPath(true);
  guided.querySelector('.profile-play').focus({preventScroll:true});
};
document.getElementById('new-path').onclick = () => openPath(false);
for (const button of guided.querySelectorAll('[data-next]')) {
  button.onclick = () => renderStep(button.dataset.next);
}
function goBackOneStep() {
  if (current === 'complete') return renderStep('campaign-draft');
  if (current === 'campaign-draft') return renderStep('campaign-objective');
  if (current === 'campaign-objective') return renderStep('campaign-list');
  if (current === 'campaign-list') return renderStep('workspace');
  if (current === 'payment-card') return renderStep('payment-tab');
  if (current === 'payment-tab') return renderStep(billingReturn);
  if (current === 'workspace') return returning ? openPath(true) : renderStep('folder');
  if (current === 'folder') return renderStep('browser-tab');
  if (current === 'browser-tab') return renderStep('select');
  if (current === 'setup') return renderStep('select');
  if (current === 'help' || current === 'installed') return renderStep('setup');
  if (current === 'select') return renderStep('appinstalled');
  if (current === 'appinstalled') return renderStep('downloadapp');
  if (current === 'downloadapp') return renderStep('verify');
  if (current === 'verify') return renderStep('signup');
  if (current === 'signin') return renderStep('signup');
  if (current === 'signup') return renderStep('join');
  if (current === 'join') return renderStep('inbox');
  openPath(true);
}
for (const button of guided.querySelectorAll('[data-previous]')) {
  button.addEventListener('click', goBackOneStep);
}

let signupSampleFilled = false;
function resetSignup() {
  signupSampleFilled = false;
  document.getElementById('signup-password').innerHTML = 'Enter password <span aria-hidden="true">◉</span>';
  document.getElementById('signup-repeat').innerHTML = 'Enter password <span aria-hidden="true">◉</span>';
  document.getElementById('signup-terms').checked = false;
  document.getElementById('signup-create').disabled = true;
  document.getElementById('try-sample-signup').hidden = false;
  updateSignup();
}
function updateSignup() {
  const ready = signupSampleFilled && document.getElementById('signup-terms').checked;
  document.getElementById('signup-create').disabled = !ready;
  const next = !signupSampleFilled ? 'sample' : ready ? 'create' : 'terms';
  const messages = {sample: 'Fill the sample password to start.', terms: 'Check the demo terms to continue.', create: 'Tap Create to join the sample workspace.'};
  const panel = guided.querySelector('[data-screen=signup]');
  panel.querySelector('.demo-next-hint').textContent = messages[next];
  document.getElementById('signup-status').textContent = signupSampleFilled ? messages[next] : '';
  for (const [stage, selector] of Object.entries({sample: '.signup-sample', terms: '.signup-terms', create: '.signup-create'})) {
    panel.querySelector(selector).toggleAttribute('data-cue', next === stage);
  }
}
document.getElementById('try-sample-signup').onclick = () => {
  signupSampleFilled = true;
  document.getElementById('signup-password').textContent = '••••••••••••';
  document.getElementById('signup-repeat').textContent = '••••••••••••';
  document.getElementById('try-sample-signup').hidden = true;
  updateSignup();
};
document.getElementById('signup-terms').onchange = updateSignup;

function openDemoLink() {
  if (location.hash === '#campaigns') {
    returning = true;
    resetAdAccountPreview();
    renderStep('campaign-list');
  } else if (location.hash === '#payment') {
    returning = true;
    renderStep('payment-tab');
  } else if (location.hash === '#browser-profiles') {
    returning = false;
    renderStep('browser-tab');
  } else if (location.hash === '#join' || location.hash === '#ad-accounts') {
    openPath(location.hash === '#ad-accounts');
    if (returning || !matchMedia('(max-width:700px)').matches) document.getElementById('demo').scrollIntoView();
  }
}
openDemoLink();
window.addEventListener('hashchange', openDemoLink);

/* Plan selection & Demo request form */
const form = document.getElementById('setup-form');
const channel = document.getElementById('channel');
const contact = document.getElementById('contact');
const planInput = document.getElementById('plan');
const planChip = document.getElementById('selected-plan');
const planChipText = document.getElementById('selected-plan-text');
const resultBox = document.getElementById('result');

document.querySelectorAll('[data-plan]').forEach((btn) => {
  btn.addEventListener('click', () => {
    planInput.value = btn.dataset.plan;
    planChipText.textContent = `Plan: ${btn.dataset.plan}`;
    planChip.hidden = false;
    document.getElementById('request').scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
    contact.focus({ preventScroll: true });
  });
});

document.getElementById('clear-plan').onclick = () => {
  planInput.value = 'Help me choose';
  planChip.hidden = true;
};

channel.addEventListener('change', () => {
  const isEmail = channel.value === 'Email';
  contact.type = isEmail ? 'email' : 'tel';
  contact.autocomplete = isEmail ? 'email' : 'tel';
  contact.placeholder = isEmail ? 'alex@yourbrand.com' : '+1 555 234 5678';
  document.getElementById('contact-label').textContent = isEmail ? 'Email address' : 'WhatsApp number';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!contact.value.trim()) {
    contact.reportValidity();
    contact.focus();
    return;
  }
  resultBox.textContent = `Preview complete (${channel.value} · ${planInput.value}). Nothing was sent or saved.`;
  resultBox.hidden = false;
});

document.getElementById('try-sample-login').onclick = () => {
  document.getElementById('sample-login-email').textContent = 'you@example.com';
  document.getElementById('sample-login-password').hidden = false;
  document.getElementById('sample-login-status').textContent = 'Sample details filled. Click Continue.';
  document.getElementById('try-sample-login').hidden = true;
  const continueButton = document.querySelector('.signin-continue');
  continueButton.classList.add('sample-ready');
  continueButton.focus({preventScroll:true});
};

const benefitRows = [...document.querySelectorAll('.buy-reasons li')];
let focusFramePending = false;
function focusNearestBenefit() {
  focusFramePending = false;
  const targetY = window.innerHeight * 0.52;
  const visibleRows = benefitRows.filter(row => {
    const bounds = row.getBoundingClientRect();
    return bounds.bottom > 70 && bounds.top < window.innerHeight;
  });
  let nearest = null;
  let distance = Infinity;
  for (const row of visibleRows) {
    const bounds = row.getBoundingClientRect();
    const nextDistance = Math.abs(bounds.top + bounds.height / 2 - targetY);
    if (nextDistance < distance) {
      nearest = row;
      distance = nextDistance;
    }
  }
  for (const row of benefitRows) row.toggleAttribute('data-focused', row === nearest);
}
function queueBenefitFocus() {
  if (focusFramePending) return;
  focusFramePending = true;
  requestAnimationFrame(focusNearestBenefit);
}
window.addEventListener('scroll', queueBenefitFocus, {passive:true});
window.addEventListener('resize', queueBenefitFocus);
focusNearestBenefit();

const workspaceMenuButton = document.getElementById('open-workspace-menu');
const workspaceDropdown = document.getElementById('workspace-dropdown');
function showWorkspaceMenu(open) {
  workspaceMenuButton.toggleAttribute('data-cue', !open);
  workspaceMenuButton.setAttribute('aria-expanded', String(open));
  workspaceDropdown.hidden = !open;
  guided.querySelector('[data-screen=select] .demo-next-hint').textContent = open
    ? 'Choose Support@Roashigh.com to enter the shared workspace.'
    : stepHints.select;
  if (open) document.getElementById('select-real-workspace').focus({preventScroll:true});
}
workspaceMenuButton.onclick = () => showWorkspaceMenu(workspaceDropdown.hidden);
workspaceDropdown.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    showWorkspaceMenu(false);
    workspaceMenuButton.focus();
  }
});

const fullAppDialog = document.getElementById('full-app-dialog');
const fullImage = fullAppDialog.querySelector('img');
const zoomButton = document.getElementById('zoom-full-app');
const imageScroll = fullAppDialog.querySelector('.full-app-scroll');
function setScreenshotZoom(zoomed) {
  fullAppDialog.classList.toggle('zoomed', zoomed);
  zoomButton.setAttribute('aria-pressed', String(zoomed));
  zoomButton.textContent = zoomed ? 'Zoom out' : 'Zoom in';
  if (!zoomed) imageScroll.scrollTo(0, 0);
}
function openScreenshot(source, title, showPlay = false) {
  const frame = fullImage.parentElement;
  frame.querySelector('.screenshot-overlay')?.remove();
  const shot = source.closest('[data-expand-shot]');
  const sampleFields = shot?.querySelector('.sample-card-fields');
  if (sampleFields) {
    const overlay = document.createElement('div');
    overlay.className = 'screenshot-overlay card-screenshot-overlay';
    const caption = document.createElement('span');
    caption.className = 'card-action-caption';
    caption.textContent = cardAction.textContent;
    overlay.append(shot.querySelector('.example-card-label').cloneNode(true), sampleFields.cloneNode(true), caption);
    frame.append(overlay);
  } else if (shot?.contains(accountPicker)) {
    const name = document.createElement('span');
    name.className = 'screenshot-overlay screenshot-account-name';
    name.textContent = selectedAdAccount.textContent;
    frame.append(name);
  } else if (shot?.contains(campaignName)) {
    const name = document.createElement('span');
    name.className = 'screenshot-overlay screenshot-campaign-name';
    name.textContent = campaignName.value;
    frame.append(name);
  }
  setScreenshotZoom(false);
  fullAppDialog.classList.toggle('show-play', showPlay);
  document.getElementById('full-app-title').textContent = title;
  fullImage.src = source.src;
  fullImage.alt = source.alt;
  fullImage.removeAttribute('width');
  fullImage.removeAttribute('height');
  fullAppDialog.showModal();
}
zoomButton.onclick = () => setScreenshotZoom(!fullAppDialog.classList.contains('zoomed'));
document.getElementById('view-full-app').onclick = () => openScreenshot(
  guided.querySelector('.profile-canvas img'), 'Where to find Play', true
);
for (const shot of document.querySelectorAll('[data-expand-shot]')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'expand-screenshot';
  button.textContent = 'View full screen ⛶';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', fullAppDialog.id);
  button.onclick = () => openScreenshot(shot.querySelector('img'), shot.dataset.expandShot);
  const toolbar = shot.closest('[data-screen]')?.querySelector('.card-demo-tools') || shot.closest('.phone-preview, .launch-result')?.querySelector('.sim-bar');
  if (toolbar) toolbar.append(button);
  else shot.before(button);
}
document.getElementById('close-full-app').onclick = () => fullAppDialog.close();
fullAppDialog.addEventListener('click', event => {
  if (event.target !== fullAppDialog) return;
  const bounds = fullAppDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) fullAppDialog.close();
});


document.getElementById('card-guidance').textContent = 'Have your cardholder name, card number, expiry date, security code and billing address ready. If your card or its linked account has a payment restriction, check the issue with the issuer or Meta before connecting it. For a dedicated advertising card, we recommend considering Adpos, which provides virtual credit cards for ad payments. Review its eligibility, fees and funding terms before signing up.';

const adposDialog = document.getElementById('adpos-dialog');
document.getElementById('close-adpos').addEventListener('click', () => adposDialog.close());
const adposMenu = document.getElementById('adpos-settings-menu');
const adposSettings = document.getElementById('adpos-card-settings');
adposSettings.addEventListener('click', () => {
  adposMenu.hidden = !adposMenu.hidden;
  adposSettings.setAttribute('aria-expanded', String(!adposMenu.hidden));
});
const adposViews = {
  edit: {
    title: 'Edit your card and automatic top-ups',
    copy: 'Set the card alias, transaction limits and auto top-up rule here. The example adds $50 when the balance reaches the $20 minimum. Review the funding source and available wallet balance in Adpos before enabling a rule.',
    image: 'assets/adpos-edit-demo.png'
  },
  topup: {
    title: 'Add money to the card',
    copy: 'Top-up lets you enter an amount in USD to fund this card. Review the available funding balance, fees and confirmation in Adpos before submitting.',
    image: 'assets/adpos-topup-demo.png'
  },
  withdrawal: {
    title: 'Withdraw available card funds',
    copy: 'The card menu offers Withdrawal for available funds, with all, reserved or custom amount choices. Adpos advises turning off auto top-up first for low-balance cards. Confirm the destination and any limits or fees in Adpos; this screen does not show a bank payout destination.',
    image: 'assets/adpos-withdrawal-demo.png'
  }
};
const dashboard = document.getElementById('adpos-dashboard');
const detail = document.getElementById('adpos-detail');
const backAdpos = document.getElementById('back-adpos');
let lastAdposAction;
function setAdposDetail(open) {
  if (open) lastAdposAction = document.activeElement;
  dashboard.hidden = open;
  detail.hidden = !open;
  backAdpos.hidden = !open;
  adposMenu.hidden = true;
  adposSettings.setAttribute('aria-expanded', 'false');
  adposDialog.scrollTop = 0;
}
function openAdpos() {
  setAdposDetail(false);
  adposDialog.showModal();
  adposDialog.scrollTop = 0;
}
backAdpos.onclick = () => {
  setAdposDetail(false);
  const target = lastAdposAction?.closest('#adpos-settings-menu') ? adposSettings : lastAdposAction;
  target?.focus({preventScroll:true});
};
function showAdposView(view) {
  setAdposDetail(true);
  document.getElementById("adpos-create-preview").hidden = true;
  const details = adposViews[view];
  const section = document.getElementById('adpos-detail');
  section.dataset.view = view;
  document.getElementById('adpos-detail-title').textContent = details.title;
  document.getElementById('adpos-detail-copy').textContent = details.copy;
  const image = document.getElementById('adpos-detail-image');
  image.src = details.image;
  image.alt = details.title + ' with sample card details';
  image.hidden = false;
  document.getElementById('adpos-detail-arrow').hidden = false;
  section.hidden = false;
  adposMenu.hidden = true;
  adposSettings.setAttribute('aria-expanded', 'false');
  section.focus({preventScroll:true});
  adposDialog.scrollTop = 0;
}
for (const button of document.querySelectorAll('[data-adpos-view]')) {
  button.addEventListener('click', () => showAdposView(button.dataset.adposView));
}
document.getElementById('adpos-create-card').addEventListener('click', () => {
  const section = document.getElementById('adpos-detail');
  section.dataset.view = 'create';
  setAdposDetail(true);
  document.getElementById('adpos-detail-title').textContent = 'Choose your USA card';
  document.getElementById('adpos-detail-copy').textContent = 'Select Create Card to continue in Adpos. The referral link opens in a new tab.';
  document.getElementById('adpos-detail-image').hidden = true;
  document.getElementById('adpos-detail-arrow').hidden = true;
  document.getElementById('adpos-create-preview').hidden = false;
  section.focus({preventScroll:true});
});
document.getElementById('card-guide-trigger').addEventListener('click',openAdpos);
