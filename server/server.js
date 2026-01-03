import express from "express";
import cors from "cors";
import pg from "pg";

const { Pool } = pg;

const app = express();
app.use(cors()); // später im Deploy besser einschränken (nur deine Domain)
app.use(express.json());

// Connection-String (wie von dir angegeben)
const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@72.60.214.137:60003/denki_mp2";

// Wenn deine DB SSL erfordert, dann Pool so erstellen:
// const pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

const pool = new Pool({ connectionString: DATABASE_URL });

async function q(text, params = []) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}

async function getOrCreateUser(username) {
  const u = String(username || "").trim();
  if (!u) throw new Error("username required");

  const r = await q(
    `
    INSERT INTO phishbox_users (username)
    VALUES ($1)
    ON CONFLICT (username) DO UPDATE SET username = EXCLUDED.username
    RETURNING id, username
  `,
    [u]
  );
  return r.rows[0];
}

// ---------- Health ----------
app.get("/api/health", async (req, res) => {
  try {
    const r = await q("SELECT NOW() AS now");
    res.json({ ok: true, now: r.rows[0].now });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- Seed Emails (Upsert) ----------
app.post("/api/seed-emails", async (req, res) => {
  const emails = req.body?.emails;
  if (!Array.isArray(emails) || emails.length < 1) {
    return res.status(400).json({ ok: false, error: "emails array missing" });
  }

  try {
    const values = [];
    const placeholders = [];
    let i = 1;

    for (const e of emails) {
      const id = Number(e.id);
      const subject = String(e.subject || "");
      const isPhish = !!e.isPhish;
      const tactics = Array.isArray(e.tactics) ? e.tactics : [];
      if (!id || !subject) continue;

      values.push(id, subject, isPhish, tactics);
      placeholders.push(`($${i++}, $${i++}, $${i++}, $${i++})`);
    }

    if (placeholders.length === 0) {
      return res.status(400).json({ ok: false, error: "no valid emails to seed" });
    }

    await q(
      `
      INSERT INTO phishbox_emails (id, subject, is_phish, tactics)
      VALUES ${placeholders.join(",")}
      ON CONFLICT (id) DO UPDATE
      SET subject = EXCLUDED.subject,
          is_phish = EXCLUDED.is_phish,
          tactics = EXCLUDED.tactics
    `,
      values
    );

    res.json({ ok: true, upserted: placeholders.length });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- Submit Answer ----------
app.post("/api/answer", async (req, res) => {
  const { username, emailId, classification } = req.body || {};
  if (!username || !emailId || !classification) {
    return res
      .status(400)
      .json({ ok: false, error: "username, emailId, classification required" });
  }
  if (!["real", "phish"].includes(classification)) {
    return res
      .status(400)
      .json({ ok: false, error: "classification must be 'real' or 'phish'" });
  }

  try {
    const user = await getOrCreateUser(username);

    const er = await q(`SELECT id, is_phish FROM phishbox_emails WHERE id = $1`, [
      Number(emailId),
    ]);
    if (er.rowCount === 0) {
      return res.status(400).json({ ok: false, error: "unknown emailId (seed first)" });
    }

    const isPhish = !!er.rows[0].is_phish;
    const userPhish = classification === "phish";
    const correct = userPhish === isPhish;

    await q(
      `
      INSERT INTO phishbox_answers (user_id, email_id, classification, correct)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, email_id) DO UPDATE
      SET classification = EXCLUDED.classification,
          correct = EXCLUDED.correct,
          answered_at = NOW()
    `,
      [user.id, Number(emailId), classification, correct]
    );

    res.json({ ok: true, correct });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- User Results ----------
app.get("/api/user-results", async (req, res) => {
  const username = String(req.query.username || "").trim();
  if (!username) return res.status(400).json({ ok: false, error: "username required" });

  try {
    const ur = await q(`SELECT id FROM phishbox_users WHERE username = $1`, [username]);
    if (ur.rowCount === 0) return res.json({ ok: true, answers: [] });

    const userId = ur.rows[0].id;
    const r = await q(
      `
      SELECT email_id, classification, correct, answered_at
      FROM phishbox_answers
      WHERE user_id = $1
      ORDER BY email_id ASC
    `,
      [userId]
    );

    res.json({ ok: true, answers: r.rows });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- Admin: per-user stats ----------
app.get("/api/admin/user-stats", async (req, res) => {
  try {
    const r = await q(`
      SELECT
        u.username,
        COUNT(a.*) AS answered,
        SUM(CASE WHEN a.correct THEN 1 ELSE 0 END) AS correct
      FROM phishbox_users u
      LEFT JOIN phishbox_answers a ON a.user_id = u.id
      GROUP BY u.username
      ORDER BY u.username ASC
    `);

    const rows = r.rows.map((x) => {
      const answered = Number(x.answered);
      const correct = Number(x.correct || 0);
      const accuracy = answered ? (correct / answered) * 100 : 0;
      return { username: x.username, answered, correct, accuracy };
    });

    res.json({ ok: true, rows });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- Admin: per-email stats ----------
app.get("/api/admin/email-stats", async (req, res) => {
  try {
    const r = await q(`
      SELECT
        e.id,
        e.subject,
        e.is_phish,
        e.tactics,
        COUNT(a.*) AS answered,
        SUM(CASE WHEN a.correct THEN 1 ELSE 0 END) AS correct
      FROM phishbox_emails e
      LEFT JOIN phishbox_answers a ON a.email_id = e.id
      GROUP BY e.id, e.subject, e.is_phish, e.tactics
      ORDER BY e.id ASC
    `);

    const rows = r.rows
      .map((x) => {
        const answered = Number(x.answered);
        const correct = Number(x.correct || 0);
        const accuracy = answered ? (correct / answered) * 100 : 0;
        return {
          id: Number(x.id),
          subject: x.subject,
          isPhish: !!x.is_phish,
          tactics: x.tactics || [],
          answered,
          accuracy,
        };
      })
      .sort((a, b) => a.accuracy - b.accuracy); // schwierigste zuerst

    res.json({ ok: true, rows });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// ---------- Admin: confusion matrix ----------
app.get("/api/admin/confusion", async (req, res) => {
  try {
    const r = await q(`
      SELECT
        SUM(CASE WHEN e.is_phish AND a.classification='phish' THEN 1 ELSE 0 END) AS tp,
        SUM(CASE WHEN e.is_phish AND a.classification='real'  THEN 1 ELSE 0 END) AS fn,
        SUM(CASE WHEN NOT e.is_phish AND a.classification='real'  THEN 1 ELSE 0 END) AS tn,
        SUM(CASE WHEN NOT e.is_phish AND a.classification='phish' THEN 1 ELSE 0 END) AS fp
      FROM phishbox_answers a
      JOIN phishbox_emails e ON e.id = a.email_id
    `);

    const row = r.rows[0] || { tp: 0, fn: 0, tn: 0, fp: 0 };
    res.json({
      ok: true,
      tp: Number(row.tp || 0),
      fn: Number(row.fn || 0),
      tn: Number(row.tn || 0),
      fp: Number(row.fp || 0),
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`PhishBox API running on http://localhost:${PORT}`));
