// Emails WattWork form messages. Nothing is stored or logged.
// Bindings: EMAIL (send_email), TO and TURNSTILE_SECRET (secrets, never in this repo).
const MACHINES = ["RowErg", "SkiErg", "Both", "Something else"];
const FROM = { email: "wattwork@cooper.exchange", name: "WattWork website" };

const reply = (status, error) => Response.json(error ? { ok: false, error } : { ok: true }, { status });
const oneLine = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return reply(405, "method");
    if (Number(request.headers.get("content-length")) > 20000) return reply(413, "invalid");

    let form;
    try { form = await request.formData(); } catch { return reply(400, "invalid"); }

    // Hidden field that only bots fill in
    if (form.get("leave_blank")) return reply(200);

    const name = oneLine(form.get("name"));
    const email = oneLine(form.get("email"));
    const machine = oneLine(form.get("machine"));
    const message = String(form.get("message") ?? "").replace(/\r\n?/g, "\n").trim();
    if (!name || name.length > 100 || email.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)
        || !MACHINES.includes(machine) || message.length > 3000) return reply(400, "invalid");

    try {
      const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(form.get("cf-turnstile-response") ?? "") }),
      });
      if (!(await check.json()).success) return reply(403, "check");

      await env.EMAIL.send({
        to: env.TO,
        from: FROM,
        replyTo: email,
        subject: `WattWork: ${name} (${machine})`,
        text: `Name: ${name}\nEmail: ${email}\nMachine: ${machine}\n\n${message || "(no message)"}\n\nReply to this email to answer them.`,
      });
    } catch (e) {
      console.error("contact form failed:", e.code || e.name);
      return reply(502, "send");
    }
    return reply(200);
  },
};
