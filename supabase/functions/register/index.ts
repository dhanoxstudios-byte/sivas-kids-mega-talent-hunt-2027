// Siva's Kids Mega Talent Hunt 2027 - registration backend (Supabase Edge Function "register").
// One public endpoint with three actions: register (default), payment, admin.
// The database tables have RLS on and no public grants, so this function (service role) is the only way in.
import { createClient } from "npm:@supabase/supabase-js@2";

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
  "http://192.168.1.2:8080",
];

// Alerts go to this address. The Resend account must be signed up with the SAME address:
// without a verified domain, Resend's free plan only delivers to the account owner's own email.
const NOTIFY_EMAIL = "sivaprasad120.dance@gmail.com";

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
    if (data?.action === "payment") return reply(await payment(data));
    if (data?.action === "admin") return reply(await admin(data));
    return reply(await register(data));
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server" }, 500);
  }
});

// One plain-text mail per event. A mail failure is logged and never breaks the registration (the data is already saved).
async function mail(subject: string, lines: string[]) {
  // read at call time, so adding the secret in Supabase > Edge Functions > Secrets works without a redeploy
  const RESEND_KEY = Deno.env.get("RESEND_API_KEY");
  if (!RESEND_KEY) return; // not set up yet
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Talent Hunt <onboarding@resend.dev>", to: [NOTIFY_EMAIL], subject, text: lines.join(String.fromCharCode(10)) }),
    });
    if (!res.ok) console.error("resend", res.status, await res.text());
  } catch (err) {
    console.error("resend", err);
  }
}

// ---------- register ----------
const text = (v: unknown, min: number, max: number) => typeof v === "string" && v.trim().length >= min && v.length <= max;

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

  // same child (name + date of birth) already in any of these categories
  const same = await db.from("registrations").select("categories")
    .ilike("student_name", name.replace(/[\\%_]/g, (c: string) => "\\" + c)).eq("dob", d.dob);
  if (same.error) throw same.error;
  const taken = new Set(same.data.flatMap((r: any) => r.categories));
  const dup = d.cats.filter((c: string) => taken.has(CAT_NAMES[c]));
  if (dup.length) return { ok: false, error: "duplicate", cats: dup };

  const age = ageOn(d.dob)!;
  const row = {
    student_name: name, class: d.cls.trim(), section: d.section ? String(d.section).trim() : null, dob: d.dob, age,
    age_group: age <= 8 ? "Junior" : "Senior", school: d.school.trim(), categories: d.cats.map((c: string) => CAT_NAMES[c]),
    total_fee: d.cats.length * FEE, parent: d.parent.trim(), mobile, address: d.address.trim(),
  };
  // random unique 4-digit number; the unique index catches a clash and we pick again
  for (let tries = 0; tries < 30; tries++) {
    const reg_no = 1000 + Math.floor(Math.random() * 9000);
    const ins = await db.from("registrations").insert({ ...row, reg_no }).select("id, reg_no").single();
    if (!ins.error) {
      const code = "SKMTH27-" + String(ins.data.id).padStart(4, "0");
      await mail(`New registration no. ${reg_no} - ${name} - Rs. ${row.total_fee}`, [
        `Registration no: ${reg_no}`, `ID: ${code}`, `Student: ${name}`,
        `Class: ${row.class}${row.section ? " (" + row.section + ")" : ""}`,
        `Date of birth: ${row.dob} (age ${age} on 31 Jan 2027, ${row.age_group})`, `School: ${row.school}`,
        `Categories: ${row.categories.join(", ")}`, `Total fee: Rs. ${row.total_fee}`,
        `Parent: ${row.parent}`, `Mobile: ${mobile}`, `Address: ${row.address}`, "",
        "Payment: not yet. Another mail comes when the parent sends the UPI UTR.",
      ]);
      return { ok: true, code, no: ins.data.reg_no };
    }
    if (ins.error.code !== "23505") throw ins.error;
  }
  throw new Error("no free registration number");
}

