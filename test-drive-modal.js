(() => {
  const { U, H, fallback, loadSettings, createSlots, settingsForDate } = window.moBookingAvailability;
  const modal = document.createElement("div");
  modal.className = "test-drive-modal";
  modal.hidden = true;
  modal.innerHTML = `<div class="test-drive-backdrop" data-close></div><div class="test-drive-dialog" role="dialog" aria-modal="true" aria-labelledby="testDriveTitle"><button class="test-drive-close" type="button" aria-label="Close" data-close>×</button><p class="eyebrow red">BOOK A TEST DRIVE</p><h2 id="testDriveTitle">Let's get you behind the wheel.</h2><p>Choose a date and time. First name is the only personal detail we need.</p><form id="modalTestDriveForm" class="modal-test-drive-form"><div class="modal-form-grid"><label>Preferred date<input id="modalDate" type="date" required></label><label>Preferred time<select id="modalTime" required disabled><option value="">Select a date first</option></select></label><label>First name<input id="modalFirstName" required></label></div><details class="booking-optional"><summary>Vehicle and contact details (optional)</summary><div class="modal-form-grid"><label>Vehicle <span class="optional-label">(optional)</span><select id="modalVehicle"><option value="">No specific vehicle yet</option></select></label><label>Last name <span class="optional-label">(optional)</span><input id="modalLastName"></label><label>Phone <span class="optional-label">(optional)</span><input id="modalPhone" type="tel"></label><label>Email <span class="optional-label">(optional)</span><input id="modalEmail" type="email"></label></div></details><button class="btn btn-primary" type="submit">Request Test Drive</button><div class="test-drive-contact compact" aria-label="M.O. Motors contact information"><div><div class="contact-item-content"><span class="contact-label">Visit us</span><span class="contact-value">Unit 104, 420 Des Meurons St, Winnipeg, MB R2H 2N9</span></div></div><div><div class="contact-item-content"><span class="contact-label">Call us</span><a class="contact-value" href="tel:+12049634462">204-963-4462</a></div></div><div><div class="contact-item-content"><span class="contact-label">Hours</span><span class="contact-value">Mon–Sat: 12 PM–6 PM</span></div></div></div><p id="modalTestDriveMessage" class="muted-copy" aria-live="polite"></p><p id="modalTestDriveEmailNote" class="test-drive-email-note" aria-live="polite" hidden>We've sent your confirmation to your email. Please check your inbox, and your Junk or Spam folder if you don't see it.</p></form></div>`;
  document.body.appendChild(modal);

  const style = document.createElement("style");
  style.textContent = `.optional-label{color:#777;font-size:10px;font-weight:500;text-transform:none;letter-spacing:0}.test-drive-contact{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 16px;margin:2px 0 0;padding:13px 0;border-top:1px solid #e1e2e5;border-bottom:1px solid #e1e2e5}.test-drive-contact .contact-label{display:block;color:#d71920;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px}.test-drive-contact span.contact-value,.test-drive-contact a.contact-value{font-size:13px;line-height:1.4;color:#202124;text-decoration:none;font-weight:800;overflow-wrap:anywhere}.test-drive-contact .contact-item-content{display:flex;flex-direction:column;gap:4px}.test-drive-email-note{margin:3px 0 0;font-size:11px;line-height:1.45;color:#777;font-weight:400}@media(max-width:560px){.test-drive-contact{grid-template-columns:1fr;gap:12px;padding:14px 0}.test-drive-contact span.contact-value,.test-drive-contact a.contact-value{font-size:12px}}`;
  document.head.appendChild(style);

  const form = modal.querySelector("form");
  const vehicleSelect = modal.querySelector("#modalVehicle");
  const dateInput = modal.querySelector("#modalDate");
  const timeSelect = modal.querySelector("#modalTime");
  const message = modal.querySelector("#modalTestDriveMessage");
  const emailNote = modal.querySelector("#modalTestDriveEmailNote");
  form.querySelector('[type="submit"]').after(message, emailNote);
  const bookingPath = "/booking";
  let returnUrl = null;
  let opener = null;
  let loaded = false;
  let weeklySchedule = fallback;
  const localDateISO = () => window.moBookingAvailability.winnipegNow().date;
  dateInput.min = localDateISO();
  const {loadAvailability,resetTimes} = window.moBookingAvailability.bookingPicker(dateInput,timeSelect,message,()=>weeklySchedule);

  async function loadVehicles(selected) {
    try {
      if (!loaded) {
        const [settings, response] = await Promise.all([loadSettings(), fetch(`${U}/rest/v1/Vehicles?select=*&order=created_at.desc`, { headers: H })]);
        weeklySchedule = settings;
        if (!response.ok) throw new Error();
        const rows = await response.json();
        rows.filter(vehicle => ["available", "in stock", "active", "coming soon", "pending"].includes(String(vehicle.Status || "Available").toLowerCase())).forEach(vehicle => {
          const option = document.createElement("option");
          option.value = vehicle.id;
          option.textContent = `${vehicle.Year || ""} ${vehicle.Make || ""} ${vehicle.Model || ""}`.trim();
          vehicleSelect.appendChild(option);
        });
        loaded = true;
      }
      vehicleSelect.value = selected || "";
      if (dateInput.value) await loadAvailability();
    } catch {
      message.textContent = "We couldn't load the vehicle list. You can still book a time without selecting a vehicle.";
    }
  }

  function isBookingUrl() {
    return location.pathname.replace(/\/$/, "") === bookingPath;
  }

  async function open(vehicleId, updateUrl = true, trigger = document.activeElement) {
    message.textContent = "";
    emailNote.hidden = true;
    if (updateUrl && !isBookingUrl()) {
      returnUrl = `${location.pathname}${location.search}${location.hash}`;
      const params = new URLSearchParams();
      if (vehicleId) params.set("vehicle", vehicleId);
      history.pushState({ testDriveBooking: true }, "", `${bookingPath}${params.size ? `?${params}` : ""}`);
    }
    if(modal.hidden) opener=trigger;
    modal.hidden = false;
    dateInput.focus();
    document.body.style.overflow = "hidden";
    await loadVehicles(vehicleId);
    modal.querySelector(".booking-optional").open = Boolean(vehicleSelect.value);
  }
  function close(restoreUrl = true) {
    modal.hidden = true;
    document.body.style.overflow = "";
    opener?.focus();
    if (restoreUrl && isBookingUrl()) history.replaceState({}, "", returnUrl || "/");
  }

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href*="book-test-drive.html"],a[href^="/booking"],a[href^="booking"]');
    if (link) {
      event.preventDefault();
      open(new URL(link.href, location.href).searchParams.get("vehicle"), true, link);
    }
    if (event.target.matches("[data-close]")) close();
  });
  addEventListener("popstate", () => {
    if (isBookingUrl()) open(new URLSearchParams(location.search).get("vehicle"), false);
    else if (!modal.hidden) close(false);
  });
  if (isBookingUrl() || new URLSearchParams(location.search).get("booking") === "1") {
    const vehicleId = new URLSearchParams(location.search).get("vehicle");
    if (!isBookingUrl()) history.replaceState({ testDriveBooking: true }, "", `${bookingPath}${vehicleId ? `?vehicle=${encodeURIComponent(vehicleId)}` : ""}`);
    open(vehicleId, false);
  }
  dateInput.addEventListener("change", loadAvailability);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    emailNote.hidden = true;
    const hasVehicle = Boolean(vehicleSelect.value);
    const payload = {
      vehicle_id: hasVehicle ? Number(vehicleSelect.value) : null,
      vehicle_name: hasVehicle ? vehicleSelect.options[vehicleSelect.selectedIndex]?.textContent : null,
      preferred_date: dateInput.value,
      preferred_time: timeSelect.value,
      first_name: modal.querySelector("#modalFirstName").value.trim(),
      last_name: modal.querySelector("#modalLastName").value.trim() || null,
      phone: modal.querySelector("#modalPhone").value.trim() || null,
      email: modal.querySelector("#modalEmail").value.trim() || null
    };
    if (!payload.first_name) {
      const firstName = document.getElementById("modalFirstName");
      firstName.value = "";
      firstName.reportValidity();
      return;
    }
    if (!payload.preferred_time) {
      message.textContent = "Please choose an available appointment time.";
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
      const timeLabel = timeSelect.selectedOptions[0].textContent;
    message.textContent = "Booking your appointment…";
    try {
      const response = await window.moSubmissions.submit(`${U}/rest/v1/test_drive_bookings`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(payload) });
      if (response.status === 409) {
        await loadAvailability();
        throw new Error("That time was just booked. Please choose another available time.");
      }
      if (!response.ok) throw new Error("Unable to save booking");
      window.moMetaTestDriveSaved?.();
      window.moBookingAvailability.showReceipt(message, payload, timeLabel);
      const notify = await window.moSubmissions.submit(`${U}/functions/v1/lead-notification`, { method: "POST", headers: H, body: JSON.stringify({ type: "test_drive", data: payload }) }).catch(() => null);
      if (notify?.ok && window.moSubmissions.live && (await notify.json().catch(() => ({}))).confirmation_sent === true && payload.email) emailNote.hidden = false;
      form.reset();
      dateInput.min = localDateISO();
      resetTimes();
    } catch (error) {
      message.textContent = error.message || "We couldn't submit your request. Please try again or call M.O Motors.";
    } finally {
      button.disabled = false;
    }
  });
  modal.addEventListener("keydown", event => {
    if(event.key!=="Tab") return;
    const controls=[...modal.querySelectorAll("button,input,select,summary,a[href]")].filter(el=>!el.disabled&&el.getClientRects().length);
    const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) close(); });
})();
