const ALL_GRADES = [
  "1 ශ්‍රේණිය", "2 ශ්‍රේණිය", "3 ශ්‍රේණිය", "4 ශ්‍රේණිය", "5 ශ්‍රේණිය",
  "6 ශ්‍රේණිය", "7 ශ්‍රේණිය", "8 ශ්‍රේණිය", "9 ශ්‍රේණිය", "10 ශ්‍රේණිය",
  "අවසාන ශ්‍රේණිය", "ආචාර්ය ශ්‍රේණිය"
];
const TERMS = ["පළමු වාරය", "දෙවන වාරය", "තෙවන වාරය"];
const FIELD_LABELS = {
  student_id: "ශිෂ්‍ය අනන්‍යතා අංකය",
  full_name_en: "සම්පූර්ණ නම (ඉංග්‍රීසි)",
  name_initials: "මුලකුරු සමඟ නම",
  full_name_si: "සම්පූර්ණ නම (සිංහල)",
  dob: "උපන්දිනය",
  admission_date: "ඇතුළත් වූ දිනය",
  address: "ලිපිනය",
  day_school: "පාසල",
  father_name: "පියා / භාරකරු නම",
  father_phone: "පියා දුරකථන",
  father_whatsapp: "පියා WhatsApp",
  father_job: "පියා රැකියාව",
  mother_name: "මව / භාරකරු නම",
  mother_phone: "මව දුරකථන",
  mother_whatsapp: "මව WhatsApp",
  mother_job: "මව රැකියාව"
};

const STORAGE_KEY = "medhankara_dhamma_db_v2";
const SESSION_KEY = "medhankara_session_v2";

function defaultDB() {
  return {
    logoDataUrl: "",
    slideshowImages: [],
    users: [
      { username: "000000", password: "000000", role: "owner", display_name: "ප්‍රධාන පරිපාලක (හිමිකරු)", student_id: null },
      { username: "00SM000",  password: "0000",  role: "student", display_name: "K. A. SITHUM PERERA", student_id: "00SM000" }
    ],
    students: [
      {
        student_id: "00SM000",
        full_name_en: "K. A. SITHUM PERERA",
        name_initials: "කේ. ඒ. සිතුම් පෙරේරා",
        full_name_si: "කළුආරච්චිගේ සිතුම් පෙරේරා",
        dob: "2014-05-12",
        admission_date: "2020-01-15",
        base_year: 2026,
        start_grade: "6 ශ්‍රේණිය",
        current_grade: "6 ශ්‍රේණිය",
        address: "නො. 45, කනංකේ පාර, කනංකේ",
        day_school: "කනංකේ මහා විද්‍යාලය",
        father_name: "කේ. ඒ. සුනිල් පෙරේරා",
        father_phone: "0771234567",
        father_whatsapp: "0771234567",
        father_job: "ගුරු වෘත්තිය",
        mother_name: "එම්. ඩී. කුමාරි",
        mother_phone: "0719876543",
        mother_whatsapp: "0719876543",
        mother_job: "ගෘහණිය",
        photoDataUrl: ""
      }
    ],
    termDays: [],
    marks: [
      {
        student_id: "00SM000", year: 2026, grade: "6 ශ්‍රේණිය", term: "පළමු වාරය",
        days_attended: 11, offering_raw: 1200, academic_mark: 88,
        attendance_mark: 91.67, offering_mark: 100, total_300: 279.67, total_100: 93.22,
        teacher_note: "යහපත් කල්ක්‍රියාව", updated_at: new Date().toISOString()
      }
    ],
    trash: []
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDB();
    const parsed = Object.assign(defaultDB(), JSON.parse(raw));
    parsed.termDays = (parsed.termDays || [])
      .filter(d => Number(d.year) >= 2026)
      .map(d => ({
        ...d,
        year: Number(d.year),
        days_held: Number(d.days_held || 12),
        offering_days_held: d.offering_days_held != null ? Number(d.offering_days_held) : Number(d.days_held || 12)
      }));
    return parsed;
  } catch {
    return defaultDB();
  }
}

function saveDB(db) {
  const map = new Map();
  [...db.marks]
    .sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")))
    .forEach(m => {
      const k = `${m.student_id}||${m.year}||${m.term}`;
      if (!map.has(k)) map.set(k, m);
    });
  db.marks = Array.from(map.values());
  db.termDays = (db.termDays || []).filter(d => Number(d.year) >= 2026);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}
function setSession(user) { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }
function logout() { clearSession(); window.location.href = "index.html"; }

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
}

