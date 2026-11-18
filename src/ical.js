export function parseIcalDate(val) {
  if (/^\d{8}$/.test(val)) {
    const y = val.slice(0,4), m = val.slice(4,6), d = val.slice(6,8);
    return new Date(`${y}-${m}-${d}T00:00:00`).toISOString();
  }
  const m = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/);
  if (m) {
    return new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`).toISOString();
  }
  return new Date(val).toISOString();
}

export function parseIcal(text) {
  const lines = text.split(/\r?\n/);
  const events = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === 'BEGIN:VEVENT') { cur = {}; continue; }
    if (line === 'END:VEVENT') { if (cur) events.push(cur); cur = null; continue; }
    if (!cur) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).split(';')[0].toUpperCase();
    const val = line.slice(idx + 1);
    if (key === 'UID') cur.uid = val;
    else if (key === 'SUMMARY') cur.summary = val;
    else if (key === 'DTSTART') cur.start = parseIcalDate(val);
  }
  return events;
}