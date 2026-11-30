const customerSteps = [
  {
    section: 0, title: "Check your ad account",
    copy: "In Ads Manager, select the ad account from your handoff. In Account Overview, check your payment method and email. Complete any items Meta still shows as open.",
    image: "assets/overview.webp", alt: "Account Overview setup checklist", action: "Review billing", point: [15, 84]
  },
  {
    section: 0, title: "Check your billing settings",
    copy: "If Meta asks for payment information, confirm the country, currency, and time zone for your business. The values shown are examples. Click Next when yours are correct.",
    image: "assets/billing-location.webp", alt: "Add payment information screen", action: "Next", point: [91, 92]
  },
  {
    section: 0, title: "Add your payment method",
    copy: "If a payment method is still needed, enter your own card details directly in Meta and click Save. Return to Account Overview to check that the payment method was saved.",
    image: "../assets/payment-card-preview.webp", alt: "Blank debit or credit card form", action: "Verify phone", point: [92, 93]
  },
  {
    section: 1, title: "Verify the ad account phone",
    copy: "Click Add phone number. Select your country code, enter a number you control, and follow Meta’s verification prompts.",
    image: "assets/overview.webp", alt: "Verify phone number section with the Add phone number button", action: "See verification confirmation", point: [13, 70]
  },
  {
    section: 1, title: "Confirm phone verification",
    copy: "When Meta says your phone number is verified, click Done. Return to Account Overview and check the remaining setup items.",
    image: "assets/phone-verified.webp", alt: "Meta confirms the phone number was added to the ad account", action: "Done", point: [92, 93]
  },
  {
    section: 2, title: "Confirm your included Page",
    copy: "We’ve already created a Facebook Page for your workspace. In Ads Manager → Account Overview, look under Create Facebook page. If your included Page is listed and Confirm is available, click it. If the item is already checked off, continue to customize your Page.",
    image: "assets/confirm-included-page.webp", alt: "Account Overview showing the included Page and its Confirm button", action: "Confirm", point: [9.5, 89]
  },
  {
    section: 2, title: "Check that Page access is confirmed",
    copy: "Look for the green check next to Confirm Facebook Page. Once your setup checklist is complete, Continue becomes available. Continue to find your included Page.",
    image: "assets/page-confirmed.webp", alt: "Account Overview showing Page access confirmed and Continue enabled", action: "Continue", point: [92, 10]
  },
  {
    section: 2, title: "Find your included Facebook Page",
    copy: "In Meta Business Suite → Home, open the Page dropdown in the upper left and select the Page listed in your handoff. Click Edit Facebook Page below its name to customize it whenever you’re ready.",
    image: "assets/included-page-home.webp", alt: "Meta Business Suite Home showing the Page dropdown and Edit Facebook Page link",
    action: "Continue to campaign setup", point: [50, 93]
  },
  {
    section: 3, title: "Start a campaign draft",
    copy: "Open Campaigns in Ads Manager. Select the account from your handoff, click Create, and choose your campaign objective. At the ad level, go to Identity → Facebook Page and select your included Page. Review the ad preview and keep it as a draft.",
    image: "../assets/campaign-sales.webp", alt: "Create new campaign screen with Sales selected as an example", action: "Finish walkthrough", point: [90, 94]
  },
  {
    section: 3, title: "Walkthrough complete",
    copy: "Before publishing, review your draft and confirm your Page and ad account are available in Ads Manager.",
    action: "Restart guide"
  }
];