function logoHTML(db, size = 60) {
  const src = db.logoDataUrl || "logo.jpeg";
  return `<img src="${esc(src)}" class="logo-circle" style="width:${size}px;height:${size}px;" onerror="this.outerHTML='<div class=\\'logo-circle\\' style=\\'width:${size}px;height:${size}px;font-size:${Math.round(size*0.5)}px;\\'>☸</div>'" alt="Logo" />`;
}

function setFavicon(db) {
  const link = document.getElementById("appFavicon");
  if (!link) return;
  link.href = (db && db.logoDataUrl) ? db.logoDataUrl : "logo.jpeg";
}

function gradeOptions(selected) {
  return ALL_GRADES.map(g => `<option value="${esc(g)}" ${g === selected ? "selected" : ""}>${esc(g)}</option>`).join("");
}

function termOptions(selected) {
  return TERMS.map(t => `<option value="${esc(t)}" ${t === selected ? "selected" : ""}>${esc(t)}</option>`).join("");
}

function getDaysHeld(db, year, term) {
  const row = db.termDays.find(d => Number(d.year) === Number(year) && d.term === term);
  return row ? Number(row.days_held) : 12;
}

function getOfferingDaysHeld(db, year, term) {
  const row = db.termDays.find(d => Number(d.year) === Number(year) && d.term === term);
  if (!row) return 12;
  return row.offering_days_held != null && Number(row.offering_days_held) > 0
    ? Number(row.offering_days_held)
    : Number(row.days_held || 12);
}

function calcScores(daysAtt, offRaw, acaMark, daysHeld, offeringDaysHeld = daysHeld) {
  const dh = Number(daysHeld) > 0 ? Number(daysHeld) : 12;
  const odh = Number(offeringDaysHeld) > 0 ? Number(offeringDaysHeld) : dh;
  const att = Math.min(100, Math.max(0, +((Number(daysAtt || 0) / dh) * 100).toFixed(2)));
  const off = Math.min(100, Math.max(0, +(Number(offRaw || 0) / odh).toFixed(2)));
  const aca = Math.min(100, Math.max(0, +Number(acaMark || 0).toFixed(2)));
  const total_300 = +(att + off + aca).toFixed(2);
  const total_100 = +(total_300 / 3).toFixed(2);
  return { attendance_mark: att, offering_mark: off, academic_mark: aca, total_300, total_100 };
}

function getGradeForYear(student, targetYear) {
  const baseYear = Number(student.base_year || 2026);
  const startIdx = ALL_GRADES.indexOf(student.current_grade || student.start_grade || "1 ශ්‍රේණිය");
  if (startIdx < 0) return student.current_grade || "1 ශ්‍රේණිය";
  const diff = Number(targetYear) - baseYear;
  const nextIdx = Math.min(ALL_GRADES.length - 1, Math.max(0, startIdx + diff));
  return ALL_GRADES[nextIdx];
}

function getYearlySummary(db, studentId, year) {
  const yrMarks = db.marks.filter(m => m.student_id === studentId && Number(m.year) === Number(year));
  const t1 = yrMarks.find(m => m.term === "පළමු වාරය");
  const t2 = yrMarks.find(m => m.term === "දෙවන වාරය");
  const t3 = yrMarks.find(m => m.term === "තෙවන වාරය");
  const avg = +(((t1?.total_100 || 0) + (t2?.total_100 || 0) + (t3?.total_100 || 0)) / 3).toFixed(2);
  const totalDays = (t1?.days_attended || 0) + (t2?.days_attended || 0) + (t3?.days_attended || 0);
  const count = yrMarks.length;
  const attAvg = count ? +(yrMarks.reduce((s, m) => s + Number(m.attendance_mark || 0), 0) / count).toFixed(2) : 0;
  const offAvg = count ? +(yrMarks.reduce((s, m) => s + Number(m.offering_mark || 0), 0) / count).toFixed(2) : 0;
  const acaAvg = count ? +(yrMarks.reduce((s, m) => s + Number(m.academic_mark || 0), 0) / count).toFixed(2) : 0;
  return { year, t1, t2, t3, avg, totalDays, count, attAvg, offAvg, acaAvg };
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  return lines.slice(1).map(line => {
    const vals = line.split(",").map(v => v.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = vals[i] ?? "");
    return obj;
  });
}

