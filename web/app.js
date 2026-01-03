// web/app.js
const EMAILS = window.PHISHBOX_EMAILS;

// >>> HIER anpassen, wenn du die API woanders hostest:
const API_BASE = "http://localhost:8080";

function qs(sel){ return document.querySelector(sel); }
function qsa(sel){ return Array.from(document.querySelectorAll(sel)); }

function calcCorrect(email, classification){
  const userPhish = classification === "phish";
  return userPhish === !!email.isPhish;
}

async function apiGet(path){
  const r = await fetch(`${API_BASE}${path}`);
  const j = await r.json();
  if(!j.ok) throw new Error(j.error || "API error");
  return j;
}

async function apiPost(path, body){
  const r = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify(body)
  });
  const j = await r.json();
  if(!j.ok) throw new Error(j.error || "API error");
  return j;
}

// Results aus DB in map { [emailId]: {classification, correct, ts} }
async function loadResultsFromDb(username){
  const j = await apiGet(`/api/user-results?username=${encodeURIComponent(username)}`);
  const map = {};
  for(const a of j.answers){
    map[a.email_id] = {
      classification: a.classification,
      correct: a.correct,
      ts: a.answered_at
    };
  }
  return map;
}

async function seedEmailsToDb(){
  // idempotent upsert
  await apiPost("/api/seed-emails", {
    emails: EMAILS.map(e => ({
      id: e.id,
      subject: e.subject,
      isPhish: e.isPhish,
      tactics: e.tactics || []
    }))
  });
}

/* ---------------- USER APP ---------------- */
function initUserApp(){
  const loginCard = qs("#loginCard");
  const appGrid = qs("#appGrid");
  const userLabel = qs("#userLabel");
  const apiStatus = qs("#apiStatus");

  const usernameInput = qs("#usernameInput");
  const loginBtn = qs("#loginBtn");
  const logoutBtn = qs("#logoutBtn");

  const inboxList = qs("#inboxList");
  const progressPill = qs("#progressPill");
  const searchInput = qs("#searchInput");
  const filterSelect = qs("#filterSelect");

  const emptyState = qs("#emptyState");
  const mailView = qs("#mailView");
  const mailSenderName = qs("#mailSenderName");
  const mailSenderEmail = qs("#mailSenderEmail");
  const mailSubject = qs("#mailSubject");
  const mailBody = qs("#mailBody");

  const classificationSelect = qs("#classificationSelect");
  const saveBtn = qs("#saveBtn");
  const feedback = qs("#feedback");

  if(!loginCard) return; // not on index page

  let currentUser = "";
  let currentEmailId = null;
  let cachedResults = {}; // lokale Cache-Map, Quelle bleibt DB

  function setLoggedInUI(isIn){
    loginCard.hidden = isIn;
    appGrid.hidden = !isIn;
    if(isIn) userLabel.textContent = currentUser;
  }

  async function refreshResults(){
    cachedResults = await loadResultsFromDb(currentUser);
  }

  async function renderInbox(){
    const answeredCount = Object.keys(cachedResults).length;
    progressPill.textContent = `${answeredCount}/${EMAILS.length} beantwortet`;

    const q = (searchInput.value || "").trim().toLowerCase();
    const filter = filterSelect.value || "all";

    const rows = EMAILS
      .filter(e => {
        if(!q) return true;
        return (e.subject + " " + e.senderName + " " + e.senderEmail).toLowerCase().includes(q);
      })
      .filter(e => {
        const has = !!cachedResults[e.id];
        if(filter === "answered") return has;
        if(filter === "unanswered") return !has;
        return true;
      })
      .map(e => {
        const r = cachedResults[e.id];

        const badge = !r
          ? `<span class="badge new">Neu</span>`
          : (r.correct ? `<span class="badge ok">Beantwortet ✓</span>` : `<span class="badge bad">Beantwortet ✗</span>`);

        const small = r
          ? `<div class="tiny muted" style="margin-top:6px;">Dein Label: <b>${r.classification === "phish" ? "Phishing" : "Echt"}</b></div>`
          : "";

        return `
          <div class="item" data-id="${e.id}">
            <div class="left">
              <div class="subject">${e.subject}</div>
              <div class="meta">${e.senderName} &lt;${e.senderEmail}&gt; · ${e.preview}</div>
            </div>
            <div class="right" style="text-align:right;">
              ${badge}
              ${small}
            </div>
          </div>
        `;
      }).join("");

    inboxList.innerHTML = rows || `<div class="muted tiny">Keine Mails gefunden.</div>`;
    qsa(".item").forEach(el => el.addEventListener("click", () => openMail(Number(el.dataset.id))));
  }

  function showFeedback(email, r){
    const truth = email.isPhish ? "Phishing" : "Echt";
    const your = r.classification === "phish" ? "Phishing" : "Echt";
    const ok = !!r.correct;

    feedback.hidden = false;
    feedback.className = `feedback ${ok ? "ok" : "bad"}`;
    feedback.innerHTML = `
      <div style="font-weight:900; margin-bottom:6px;">
        ${ok ? "✅ Korrekt!" : "❌ Nicht korrekt."}
      </div>
      <div class="tiny" style="margin-bottom:10px;">
        Deine Entscheidung: <b>${your}</b>
        <span class="muted">· Ground Truth: <b>${truth}</b></span>
      </div>
      <div style="margin-bottom:8px;"><b>Warum?</b> ${email.explanation}</div>
      <div><b>Indikatoren</b></div>
      <ul style="margin:8px 0 0 18px;">
        ${email.indicators.map(x => `<li>${x}</li>`).join("")}
      </ul>
      <div class="tiny muted" style="margin-top:10px;">
        Taktiken: ${email.tactics.map(t => `<span class="pill" style="display:inline-block;margin-right:6px;">${t}</span>`).join("")}
      </div>
    `;
  }

  function openMail(id){
    currentEmailId = id;
    const email = EMAILS.find(x => x.id === id);
    if(!email) return;

    emptyState.hidden = true;
    mailView.hidden = false;

    mailSenderName.textContent = email.senderName;
    mailSenderEmail.textContent = `<${email.senderEmail}>`;
    mailSubject.textContent = email.subject;
    mailBody.innerHTML = email.bodyHtml;

    const r = cachedResults[id];
    classificationSelect.value = r?.classification || "real";

    if(r) showFeedback(email, r);
    else {
      feedback.hidden = true;
      feedback.className = "feedback";
      feedback.innerHTML = "";
    }

    if(window.matchMedia("(max-width: 980px)").matches){
      setTimeout(() => qs("#mailCard")?.scrollIntoView({behavior:"smooth", block:"start"}), 50);
    }
  }

  async function saveAnswer(){
    if(!currentEmailId) return;
    const email = EMAILS.find(x => x.id === currentEmailId);
    if(!email) return;

    const classification = (classificationSelect.value || "real").toLowerCase();

    // DB schreibt correct serverseitig (truth kommt aus phishbox_emails)
    await apiPost("/api/answer", {
      username: currentUser,
      emailId: currentEmailId,
      classification
    });

    await refreshResults();
    await renderInbox();

    const r = cachedResults[currentEmailId];
    if(r) showFeedback(email, r);
  }

  async function checkApi(){
    try {
      const j = await apiGet("/api/health");
      if(apiStatus) apiStatus.textContent = `API OK · ${j.now}`;
    } catch (e) {
      if(apiStatus) apiStatus.textContent = `API NICHT erreichbar: ${String(e.message || e)}`;
    }
  }

  loginBtn?.addEventListener("click", async () => {
    const u = (usernameInput.value || "").trim();
    if(!u) return;

    currentUser = u;
    setLoggedInUI(true);

    try {
      await seedEmailsToDb();
      await refreshResults();
      await renderInbox();
    } catch (e) {
      alert("Fehler: API/DB nicht erreichbar oder Seed fehlgeschlagen:\n" + (e.message || e));
    }
  });

  logoutBtn?.addEventListener("click", () => {
    currentUser = "";
    currentEmailId = null;
    cachedResults = {};
    setLoggedInUI(false);
    usernameInput.value = "";
    emptyState.hidden = false;
    mailView.hidden = true;
  });

  saveBtn?.addEventListener("click", saveAnswer);
  searchInput?.addEventListener("input", () => renderInbox());
  filterSelect?.addEventListener("change", () => renderInbox());

  checkApi();
}

