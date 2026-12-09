// Siva's Kids Mega Talent Hunt 2027 - registration backend (Supabase Edge Function "register").
// One public endpoint with these actions: register (default), payment, status, admin, approve, reject.
// The database tables have RLS on and no public grants, so this function (service role) is the only way in.
//
// Flow: the parent registers, pays by the academy's PhonePe QR or number and sends the UTR. Nothing is mailed
// and no registration number is shown until the admin taps Approve (after seeing the money in PhonePe).
// That one tap marks the entry Paid and, at the same time, mails the details to the academy, mails the entry
// pass to the parent and drops the token into the admin box.
import { createClient } from "npm:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const DEADLINE = Date.parse("2026-12-25T23:59:59+05:30");
const FEE = 500;
const CAT_NAMES: Record<string, string> = {
  "dance": "Dance", "drawing": "Drawing", "singing": "Singing", "karate": "Karate", "silambam": "Silambam",
  "story-telling": "Story Telling", "skating": "Skating", "clay-moulding": "Clay Moulding",
  "mono-action": "Mono Action (Drama)", "fancy-dress": "Fancy Dress",
};
const PROOF_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const ALLOWED_ORIGINS = [
  "https://kids-talent-hunt-2027.vercel.app",
  "https://dhanoxstudios-byte.github.io",
  "http://localhost:8080",
  "http://localhost:5180",
  "http://192.168.1.2:8080",
];
const SITE = "https://kids-talent-hunt-2027.vercel.app";

// The academy's details mail goes here.
const NOTIFY_EMAIL = "sivaprasad120.dance@gmail.com";
const PAID = "Paid", PENDING = "Pending approval", AWAITING = "Awaiting payment";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

function cors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Vary": "Origin",
  };
}

Deno.serve(async (req) => {
  const headers = { ...cors(req), "Content-Type": "application/json" };
  const reply = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ ok: false, error: "method" }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 8_000_000) return reply({ ok: false, error: "invalid" }, 413);
    const data = JSON.parse(raw);
    switch (data?.action) {
      case "payment": return reply(await payment(data));
      case "status": return reply(await status(data));
      case "admin": return reply(await admin(data));
      case "approve": return reply(await approve(data));
      case "reject": return reply(await reject(data));
      default: return reply(await register(data));
    }
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server" }, 500);
  }
});

// ---------- mail ----------
// Sent from the academy's Gmail with an app password (Supabase > Edge Functions > Secrets:
// GMAIL_USER and GMAIL_APP_PASSWORD). Read at call time, so adding the secrets needs no redeploy.
// A mail failure is logged and reported back to the admin page; it never undoes the approval.
async function sendMail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  const user = Deno.env.get("GMAIL_USER"), pass = Deno.env.get("GMAIL_APP_PASSWORD");
  if (!user || !pass) { console.error("mail: GMAIL_USER / GMAIL_APP_PASSWORD not set"); return false; }
  const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
  try {
    await client.send({ from: `Siva's Kids Mega Talent Hunt <${user}>`, to, subject, content: text, ...(html ? { html } : {}) });
    return true;
  } catch (err) {
    console.error("mail", to, err);
    return false;
  } finally {
    try { await client.close(); } catch { /* already closed */ }
  }
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

