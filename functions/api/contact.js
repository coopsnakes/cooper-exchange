// Passes the WattWork form to the "wattwork-contact" Worker, which sends the email.
// Pages Functions cannot send email themselves.
export async function onRequestPost({ request, env }) {
  if (!env.CONTACT) return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  return env.CONTACT.fetch(request);
}
