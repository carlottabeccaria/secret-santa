const MAX = 3;

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return json_(carica()); }
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  return json_(indovina(d.io, d.chi));
}

function leggi_() {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('stato') || '{}');
}

function vista_(stato) {
  const classifica = Object.keys(stato)
    .map(n => ({ nome: n, tentativi: stato[n].t, ok: stato[n].ok }))
    .sort((a, b) => (b.ok - a.ok) || (a.tentativi - b.tentativi));
  return { nomi: Object.keys(COPPIE).sort(), max: MAX, classifica: classifica };
}

function carica() { return vista_(leggi_()); }

function indovina(io, chi) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!Object.keys(COPPIE).includes(io) || !Object.keys(COPPIE).includes(chi)) throw new Error('Nome non valido');
    const stato = leggi_();
    const p = stato[io] || { t: 0, ok: false };
    let msg;
    if (p.ok) msg = 'Hai già indovinato!';
    else if (p.t >= MAX) msg = 'Hai finito i tentativi.';
    else {
      p.t++;
      p.ok = COPPIE[io] === chi;
      stato[io] = p;
      PropertiesService.getScriptProperties().setProperty('stato', JSON.stringify(stato));
      msg = p.ok ? '🎉 Indovinato!' : '❌ No. Tentativi rimasti: ' + (MAX - p.t);
    }
    return Object.assign(vista_(stato), { msg: msg });
  } finally {
    lock.releaseLock();
  }
}

// Eseguila dall'editor per azzerare tutto dopo le prove
function azzera() { PropertiesService.getScriptProperties().deleteProperty('stato'); }