const handoffSteps = [
  {
    section: 0, title: "Verify the portfolio and ad account",
    copy: "Open Business Settings → Business assets → Ad accounts. Select the intended portfolio and confirm the ad account is listed. Record the portfolio and ad account names for the handoff.",
    action: "Check account availability"
  },
  {
    section: 0, title: "Check whether you can add an ad account",
    copy: "Use the ad account already listed in the portfolio if it’s the one assigned to this order. If Meta disables creation or adding and shows this message, the portfolio has reached its account-count limit. Pause setup if no eligible account is available.",
    image: "assets/ad-account-limit.webp", alt: "Meta’s notice that the portfolio has reached its maximum number of ad accounts",
    action: "Check starting spend"
  },
  {
    section: 0, title: "Verify starting spend capacity",
    copy: "Use $6,000 per month as the starting capacity to check for each handoff. In Meta, verify the account’s actual spending limit, its period, and its currency. Record what Meta shows before quoting capacity to the customer.",
    action: "Prepare the Page"
  },
  {
    section: 1, title: "Create the Facebook Page for the customer",
    copy: "In the portfolio that contains the ad account, open Settings → Business assets → Pages → Add → Create a new Facebook Page. Enter the Page name and category. In Confirm, check the destination portfolio before clicking Create Page.",
    image: "assets/create-page-details.webp", alt: "The Facebook Page creation form showing Page name and category",
    action: "Confirm the new Page", point: [94, 94]
  },
  {
    section: 1, title: "Confirm the Page in Ads Manager",
    copy: "Open the assigned ad account in Ads Manager → Account Overview. Under Create Facebook page, verify that the Page you just created is listed, then click Confirm.",
    image: "assets/confirm-included-page.webp", alt: "Account Overview showing the included Page and Confirm button",
    action: "Confirm", point: [9.5, 89]
  },
  {
    section: 1, title: "Check that Page access is confirmed",
    copy: "Look for the green check next to Confirm Facebook Page. Review the billing, email, and phone rows and note any remaining items the customer needs to complete.",
    image: "assets/page-confirmed.webp", alt: "The completed Account Overview checklist with Page access confirmed",
    action: "Prepare customer access", point: [92, 10]
  },
  {
    section: 2, title: "Assign the customer access",
    copy: "In Business Settings → Users → People, invite the customer’s own Facebook profile and assign the prepared Page and ad account. After they accept, verify that they can open the ad account and edit the Page.",
    action: "Verify the ad identity"
  },
  {
    section: 2, title: "Verify the included Page in a draft",
    copy: "Open an ad draft in the assigned account. At the ad level, open Identity → Facebook Page and verify that the included Page is selectable. Keep the ad as a draft.",
    action: "Review the handoff"
  },
  {
    section: 2, title: "Send the customer their setup details",
    copy: "Include the portfolio, ad account, and Page names, any remaining setup items, and the customer First Launch Guide. Point them to Meta Business Suite → Home → Page dropdown to find the Page and Edit Facebook Page to customize it.",
    image: "assets/included-page-home.webp", alt: "Business Suite Home showing where to find and edit the included Page",
    action: "Restart handoff walkthrough", point: [50, 93]
  }
];

const trackingSteps = [
  {
    section: 0, title: "Open Events Manager",
    copy: "Copy this address and paste it into your assigned Multilogin profile. Keep WordPress open in your other tab.",
    action: "I’ve opened Events Manager"
  },
  {
    section: 1, title: "Connect your first dataset",
    copy: "Check the business selected at the upper right. For a new account with no dataset, click Connect data at the upper left in Meta. If your intended dataset already exists, use the shortcut below.",
    image: "assets/tracking-events-manager.png", alt: "Events Manager Overview with Connect data at the upper left",
    action: "Next: choose Web", point: [13.3, 10.4]
  },
  {
    section: 1, title: "Choose Web",
    copy: "Select Web, then click Next in Meta. If asked for a dataset name, use your business name. Website purchases use this Web setup path.",
    image: "assets/tracking-choose-web.png", alt: "Connect a new data source dialog with Web as the first option",
    action: "Next: Conversions API", point: [29.4, 25.7]
  },
  {
    section: 1, title: "Choose Conversions API",
    copy: "On Connect your web data, select the lower option: Set up Conversions API. Then click Next in Meta. Follow the manual setup prompts until your dataset is available.",
    image: "assets/tracking-choose-capi.png", alt: "Connect your web data dialog with Set up Conversions API below the Meta Pixel option",
    action: "Next: find the dataset ID", point: [71.1, 69.9]
  },
  {
    section: 2, title: "Copy your dataset ID",
    copy: "In Events Manager, open Datasets, select the dataset for your business, then open Settings. Copy the numeric Dataset ID. Use the same dataset for browser and server events.",
    action: "I’ve copied the ID"
  },
  {
    section: 3, title: "Continue in WordPress",
    copy: "Paste the ID into Meta dataset ID in the Purchase tracking plugin. Get the Conversions API access token from that same dataset’s Settings and paste it directly into WordPress. Save the connection, then follow the plugin’s test Purchase step before enabling live sending.",
    action: "Restart tracking guide"
  }
];

