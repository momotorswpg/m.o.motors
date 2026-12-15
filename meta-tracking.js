(() => {
  const pixelId = "2080625555971934";
  const preferenceKey = "mo-meta-measurement";
  const preferenceAge = 180 * 86400 * 1000;
  if (!["www.momotors.ca", "momotors.ca"].includes(location.hostname)) return;

  // The Pixel reads the page URL. Restrict the pages and query values it can see.
  const campaignValue = /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,149}$/;
  const safeQueryValue = {
    id: /^[1-9]\d{0,9}$/,
    vehicle: /^[1-9]\d{0,9}$/,
    utm_source: campaignValue, utm_medium: campaignValue, utm_campaign: campaignValue,
    utm_content: campaignValue, utm_term: campaignValue, utm_id: campaignValue,
    booking: /^1$/,
    fbclid: /^[a-zA-Z0-9_-]{1,400}$/,
  };
  if (location.hash || [...new URLSearchParams(location.search)].some(([key, value]) =>
    !Object.hasOwn(safeQueryValue, key) || !safeQueryValue[key].test(value)
  )) return;

  let choice = "";
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey));
    if (saved && saved.expires > Date.now()) choice = saved.choice;
  } catch { /* A blocked storage API leaves consent unset. */ }

  let viewed = false;
  let loaded = false;
  function track(name, params) {
    if (choice !== "allow" || navigator.globalPrivacyControl === true) return;
    if (!loaded) {
      const pixel = window.fbq = function (...args) {
        if (pixel.callMethod) pixel.callMethod.apply(pixel, args);
        else pixel.queue.push(args);
      };
      window._fbq = pixel;
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = "2.0";
      pixel.queue = [];
      pixel("set", "autoConfig", false, pixelId);
      pixel("init", pixelId);
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(script);
      loaded = true;
    }
    window.fbq("trackSingle", pixelId, name, params);
  }

  function viewVehicle() {
    const id = document.querySelector('meta[name="mo-meta-vehicle"]')?.content;
    if (viewed || choice !== "allow" || !safeQueryValue.id.test(id || "")) return;
    viewed = true;
    track("ViewContent", { content_ids: [id], content_type: "vehicle", currency: "CAD" });
  }

  window.moMetaTestDriveSaved = () => {
    try {
      track("Lead", { content_name: "Test drive request" });
    } catch {
      // Measurement must never change the outcome of a saved booking.
    }
  };

  if (navigator.globalPrivacyControl === true) return;
  const preferences = document.createElement("aside");
  preferences.className = "meta-preferences";
  preferences.setAttribute("aria-label", "Advertising preferences");
  preferences.innerHTML = '<p>Allow optional Meta tracking? We use it to measure which ads lead to vehicle views and test-drive requests. Booking form details are not sent to Meta.</p><div><button type="button" data-meta-choice="deny">Decline</button><button type="button" data-meta-choice="allow">Allow</button></div>';
  preferences.hidden = Boolean(choice);
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "meta-preferences-link";
  settings.textContent = "Advertising preferences";
  settings.onclick = () => {
    preferences.hidden = false;
    preferences.querySelector("button").focus();
  };
  preferences.addEventListener("click", event => {
    const next = event.target.dataset.metaChoice;
    if (!next) return;
    const wasVisible = preferences.contains(document.activeElement);
    choice = next;
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ choice, expires: Date.now() + preferenceAge }));
    } catch { /* Respect the choice on this page when it cannot be saved. */ }
    preferences.hidden = true;
    if (wasVisible) settings.focus();
    if (next === "allow") {
      if (loaded) window.fbq("consent", "grant");
      viewVehicle();
    } else {
      if (loaded) window.fbq("consent", "revoke");
      for (const name of ["_fbp", "_fbc"]) {
        document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
        document.cookie = name + "=; Max-Age=0; Path=/; Domain=momotors.ca; Secure; SameSite=Lax";
      }
    }
  });
  const css = document.createElement("style");
  css.textContent = ".meta-preferences{position:fixed;z-index:1000;inset:auto 16px 16px auto;width:min(400px,calc(100% - 32px));padding:16px;background:#fff;color:#17181b;border:1px solid #cfd2d7;box-shadow:0 4px 20px #0003;font:14px/1.5 system-ui}.meta-preferences p{margin:0 0 12px}.meta-preferences div{display:flex;gap:8px}.meta-preferences button{padding:8px 14px;border:1px solid #17181b;background:#fff;color:#17181b;cursor:pointer}.meta-preferences [data-meta-choice=allow]{background:#17181b;color:white}.meta-preferences-link{display:inline-block;margin:10px;padding:4px 8px;color:inherit;background:none;border:1px solid currentColor;cursor:pointer}@media(max-width:760px){.meta-preferences{bottom:calc(76px + env(safe-area-inset-bottom))}}";
  document.head.append(css);
  (document.querySelector("footer") || document.body).append(settings);
  document.body.append(preferences);
  viewVehicle();
})();
