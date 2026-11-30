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
  const clock = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Winnipeg",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  function winnipegNow() {
    const p = Object.fromEntries(clock.formatToParts(new Date()).map(part => [part.type,part.value]));
    return {date:p.year+"-"+p.month+"-"+p.day, minutes:Number(p.hour)*60+Number(p.minute)};
  }

  function bookingPicker(dateInput,timeSelect,message,schedule) {
    let version = 0;
    const next = document.createElement("button");
    next.type = "button";
    next.hidden = true;
    next.textContent = "Find next available day";
    timeSelect.closest("label").after(next);
    const timeLabel = timeSelect.closest("label");
    timeLabel.firstChild.textContent = "Preferred time (Winnipeg)";
    function resetTimes(label="Select a date first") {
      timeSelect.replaceChildren(new Option(label,""));
      timeSelect.disabled = true;
      next.hidden = true;
    }
    async function times(date) {
      const day = settingsForDate(schedule(),date);
      if (!day.is_open) return [];
      const now = winnipegNow();
      const slots = createSlots(day).filter(slot => {
        const [,hour,minute,period] = slot.match(/(\d+):(\d+)\s+(AM|PM)/);
        const start = (Number(hour)%12 + (period==="PM"?12:0))*60+Number(minute);
        return date>now.date || (date===now.date && start>now.minutes);
      });
      if (!slots.length) return [];
      const response = await window.moSubmissions.submit(U+"/rest/v1/rpc/get_test_drive_booked_times",{method:"POST",headers:H,body:JSON.stringify({p_date:date})});
      if (!response.ok) throw Error("Availability unavailable");
      const booked = new Set((await response.json()).map(row=>row.preferred_time));
      return slots.filter(slot=>!booked.has(slot));
    }
    async function check(search=false) {
      const token = ++version;
      let date = dateInput.value;
      resetTimes();
      message.textContent = "";
      if (!date) return;
      const today = winnipegNow().date;
      dateInput.min = today;
      if(date<today){message.textContent="Choose today or a future date.";return;}
      resetTimes("Checking times…");
      try {
        for(let i=0;i<(search?14:1);i++) {
          if(search){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);date=d.toISOString().slice(0,10);}
          const choices=await times(date);
          if(token!==version)return;
          if(choices.length){
            dateInput.value=date;
            timeSelect.replaceChildren(new Option("Select a time",""),...choices.map(slot=>new Option(slot,slot)));
            timeSelect.disabled=false;
            message.textContent="Choose a time on "+date+".";
            if(search)timeSelect.focus();
            return;
          }
        }
        resetTimes("No available times");
        message.textContent=search?"No openings in the next 14 days. Choose a later date.":"No appointments available on "+date+".";
        next.hidden=search;
      } catch {
        if(token!==version)return;
        resetTimes("Availability unavailable");
        message.textContent="We couldn’t check the schedule. ";
        const retry=document.createElement("button");
        retry.type="button";retry.textContent="Retry availability";retry.onclick=()=>check(search);message.append(retry);
      }
    }
    next.onclick=()=>check(true);
    return {loadAvailability:()=>check(false),resetTimes};
  }
  window.moBookingAvailability = { U, K, H, fallback, createSlots, loadSettings, settingsForDate, showReceipt, bookingPicker, winnipegNow };
})();