const mode = new URLSearchParams(window.location.search).get("view");
const handoffMode = mode === "handoff";
const trackingMode = mode === "tracking";
const steps = trackingMode ? trackingSteps : handoffMode ? handoffSteps : customerSteps;

const pageHelp = {
  section: 2, title: "Can’t find or edit your included Page?",
  copy: "Check that you selected the business portfolio listed in your handoff. If the Page is missing, you can’t edit it, or Meta asks for a verification method you can’t access, contact ROAS HIGH so we can check your Page access.",
  action: "Return to Page setup"
};

const get = (id) => document.getElementById(id);
get("customer-sections").hidden = handoffMode || trackingMode;
get("handoff-sections").hidden = !handoffMode;
get("tracking-sections").hidden = !trackingMode;
get("guide-mode").textContent = trackingMode ? "Phase 2 · Website tracking" : handoffMode ? "Handoff setup" : "Customer walkthrough";
get(trackingMode ? "tracking-view" : handoffMode ? "handoff-view" : "customer-view").setAttribute("aria-current", "page");
const nav = [...get(trackingMode ? "tracking-sections" : handoffMode ? "handoff-sections" : "customer-sections").querySelectorAll("[data-step]")];
let current = 0;
let showingPageHelp = false;
let trackingTrail = [];

function render(focusTitle = true) {
  const step = showingPageHelp ? pageHelp : steps[current];
  get("progress-text").textContent = showingPageHelp ? "Page setup help" : `Step ${current + 1} of ${steps.length}`;
  get("progress").max = steps.length;
  get("progress").value = current + 1;
  get("step-title").textContent = step.title;
  get("instruction").textContent = step.copy;
  get("events-actions").hidden = !trackingMode || current !== 0;
  get("existing-dataset").hidden = !trackingMode || current !== 1;
  get("open-screenshot").hidden = !trackingMode || !step.image;
  if (trackingMode && step.image) get("open-screenshot").href = step.image;
  get("continue-tracking").hidden = trackingMode || showingPageHelp || current !== steps.length - 1;
  get("next").hidden = !get("continue-tracking").hidden;
  get("screen").hidden = !step.image;
  get("hotspot").hidden = !step.point;
  if (step.image) {
    get("reference").src = step.image;
    get("reference").alt = step.alt;
    get("hotspot").style.left = `${step.point?.[0] ?? 50}%`;
    get("hotspot").style.top = `${step.point?.[1] ?? 50}%`;
    get("hotspot").textContent = "→";
    get("hotspot").setAttribute("aria-label", step.action);
    get("hotspot").title = step.action;
  }
  get("help-actions").hidden = handoffMode || trackingMode || showingPageHelp || step.section !== 2;
  get("back").disabled = current === 0 && !showingPageHelp;
  get("next").textContent = step.action;
  nav.forEach((button, index) => {
    if (index === step.section) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  if (focusTitle) get("step-title").focus();
}

function advance() {
  if (!showingPageHelp) {
    if (trackingMode) trackingTrail.push(current);
    current = (current + 1) % steps.length;
    if (trackingMode && current === 0) trackingTrail = [];
  }
  showingPageHelp = false;
  render();
}

get("next").addEventListener("click", advance);
get("hotspot").addEventListener("click", advance);
get("back").addEventListener("click", () => {
  if (!showingPageHelp) current = trackingMode && trackingTrail.length ? trackingTrail.pop() : Math.max(0, current - 1);
  showingPageHelp = false;
  render();
});
get("help").addEventListener("click", () => {
  showingPageHelp = true;
  render();
});
nav.forEach((button) => button.addEventListener("click", () => {
  if (trackingMode && Number(button.dataset.step) !== current) trackingTrail.push(current);
  current = Number(button.dataset.step);
  showingPageHelp = false;
  render();
}));
get("existing-dataset").addEventListener("click", () => {
  trackingTrail.push(current);
  current = 4;
  render();
});
get("copy-events").addEventListener("click", async () => {
  const address = get("events-address");
  try {
    await navigator.clipboard.writeText(address.value);
    get("copy-result").textContent = "Copied. Paste it inside your Multilogin profile.";
  } catch {
    address.focus();
    address.select();
    get("copy-result").textContent = "Address selected. Use your device’s Copy command.";
  }
});
render(false);