function ticketHtml(r: any) {
  const row = (k: string, v: string) => `<tr><td style="padding:6px 12px 6px 0;color:#7a6a55;font-size:13px">${k}</td><td style="padding:6px 0;font-size:15px;color:#1c140c"><b>${v}</b></td></tr>`;
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:2px solid #d9b77a;border-radius:14px;overflow:hidden">
  <div style="background:#1c140c;color:#f0cf88;padding:18px 22px">
    <div style="font-size:12px;letter-spacing:3px">ENTRY PASS</div>
    <div style="font-size:22px;font-weight:bold;margin-top:4px">Siva's Kids Mega Talent Hunt 2027</div>
  </div>
  <div style="padding:18px 22px;background:#fffaf1">
    <div style="font-size:13px;color:#7a6a55">Registration no</div>
    <div style="font-size:40px;font-weight:bold;color:#b0161c;letter-spacing:2px">${esc(r.reg_no)}</div>
    <table style="border-collapse:collapse;margin-top:10px">
      ${row("Participant", esc(r.student_name))}
      ${row("Age group", `${esc(r.age_group)} · ${esc(r.age)} years`)}
      ${row("Class", esc(r.class) + (r.section ? " · " + esc(r.section) : ""))}
      ${row("School", esc(r.school))}
      ${row("Talents", esc(r.categories.join(", ")))}
      ${row("Parent", `${esc(r.parent)} · ${esc(r.mobile)}`)}
      ${row("Fee paid", `Rs. ${esc(r.total_fee)} · UTR ${esc(r.utr)}`)}
      ${row("Competition", "Sunday, 31 January 2027 · Rajampet")}
    </table>
    <p style="margin:16px 0 0;font-size:14px;color:#1c140c">Show this pass (on your phone or printed) at the registration desk.</p>
    <p style="margin:8px 0 0;font-size:13px;color:#7a6a55">Siva Dance Academy, Rajampet · Program Director 99122 67182 · Program Organizer 95427 03316<br>${SITE}</p>
  </div></div>`;
}

function detailLines(r: any) {
  return [
    `Registration no: ${r.reg_no}`, `Student: ${r.student_name}`,
    `Class: ${r.class}${r.section ? " (" + r.section + ")" : ""}`,
    `Date of birth: ${r.dob} (age ${r.age} on 31 Jan 2027, ${r.age_group})`, `School: ${r.school}`,
    `Categories: ${r.categories.join(", ")}`, `Fee paid: Rs. ${r.total_fee}`, `UTR: ${r.utr}`,
    `Parent: ${r.parent}`, `Mobile: ${r.mobile}`, `Email: ${r.parent_email || "-"}`, `Address: ${r.address}`,
  ];
}

// ---------- register ----------
const text = (v: unknown, min: number, max: number) => typeof v === "string" && v.trim().length >= min && v.length <= max;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// age on 31 Jan 2027, compared as plain calendar dates
export function ageOn(dob: string): number | null {
  const p = String(dob).split("-").map(Number);
  if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
  let a = 2027 - p[0];
  if (1 < p[1] || (1 === p[1] && 31 < p[2])) a--;
  return a;
}

function validate(d: any, now: number): true | string {
  if (!d || typeof d !== "object") return "invalid";
  if (now > DEADLINE) return "closed";
  if (d.website) return "invalid"; // honeypot
  if (!text(d.name, 2, 80) || !text(d.cls, 1, 30) || !text(d.school, 2, 120) || !text(d.parent, 2, 80) || !text(d.address, 5, 300)) return "invalid";
  if (d.section && !text(d.section, 0, 10)) return "invalid";
  if (!/^[6-9]\d{9}$/.test(String(d.mobile))) return "invalid";
  if (d.email && (!EMAIL_RE.test(String(d.email)) || String(d.email).length > 120)) return "invalid";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.dob))) return "invalid";
  const age = ageOn(d.dob);
  if (age === null || age < 3 || age > 13) return "age";
  if (!Array.isArray(d.cats) || !d.cats.length || d.cats.length > 10) return "invalid";
  for (let i = 0; i < d.cats.length; i++) if (!CAT_NAMES[d.cats[i]] || d.cats.indexOf(d.cats[i]) !== i) return "invalid";
  return true;
}

async function register(d: any) {
  const check = validate(d, Date.now());
  if (check !== true) return { ok: false, error: check };
  const name = d.name.trim(), mobile = String(d.mobile);

  // at most 5 registrations from one mobile number in 10 minutes
  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const recent = await db.from("registrations").select("id", { count: "exact", head: true }).eq("mobile", mobile).gte("created_at", since);
  if (recent.error) throw recent.error;
  if ((recent.count ?? 0) >= 5) return { ok: false, error: "rate" };

  // same child (name + date of birth) already PAID in any of these categories. Unpaid tries do not block a new one.
  const same = await db.from("registrations").select("categories")
    .ilike("student_name", name.replace(/[\\%_]/g, (c: string) => "\\" + c)).eq("dob", d.dob).eq("payment_status", PAID);
  if (same.error) throw same.error;
  const taken = new Set(same.data.flatMap((r: any) => r.categories));
  const dup = d.cats.filter((c: string) => taken.has(CAT_NAMES[c]));
  if (dup.length) return { ok: false, error: "duplicate", cats: dup };

  const age = ageOn(d.dob)!;
  const row = {
    student_name: name, class: d.cls.trim(), section: d.section ? String(d.section).trim() : null, dob: d.dob, age,
    age_group: age <= 8 ? "Junior" : "Senior", school: d.school.trim(), categories: d.cats.map((c: string) => CAT_NAMES[c]),
    total_fee: d.cats.length * FEE, parent: d.parent.trim(), mobile, address: d.address.trim(),
    parent_email: d.email ? String(d.email).trim().toLowerCase() : null,
  };
  // random unique 4-digit number; the unique index catches a clash and we pick again.
  // The number is kept private until the payment is approved.
  for (let tries = 0; tries < 30; tries++) {
    const reg_no = 1000 + Math.floor(Math.random() * 9000);
    const ins = await db.from("registrations").insert({ ...row, reg_no }).select("id").single();
    if (!ins.error) return { ok: true, code: "SKMTH27-" + String(ins.data.id).padStart(4, "0") };
    if (ins.error.code !== "23505") throw ins.error;
  }
  throw new Error("no free registration number");
}

// code + mobile must match, so nobody can read or change another child's entry
async function findEntry(d: any, cols: string) {
  const m = /^SKMTH27-(\d{4,})$/.exec(String(d.code));
  if (!m || !/^[6-9]\d{9}$/.test(String(d.mobile))) return null;
  const found = await db.from("registrations").select("mobile, " + cols).eq("id", Number(m[1])).maybeSingle();
  if (found.error) throw found.error;
  return found.data && (found.data as any).mobile === d.mobile ? found.data as any : null;
}

// ---------- payment: parent sends the 12-digit UTR and, optionally, a screenshot ----------
async function payment(d: any) {
  if (!/^\d{12}$/.test(String(d.utr))) return { ok: false, error: "invalid" };
  const f = await findEntry(d, "id, reg_no, payment_status");
  if (!f) return { ok: false, error: "notfound" };
  if (f.payment_status === PAID) return { ok: true, status: "paid" };

  const used = await db.from("registrations").select("id").eq("utr", d.utr).neq("id", f.id).limit(1);
  if (used.error) throw used.error;
  if (used.data.length) return { ok: false, error: "utrused" };

  let proofPath: string | null = null;
  if (d.proof && typeof d.proof === "object") {
    const ext = PROOF_TYPES[d.proof.type];
    if (!ext || typeof d.proof.data !== "string") return { ok: false, error: "proof" };
    const bytes = Uint8Array.from(atob(d.proof.data), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return { ok: false, error: "proof" };
    proofPath = `${f.reg_no}/${Date.now()}.${ext}`;
    const up = await db.storage.from("payment-proofs").upload(proofPath, bytes, { contentType: d.proof.type, upsert: false });
    if (up.error) throw up.error;
  }

  const upd = await db.from("registrations").update({
    utr: d.utr, utr_at: new Date().toISOString(), payment_status: PENDING, notes: null,
    ...(proofPath ? { payment_proof: proofPath } : {}),
  }).eq("id", f.id);
  if (upd.error) {
    if (upd.error.code === "23505") return { ok: false, error: "utrused" };
    throw upd.error;
  }
  return { ok: true, status: "pending" };
}

// ---------- status: the parent's page asks until the payment is approved ----------
async function status(d: any) {
  const f = await findEntry(d, "reg_no, payment_status, utr, notes");
  if (!f) return { ok: false, error: "notfound" };
  if (f.payment_status === PAID) return { ok: true, status: "paid", no: f.reg_no, utr: f.utr };
  if (f.utr) return { ok: true, status: "pending" };
  if (f.notes) return { ok: true, status: "rejected", reason: f.notes }; // the admin found no money for the last UTR
  return { ok: true, status: "awaiting" };
}

// ---------- admin ----------
async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function adminOk(d: any) {
  const cfg = await db.from("app_config").select("key, value").in("key", ["admin_key_sha256", "admin_fail"]);
  if (cfg.error) throw cfg.error;
  const get = (k: string) => cfg.data.find((r: any) => r.key === k)?.value;
  const hash = get("admin_key_sha256");
  const [failsStr, sinceStr] = String(get("admin_fail") ?? "0|0").split("|");
  let fails = Number(failsStr) || 0;
  if (Date.now() - (Number(sinceStr) || 0) > 10 * 60_000) fails = 0; // the lock lasts 10 minutes
  const good = hash && typeof d.key === "string" && d.key.length <= 200 && (await sha256(d.key)) === hash;
  if (!good && fails < 10) await db.from("app_config").upsert({ key: "admin_fail", value: `${fails + 1}|${fails ? sinceStr : Date.now()}` });
  return Boolean(good) && fails < 10;
}

async function admin(d: any) {
  if (!(await adminOk(d))) return { ok: false, error: "denied" };
  // a paper drops into the box only once the payment is approved
  const paid = await db.from("registrations")
    .select("reg_no, student_name, created_at, utr_at, class, section, dob, age, age_group, school, categories, total_fee, parent, mobile, parent_email, address, utr")
    .eq("payment_status", PAID).order("id");
  if (paid.error) throw paid.error;
  const pend = await db.from("registrations")
    .select("id, student_name, categories, total_fee, parent, mobile, utr, utr_at, payment_proof")
    .eq("payment_status", PENDING).order("utr_at");
  if (pend.error) throw pend.error;
  const pending = [];
  for (const r of pend.data as any[]) {
    let proof = "";
    if (r.payment_proof) {
      const link = await db.storage.from("payment-proofs").createSignedUrl(r.payment_proof, 3600);
      proof = link.data?.signedUrl ?? "";
    }
    pending.push({ id: r.id, name: r.student_name, cats: r.categories, fee: r.total_fee, parent: r.parent, mobile: r.mobile, utr: r.utr, at: Date.parse(r.utr_at), proof });
  }
  return {
    ok: true,
    list: (paid.data as any[]).map((r) => ({
      no: r.reg_no, name: r.student_name, at: Date.parse(r.utr_at ?? r.created_at),
      d: { cls: r.class, section: r.section, dob: r.dob, age: r.age, group: r.age_group, school: r.school, cats: r.categories, fee: r.total_fee,
        parent: r.parent, mobile: r.mobile, email: r.parent_email, address: r.address, utr: r.utr },
    })),
    pending,
  };
}

// one tap: Paid + details mail to the academy + entry pass mail to the parent + token in the box, together
async function approve(d: any) {
  if (!(await adminOk(d))) return { ok: false, error: "denied" };
  const id = Number(d.id);
  if (!Number.isInteger(id)) return { ok: false, error: "invalid" };
  // only a pending entry can be approved, and only once, even if two admins tap at the same moment
  const upd = await db.from("registrations").update({ payment_status: PAID })
    .eq("id", id).eq("payment_status", PENDING).select("*").maybeSingle();
  if (upd.error) throw upd.error;
  if (!upd.data) return { ok: false, error: "notpending" };
  const r: any = upd.data;

  const [academy, parent] = await Promise.all([
    sendMail(NOTIFY_EMAIL, `PAID - Registration no. ${r.reg_no} - ${r.student_name} - Rs. ${r.total_fee}`, detailLines(r).join("\n")),
    r.parent_email
      ? sendMail(r.parent_email, `Entry pass - Registration no. ${r.reg_no} - Siva's Kids Mega Talent Hunt 2027`,
        [`Dear ${r.parent},`, "", `Your payment is confirmed. ${r.student_name}'s registration number is ${r.reg_no}.`, "",
          ...detailLines(r), "", "Competition: Sunday, 31 January 2027, Rajampet.", "Show this mail at the registration desk.", "", "Siva Dance Academy, Rajampet - 99122 67182"].join("\n"),
        ticketHtml(r))
      : Promise.resolve(null),
  ]);
  return { ok: true, no: r.reg_no, mail: { academy, parent } };
}

// the money is not there: the parent's page says so and asks for the UTR again
async function reject(d: any) {
  if (!(await adminOk(d))) return { ok: false, error: "denied" };
  const id = Number(d.id);
  if (!Number.isInteger(id)) return { ok: false, error: "invalid" };
  const reason = typeof d.reason === "string" && d.reason.trim() ? d.reason.trim().slice(0, 200) : "Payment not found";
  const upd = await db.from("registrations").update({ payment_status: AWAITING, utr: null, notes: reason })
    .eq("id", id).eq("payment_status", PENDING).select("id").maybeSingle();
  if (upd.error) throw upd.error;
  return upd.data ? { ok: true } : { ok: false, error: "notpending" };
}
