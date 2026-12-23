// Mehrspieler-Vermittler für Cloudflare (kostenlos): gleiche Nachrichten wie vermittler.js im Projektordner.
// Einrichten: siehe werkzeug/mehrspieler.md, Abschnitt „Cloudflare“. Adresse im Spiel: wss://<name>.<konto>.workers.dev/mp
// Ein Durable Object je Raum hält die Verbindungen. Es rechnet nichts und speichert nichts.
// Dazu die Konten unter /konto: ein Durable Object `Konto` je Name mit seinen Spielständen, Regeln in konto.mjs.
import { konto, kontoName, nameOk, neuErlaubt, lies, packe, MAXBYTES } from "./konto.mjs";
// Nur das Spiel selbst (und Testserver auf dem eigenen Rechner) darf aus dem Browser hierher
const darf = o => /^https:\/\/ichwarnivek1302\.github\.io$|^http:\/\/localhost(:\d+)?$/.test(o || "");
const antwort = (req, body, status = 200) => {
 const h = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" }, o = req.headers.get("Origin");
 if (darf(o)) h["Access-Control-Allow-Origin"] = o;
 return new Response(body, { status, headers: h });
};
async function kontoFrage(req, env) {
 if (req.method !== "POST") return antwort(req, "Konten bereit");
 const o = req.headers.get("Origin"); if (o && !darf(o)) return antwort(req, packe({ fehler: "was" }), 403);
 if (+(req.headers.get("Content-Length") || 0) > MAXBYTES + 5000) return antwort(req, packe({ fehler: "gross" }));
 const u8 = new Uint8Array(await req.arrayBuffer()), a = u8.length <= MAXBYTES + 5000 && lies(u8);
 if (!a || !nameOk(a.o.name)) return antwort(req, packe({ fehler: a ? (a.o.was === "neu" ? "name" : "falsch") : "was" }));
 const hol = n => env.KONTO.get(env.KONTO.idFromName(n));
 if (a.o.was === "neu") {
  const r = await hol("ip:" + (req.headers.get("CF-Connecting-IP") || "")).fetch("https://konto/ip");
  if (r.status !== 200) return antwort(req, packe({ fehler: "vielneu" }));
 }
 const r = await hol(kontoName(a.o.name)).fetch("https://konto/", { method: "POST", body: u8 });
 return antwort(req, r.body);
}

export default {
 async fetch(req, env) {
  const u = new URL(req.url);
  if (u.pathname === "/konto") return kontoFrage(req, env);
  if (u.pathname !== "/mp" || req.headers.get("Upgrade") !== "websocket") return new Response("Kenilzia-Vermittler", { status: 200 });
  const room = (u.searchParams.get("raum") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  if (!room) return new Response("Raum fehlt", { status: 400 });
  return env.RAUM.get(env.RAUM.idFromName(room)).fetch(req);
 }
};

export class Raum {
 constructor(state) { this.state = state; this.next = 1 }
 people() { return this.state.getWebSockets().map(ws => ({ ws, ...(ws.deserializeAttachment() || {}) })) }
 async fetch(req) {
  const name = (new URL(req.url).searchParams.get("name") || "Spieler").slice(0, 24);
  const ids = this.people().map(p => p.id || 0);
  const id = Math.max(this.next, ...ids.map(i => i + 1)); this.next = id + 1;
  const [client, server] = Object.values(new WebSocketPair());
  this.state.acceptWebSocket(server);
  server.serializeAttachment({ id, name });
  const others = this.people().filter(p => p.id !== id);
  server.send(JSON.stringify({ typ: "hallo", id, leute: others.map(p => ({ id: p.id, name: p.name })) }));
  for (const p of others) try { p.ws.send(JSON.stringify({ typ: "da", id, name })) } catch {}
  return new Response(null, { status: 101, webSocket: client });
 }
 webSocketMessage(ws, text) {
  let o; try { o = JSON.parse(text) } catch { return }
  if (!o || typeof o !== "object") return;
  const me = ws.deserializeAttachment(), to = o.an; delete o.an; o.von = me.id;
  const out = JSON.stringify(o);
  for (const p of this.people()) if (p.id !== me.id && (to == null || to === "alle" || to === p.id)) try { p.ws.send(out) } catch {}
 }
 webSocketClose(ws) { this.bye(ws) }
 webSocketError(ws) { this.bye(ws) }
 bye(ws) {
  const me = ws.deserializeAttachment(); if (!me) return;
  for (const p of this.people()) if (p.id !== me.id) try { p.ws.send(JSON.stringify({ typ: "weg", id: me.id })) } catch {}
 }
}

export class Konto {
 constructor(state) { this.st = state.storage; this.neu = []; this.kette = Promise.resolve() }
 async fetch(req) {
  if (new URL(req.url).pathname === "/ip") return new Response("", { status: neuErlaubt(this.neu) ? 200 : 429 });
  const a = lies(new Uint8Array(await req.arrayBuffer()));
  // Eine Anfrage nach der anderen, damit sich zwei Geräte nicht überholen
  const lauf = this.kette.then(() => konto(this.st, a.o, a.daten)); this.kette = lauf.catch(() => {});
  return new Response(packe(...await lauf));
 }
}
