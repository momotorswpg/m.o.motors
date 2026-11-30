(() => {
  const U = "https://dpsgtliddmdvfwjahkkq.supabase.co";
  const K = "sb_publishable_f-MRqpvq-FGsxQ7dBNIyKQ_r8MB1VM0";
  const H = { apikey: K, Authorization: `Bearer ${K}`, "Content-Type": "application/json" };
  const fallback = Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    is_open: weekday !== 0,
    booking_start: "12:00:00",
    booking_end: "18:00:00",
    slot_minutes: 30
  }));

  function minutes(value) {
    const [hours = 0, mins = 0] = String(value || "").split(":").map(Number);
    return hours * 60 + mins;
  }

  function label(total) {
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    const date = new Date(2000, 0, 1, hours, mins);
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  function createSlots(settings) {
    if (!settings || settings.is_open === false) return [];
    const start = minutes(settings.booking_start);
    const end = minutes(settings.booking_end);
    const interval = Number(settings.slot_minutes) || 30;
    const slots = [];
    for (let current = start; current < end; current += interval) slots.push(label(current));
    return slots;
  }

  async function loadSettings() {
    try {
      const response = await fetch(`${U}/rest/v1/booking_weekly_availability?select=weekday,is_open,booking_start,booking_end,slot_minutes&order=weekday`, { headers: H });
      if (!response.ok) throw new Error("Unable to load booking settings");
      const settings = await response.json();
      return settings.length === 7 ? settings : fallback;
    } catch (error) {
      console.warn(error);
      return fallback;
    }
  }

  function settingsForDate(schedule, date) {
    const weekday = new Date(`${date}T12:00:00`).getDay();
    return (schedule || fallback).find(day => Number(day.weekday) === weekday) || fallback[weekday];
  }

  function showReceipt(message, payload, timeLabel) {
    const day = new Date(payload.preferred_date + "T12:00:00").toLocaleDateString("en-CA", {
      weekday: "long", month: "long", day: "numeric", year: "numeric"
    });
    message.textContent = "Test drive booked · " + day + " at " + timeLabel +
      " (Winnipeg time)" + (payload.vehicle_name ? " · " + payload.vehicle_name : "") +
      ". Unit 104, 420 Des Meurons St.";
    message.tabIndex = -1;
    message.focus();
  }
  window.moBookingAvailability = { U, K, H, fallback, createSlots, loadSettings, settingsForDate, showReceipt };
})();