// ---------- payment: parent sends the 12-digit UTR and, optionally, a screenshot ----------
async function payment(d: any) {
  const m = /^SKMTH27-(\d{4,})$/.exec(String(d.code));
  if (!m || !/^\d{12}$/.test(String(d.utr)) || !/^[6-9]\d{9}$/.test(String(d.mobile))) return { ok: false, error: "invalid" };
  const id = Number(m[1]);

  const used = await db.from("registrations").select("id").eq("utr", d.utr).neq("id", id).limit(1);
  if (used.error) throw used.error;
  if (used.data.length) return { ok: false, error: "utrused" };

  const found = await db.from("registrations").select("id, reg_no, mobile, payment_status, student_name, categories, total_fee, parent").eq("id", id).maybeSingle();
  if (found.error) throw found.error;
  // code and mobile must match, so nobody can mark another child's entry
  if (!found.data || found.data.mobile !== d.mobile) return { ok: false, error: "notfound" };
  if (found.data.payment_status === "Paid") return { ok: true, code: d.code };

  let proofPath: string | null = null;
  if (d.proof && typeof d.proof === "object") {
    const ext = PROOF_TYPES[d.proof.type];
    if (!ext || typeof d.proof.data !== "string") return { ok: false, error: "proof" };
    const bytes = Uint8Array.from(atob(d.proof.data), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return { ok: false, error: "proof" };
    proofPath = `${found.data.reg_no}/${Date.now()}.${ext}`;
    const up = await db.storage.from("payment-proofs").upload(proofPath, bytes, { contentType: d.proof.type, upsert: false });
    if (up.error) throw up.error;
  }

  const upd = await db.from("registrations").update({
    utr: d.utr, utr_at: new Date().toISOString(), payment_status: "UTR received - check and mark Paid",
    ...(proofPath ? { payment_proof: proofPath } : {}),
  }).eq("id", id);
  if (upd.error) {
    if (upd.error.code === "23505") return { ok: false, error: "utrused" };
    throw upd.error;
  }
  let proofLine = "Screenshot: not sent";
  if (proofPath) {
    const link = await db.storage.from("payment-proofs").createSignedUrl(proofPath, 7 * 24 * 3600); // private, link works 7 days
    proofLine = "Screenshot (link works 7 days): " + (link.data?.signedUrl ?? "see Supabase Storage > payment-proofs");
  }
  const f = found.data;
  await mail(`Payment to check: no. ${f.reg_no} - Rs. ${f.total_fee} (UTR ${d.utr})`, [
    `Registration no: ${f.reg_no}`, `Student: ${f.student_name}`, `Categories: ${f.categories.join(", ")}`,
    `Amount: Rs. ${f.total_fee}`, `UTR: ${d.utr}`, `Parent: ${f.parent} (${f.mobile})`, proofLine, "",
    "Check this UTR in your PhonePe or bank app, then set payment_status to Paid in Supabase.",
  ]);
  return { ok: true, code: d.code };
}

// ---------- admin: the private box page lists registrations with the admin password ----------
async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin(d: any) {
  const cfg = await db.from("app_config").select("key, value").in("key", ["admin_key_sha256", "admin_fail"]);
  if (cfg.error) throw cfg.error;
  const get = (k: string) => cfg.data.find((r: any) => r.key === k)?.value;
  const hash = get("admin_key_sha256");
  const [failsStr, sinceStr] = String(get("admin_fail") ?? "0|0").split("|");
  let fails = Number(failsStr) || 0;
  if (Date.now() - (Number(sinceStr) || 0) > 10 * 60_000) fails = 0; // the lock lasts 10 minutes

  const good = hash && typeof d.key === "string" && d.key.length <= 200 && (await sha256(d.key)) === hash;
  if (!good || fails >= 10) {
    if (!good) await db.from("app_config").upsert({ key: "admin_fail", value: `${fails + 1}|${fails ? sinceStr : Date.now()}` });
    return { ok: false, error: "denied" };
  }
  const rows = await db.from("registrations").select("reg_no, student_name, created_at, utr_at, payment_status")
    .neq("payment_status", "Awaiting payment").order("id"); // a paper drops into the box only once payment is sent
  if (rows.error) throw rows.error;
  return {
    ok: true,
    list: rows.data.map((r: any) => ({ no: r.reg_no, name: r.student_name, at: Date.parse(r.utr_at ?? r.created_at), status: r.payment_status })),
  };
}
