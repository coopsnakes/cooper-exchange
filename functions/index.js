// wattwork.cooper.exchange opens the WattWork page; every other address gets the home page.
export function onRequestGet({ request, env, next }) {
  const url = new URL(request.url);
  if (url.hostname !== "wattwork.cooper.exchange") return next();
  url.pathname = "/wattwork/";
  return env.ASSETS.fetch(new Request(url, request));
}
