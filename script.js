/* ============================================================
   إعدادات الدعوة — عدّل القيم هنا فقط، لا حاجة لمس بقية الملف
   ============================================================ */
const CONFIG = {
  brideName: "سلمى",
  groomName: "يوسف",
  // تاريخ ووقت الحفل الفعلي (تُستخدم للعدّ التنازلي) — بصيغة سنة-شهر-يومTساعة:دقيقة
  eventISO: "2027-03-19T19:30:00",
  dateArabic: "مساء الخميس، ١٢ ذو القعدة ١٤٤٨ هـ الموافق ١٩ مارس ٢٠٢٧",
  timeArabic: "الساعة السابعة والنصف مساءً",
  venueName: "قاعة الأصالة",
  venueAddress: "مسقط، عمان",
  mapUrl: "https://maps.google.com/?q=قاعة الأصالة مسقط",
  brideParentsLine: "السيّد / اسم والد العروس وعائلته الكريمة",
  groomParentsLine: "السيّد / اسم والد العريس وعائلته الكريمة",
  whatsappNumber: "96890000000", // بالصيغة الدولية بدون + أو 00
  whatsappMessage: "بمشيئة الله سنكون سعيدين بحضور حفل زفافكم",
};

document.addEventListener("DOMContentLoaded", () => {
  applyConfig();
  setupGate();
  setupScrollReveal();
  setupCountdown();
  setupRsvp();
});

function applyConfig(){
  document.title = `دعوة زفاف ${CONFIG.brideName} و ${CONFIG.groomName}`;
  const set = (id, txt) => { const el = document.getElementById(id); if(el) el.textContent = txt; };
  set("brideName", CONFIG.brideName);
  set("groomName", CONFIG.groomName);
  set("gateNames", "");
  const gateNames = document.getElementById("gateNames");
  if (gateNames) gateNames.innerHTML = `${CONFIG.brideName} <span>&amp;</span> ${CONFIG.groomName}`;
  set("dateAr", CONFIG.dateArabic);
  set("timeAr", CONFIG.timeArabic);
  set("venueName", CONFIG.venueName);
  set("venueAddr", CONFIG.venueAddress);
  set("brideParentsName", CONFIG.brideParentsLine);
  set("groomParentsName", CONFIG.groomParentsLine);

  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn) mapBtn.href = CONFIG.mapUrl;
}

/* ============ بوابة الظرف ============ */
function setupGate(){
  const gate = document.getElementById("gate");
  const site = document.getElementById("site");
  if (!gate || !site) return;

  let opened = false;
  function openInvite(){
    if (opened) return;
    opened = true;
    gate.classList.add("open");
    site.removeAttribute("aria-hidden");
    document.body.classList.remove("locked");
    setTimeout(() => {
      gate.classList.add("hidden");
      // أول ظهور لعناصر البطاقة الرئيسية بعد اكتمال فتح الظرف
      document.querySelectorAll(".hero .rv").forEach((el, i) => {
        setTimeout(() => el.classList.add("in"), i * 140);
      });
    }, 950);
  }

  gate.addEventListener("click", openInvite);
  gate.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openInvite(); }
  });
}

/* ============ ظهور تدريجي أثناء التمرير ============ */
function setupScrollReveal(){
  const targets = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  targets.forEach(el => {
    if (!el.closest(".hero")) io.observe(el); // عناصر البطل تُفعَّل عند فتح الظرف لا عند التمرير
  });
}

/* ============ العدّ التنازلي ============ */
function setupCountdown(){
  const target = new Date(CONFIG.eventISO).getTime();
  const els = {
    d: document.getElementById("cdDays"),
    h: document.getElementById("cdHours"),
    m: document.getElementById("cdMins"),
    s: document.getElementById("cdSecs"),
  };
  if (!target || !els.d) return;

  function pad(n){ return String(n).padStart(2, "0"); }

  function tick(){
    const diff = target - Date.now();
    if (diff <= 0) {
      els.d.textContent = els.h.textContent = els.m.textContent = els.s.textContent = "00";
      clearInterval(timer);
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    els.d.textContent = pad(days);
    els.h.textContent = pad(hours);
    els.m.textContent = pad(mins);
    els.s.textContent = pad(secs);
  }
  tick();
  const timer = setInterval(tick, 1000);
}

/* ============ تأكيد الحضور ============ */
function setupRsvp(){
  const waBtn = document.getElementById("waBtn");
  if (waBtn) {
    const text = encodeURIComponent(CONFIG.whatsappMessage);
    waBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
  }

  const calBtn = document.getElementById("calBtn");
  if (calBtn) {
    calBtn.addEventListener("click", downloadIcs);
  }
}

function downloadIcs(){
  const start = new Date(CONFIG.eventISO);
  const end = new Date(start.getTime() + 3 * 3600000); // مدة افتراضية ٣ ساعات
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR","VERSION:2.0","BEGIN:VEVENT",
    `SUMMARY:حفل زفاف ${CONFIG.brideName} و ${CONFIG.groomName}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `LOCATION:${CONFIG.venueName}, ${CONFIG.venueAddress}`,
    "END:VEVENT","END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wedding-invite.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
