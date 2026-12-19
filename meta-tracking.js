(() => {
  const pixelId = "2080625555971934";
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

  let viewed = false;
  let loaded = false;
  function track(name, params) {
    if (navigator.globalPrivacyControl === true) return;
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
    if (viewed || !safeQueryValue.id.test(id || "")) return;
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

  viewVehicle();
})();
