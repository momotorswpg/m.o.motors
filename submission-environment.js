(() => {
  const live = ["www.momotors.ca", "momotors.ca"].includes(location.hostname);
  let database;
  function openDatabase() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open("mo-motors-test-submissions", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("receipts", {autoIncrement:true});
        request.result.createObjectStore("bookings", {keyPath:["preferred_date","preferred_time"]});
        request.result.createObjectStore("outbox", {autoIncrement:true});
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return database;
  }
  async function submit(url, options) {
    if (live) return fetch(url, options);
    const route = new URL(url).pathname.split("/").pop();
    const data = JSON.parse(options.body);
    const db = await openDatabase();
    if (route === "get_test_drive_booked_times") {
      const rows = await new Promise((resolve,reject) => {
        const read=db.transaction("bookings").objectStore("bookings").getAll();
        read.onsuccess=()=>resolve(read.result); read.onerror=()=>reject(read.error);
      });
      return Response.json(rows.filter(row=>row.preferred_date===data.p_date));
    }
    const store = route==="lead-notification" ? "outbox" : route==="test_drive_bookings" ? "bookings" : "receipts";
    // Keep only the minimum needed to verify delivery and slot conflicts on shared devices.
    const receipt = store==="bookings" ? {preferred_date:data.preferred_date,preferred_time:data.preferred_time} :
      {kind:data.type||data.request_type||route,created:new Date().toISOString()};
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(store,"readwrite");
      tx.objectStore(store).add(receipt);
      tx.oncomplete=()=>resolve(Response.json({ok:true,confirmation_sent:false}));
      tx.onabort=()=>tx.error?.name==="ConstraintError" ? resolve(new Response(null,{status:409})) : reject(tx.error);
    });
  }
  window.moSubmissions = {submit, live};
  if (!live) document.addEventListener("DOMContentLoaded",()=>{
    const badge=document.createElement("aside");
    if (/\/(finance-admin|admin)\.html$/.test(location.pathname)) {
      badge.textContent="Test interface · Staff records use the dealership database. Preview form receipts stay on the submitting browser.";
    } else badge.textContent="Test environment · Form receipts stay on this browser. No emails are sent.";
    badge.style.cssText="padding:8px 16px;background:#fff1cc;color:#342500;text-align:center;font:600 13px/1.4 system-ui";
    (document.querySelector("main")||document.body).prepend(badge);
  });
})();
