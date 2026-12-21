// Mehrspieler-Vermittler für Cloudflare (kostenlos): gleiche Nachrichten wie vermittler.js im Projektordner.
// Einrichten: siehe werkzeug/mehrspieler.md, Abschnitt „Cloudflare“. Adresse im Spiel: wss://<name>.<konto>.workers.dev/mp
// Ein Durable Object je Raum hält die Verbindungen. Es rechnet nichts und speichert nichts.
export default {
 async fetch(req, env) {
  const u = new URL(req.url);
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