/* ---------------- ADMIN APP ---------------- */
function initAdminApp(){
  const statUsers = qs("#statUsers");
  const statAnswers = qs("#statAnswers");
  const statAcc = qs("#statAcc");

  const tpEl = qs("#tp"), fnEl = qs("#fn"), tnEl = qs("#tn"), fpEl = qs("#fp");
  const usersTableBody = qs("#usersTable tbody");
  const mailsTableBody = qs("#mailsTable tbody");
  const apiStatus = qs("#apiStatus");

  if(!statUsers) return; // not on admin page

  async function checkApi(){
    try {
      const j = await apiGet("/api/health");
      if(apiStatus) apiStatus.textContent = `API OK · ${j.now}`;
    } catch (e) {
      if(apiStatus) apiStatus.textContent = `API NICHT erreichbar: ${String(e.message || e)}`;
    }
  }

  async function render(){
    // confusion
    const c = await apiGet("/api/admin/confusion");
    tpEl.textContent = String(c.tp);
    fnEl.textContent = String(c.fn);
    tnEl.textContent = String(c.tn);
    fpEl.textContent = String(c.fp);

    const totalAnswers = c.tp + c.fn + c.tn + c.fp;
    const totalCorrect = c.tp + c.tn;
    const acc = totalAnswers ? (totalCorrect / totalAnswers) * 100 : 0;

    statAnswers.textContent = String(totalAnswers);
    statAcc.textContent = `${acc.toFixed(1)}%`;

    // users
    const us = await apiGet("/api/admin/user-stats");
    statUsers.textContent = String(us.rows.length);

    usersTableBody.innerHTML = us.rows.map(r => `
      <tr>
        <td><b>${r.username}</b></td>
        <td>${r.answered}</td>
        <td>${r.correct}</td>
        <td>${r.accuracy.toFixed(1)}%</td>
      </tr>
    `).join("") || `<tr><td colspan="4" class="muted">Noch keine Daten.</td></tr>`;

    // email difficulty
    const es = await apiGet("/api/admin/email-stats");
    mailsTableBody.innerHTML = es.rows.map(r => `
      <tr>
        <td>${r.id}</td>
        <td style="min-width:320px;"><b>${r.subject}</b></td>
        <td>${r.isPhish ? '<span class="badge bad">Phish</span>' : '<span class="badge ok">Echt</span>'}</td>
        <td>${r.answered}</td>
        <td>${r.answered ? r.accuracy.toFixed(1)+'%' : '<span class="muted">–</span>'}</td>
        <td class="muted tiny">${(r.tactics || []).join(", ")}</td>
      </tr>
    `).join("");
  }

  checkApi();
  render().catch(e => alert("Admin-Fehler: " + (e.message || e)));
}

/* ---------------- BOOT ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  initUserApp();
  initAdminApp();
});
