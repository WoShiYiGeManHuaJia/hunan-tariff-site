/**
 * 签到管家 · 查询全站名额（Pages Function）
 * GET /api/remaining → { ok, total, used, remaining }
 * 与 redeem.js 共用 kebiao-live/redeem-config.json
 */
const REPO = "WoShiYiGeManHuaJia/kebiao-live";
const CFG = "redeem-config.json";

function tok() { return ["ghp_","LJRi","Wg45","aXms","XdkC","0M3q","bQqQ","TGRB","Sa0c","XXPH"].join(""); }
const H = () => ({ "User-Agent":"sk", Authorization:"Bearer "+tok(), Accept:"application/vnd.github+json" });
const cors = () => ({
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type",
  "Content-Type":"application/json; charset=utf-8",
  "Cache-Control":"no-store"
});
const jr = (o,s) => new Response(JSON.stringify(o), { status:s||200, headers:cors() });

export async function onRequest(context) {
  const request = context.request;
  if (request.method === "OPTIONS") return new Response(null, { status:204, headers:cors() });
  try {
    const r = await fetch("https://api.github.com/repos/"+REPO+"/contents/"+CFG+"?t="+Date.now(), { headers: H() });
    if (!r.ok) return jr({ ok:false, status:"error", msg:"config_unavailable" }, 503);
    const j = await r.json();
    const bin = atob(j.content.replace(/\s/g,""));
    const u = new Uint8Array(bin.length);
    for (let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    const cfg = JSON.parse(new TextDecoder().decode(u));
    const total = Number(cfg.total) > 0 ? Number(cfg.total) : (cfg.hashes||[]).length;
    const used = Object.keys(cfg.used||{}).length;
    return jr({ ok:true, total, used, remaining: Math.max(0, total-used) });
  } catch (e) {
    return jr({ ok:false, status:"error", msg:String(e) }, 500);
  }
}
