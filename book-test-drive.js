const { U, H, fallback, loadSettings, createSlots, settingsForDate } = window.moBookingAvailability;
const sel = document.getElementById("vehicle");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");
const msg = document.getElementById("formMessage");
const emailNote = document.getElementById("formEmailNote");
const form = document.getElementById("testDriveForm");
form.querySelector('[type="submit"]').after(msg, emailNote);
const params = new URLSearchParams(location.search);
let weeklySchedule = fallback;
const localDateISO = () => window.moBookingAvailability.winnipegNow().date;
  dateInput.min = localDateISO();
  const {loadAvailability,resetTimes} = window.moBookingAvailability.bookingPicker(dateInput,timeSelect,msg,()=>weeklySchedule);

  async function initialize() {
  weeklySchedule = await loadSettings();
  try {
    const response = await fetch(`${U}/rest/v1/Vehicles?select=*&order=created_at.desc`, { headers: H });
    const rows = await response.json();
    rows.filter(vehicle => ["available", "in stock", "active", "coming soon", "pending"].includes(String(vehicle.Status || "Available").toLowerCase())).forEach(vehicle => {
      const option = document.createElement("option");
      option.value = vehicle.id;
      option.textContent = `${vehicle.Year} ${vehicle.Make} ${vehicle.Model}`;
      if (params.get("vehicle") === String(vehicle.id)) option.selected = true;
      sel.appendChild(option);
    });
  } catch {
    msg.textContent = "We couldn't load the vehicle list. You can still book a time without selecting a vehicle.";
  }
  form.querySelector(".booking-optional").open = Boolean(sel.value);
  if (dateInput.value) loadAvailability();
}

dateInput.addEventListener("change", loadAvailability);
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (emailNote) emailNote.hidden = true;
  const hasVehicle = Boolean(sel.value);
  const payload = {
    vehicle_id: hasVehicle ? Number(sel.value) : null,
    vehicle_name: hasVehicle ? sel.options[sel.selectedIndex]?.textContent : null,
    preferred_date: dateInput.value,
    preferred_time: timeSelect.value,
    first_name: document.getElementById("firstName").value.trim(),
    last_name: document.getElementById("lastName").value.trim() || null,
    phone: document.getElementById("phone").value.trim() || null,
    email: document.getElementById("email").value.trim() || null
  };
  if (!payload.first_name) {
      const firstName = document.getElementById("firstName");
      firstName.value = "";
      firstName.reportValidity();
      return;
    }
    if (!payload.preferred_time) {
    msg.textContent = "Please choose an available appointment time.";
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
    const timeLabel = timeSelect.selectedOptions[0].textContent;
  msg.textContent = "Booking your appointment…";
  try {
    const response = await window.moSubmissions.submit(`${U}/rest/v1/test_drive_bookings`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(payload) });
    if (response.status === 409) {
      await loadAvailability();
      throw new Error("That time was just booked. Please choose another available time.");
    }
    if (!response.ok) {
      let detail = "Unable to save booking";
      try { const body = await response.json(); detail = body?.message || body?.error?.message || body?.hint || detail; } catch {}
      throw new Error(detail);
    }
    window.moMetaTestDriveSaved?.();
    window.moBookingAvailability.showReceipt(msg, payload, timeLabel);
    const notify = await window.moSubmissions.submit(`${U}/functions/v1/lead-notification`, { method: "POST", headers: H, body: JSON.stringify({ type: "test_drive", data: payload }) }).catch(() => null);
    if (notify?.ok && window.moSubmissions.live && (await notify.json().catch(() => ({}))).confirmation_sent === true && payload.email && emailNote) emailNote.hidden = false;
    form.reset();
    dateInput.min = localDateISO();
    resetTimes();
  } catch (error) {
    msg.textContent = error.message || "We couldn't submit your request. Please try again or call M.O Motors.";
  } finally {
    button.disabled = false;
  }
});

initialize();