async function readSpreadsheet(file) {
  if (file.name.toLowerCase().endsWith(".csv")) return parseCSV(await file.text());
  if (typeof XLSX === "undefined") throw new Error("Excel පුස්තකාලය පූරණය වී නැත. කරුණාකර CSV භාවිත කරන්න.");
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
  return rows.map(r => {
    const o = {};
    Object.keys(r).forEach(k => o[k.trim().toLowerCase()] = r[k]);
    return o;
  });
}

function downloadExcelTemplate(filename, sheetName, rows) {
  if (typeof XLSX === "undefined") return alert("Excel පුස්තකාලය පූරණය වී නැත.");
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}

function openPrintableHTML(title, subtitle, bodyHTML) {
  const html = `<!DOCTYPE html><html lang="si"><head><meta charset="UTF-8">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;700&display=swap">
    <style>
      body{font-family:'Noto Sans Sinhala',sans-serif;padding:24px;color:#111;}
      .hdr{text-align:center;border-bottom:3px solid #720e1e;padding-bottom:10px;margin-bottom:18px;}
      h2{margin:0;color:#720e1e;} table{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px;}
      th,td{border:1px solid #444;padding:7px 9px;text-align:left;} th{background:#720e1e;color:#fff;}
      .box{border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:14px;}
      @media print{.no-print{display:none;}}
    </style></head><body>
    <div class="no-print" style="text-align:right;margin-bottom:12px;">
      <button onclick="window.print()" style="padding:8px 16px;background:#720e1e;color:#fff;border:none;border-radius:6px;cursor:pointer;">PDF ලෙස සුරකින්න (Save as PDF)</button>
    </div>
    <div class="hdr"><h2>ශ්‍රී මේධංකර දහම් පාසල - කනංකේ</h2><h3>${esc(title)}</h3><p>${esc(subtitle)}</p></div>
    ${bodyHTML}</body></html>`;
  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
}

function exportSingleStudentPDF(db, student, year) {
  const yr = getYearlySummary(db, student.student_id, year);
  const allMarks = db.marks.filter(m => m.student_id === student.student_id && Number(m.year) === Number(year));
  const gradeInYear = getGradeForYear(student, year);
  const body = `
    <div class="box">
      <p><b>ශිෂ්‍ය අංකය:</b> ${esc(student.student_id)} &nbsp;|&nbsp; <b>ශ්‍රේණිය (${year}):</b> ${esc(gradeInYear)}</p>
      <p><b>සම්පූර්ණ නම (ඉංග්‍රීසි):</b> ${esc(student.full_name_en)}</p>
      <p><b>මුලකුරු සමඟ නම:</b> ${esc(student.name_initials)}</p>
      <p><b>පාසල:</b> ${esc(student.day_school)} &nbsp;|&nbsp; <b>ලිපිනය:</b> ${esc(student.address)}</p>
    </div>
    <div class="box">
      <h4 style="margin:0 0 6px;color:#720e1e;">වාර්ෂික සාරාංශය (${year})</h4>
      <table>
        <thead><tr><th>1 වාරය (100)</th><th>2 වාරය (100)</th><th>3 වාරය (100)</th><th>මුළු පැමිණි දින</th><th>වාර්ෂික සාමාන්‍යය</th></tr></thead>
        <tbody><tr><td>${yr.t1?.total_100 ?? "-"}</td><td>${yr.t2?.total_100 ?? "-"}</td><td>${yr.t3?.total_100 ?? "-"}</td><td>${yr.totalDays}</td><td><b>${yr.avg}</b></td></tr></tbody>
      </table>
    </div>
    <div class="box">
      <h4 style="margin:0 0 6px;color:#720e1e;">වාර ලකුණු විස්තරය</h4>
      <table>
        <thead><tr><th>වාරය</th><th>පැමිණි දින</th><th>පැමිණීම (100)</th><th>පූජා (100)</th><th>අධ්‍යයන (100)</th><th>මුළු (100)</th><th>සටහන</th></tr></thead>
        <tbody>${allMarks.map(m => `<tr><td>${esc(m.term)}</td><td>${m.days_attended}</td><td>${m.attendance_mark}</td><td>${m.offering_mark}</td><td>${m.academic_mark}</td><td><b>${m.total_100}</b></td><td>${esc(m.teacher_note)}</td></tr>`).join("") || `<tr><td colspan="7">ලකුණු වාර්තා නොමැත</td></tr>`}</tbody>
      </table>
    </div>`;
  openPrintableHTML("ශිෂ්‍ය ප්‍රගති වාර්තාව", `${student.student_id} - ${student.full_name_en} (${year})`, body);
}