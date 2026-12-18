/**
 * dsh-bucket-shield — Browser UI (Apple HIG Bucket Shield Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-bucket-shield",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-bucket-shield-panel";
    const SIDE_ID = "dsh-bucket-shield-side";
    const API_BASE = "/dsh-bucket-shield/api";
    const STYLE_ID = "dsh-bucket-shield-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Bucket Shield",
        "subtitle": "Long Presign >1h · public-read ACL · Unpinned Key · No PUT Cap · Missing SSE",
        "auditTab": "Storage Risks",
        "guardTab": "Key & Policy Gen",
        "hits": "Bucket Risks",
        "scanBtn": "Audit Object Storage",
        "genBtn": "Generate Policy Guard",
        "noScan": "Click Audit Object Storage to stop 7-day presigned leaks, public buckets, and key overrides.",
        "cleanMsg": "Object storage enforces short presigned TTLs, tenant key prefixes, and SSE encryption."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Bucket Shield 对象存储盾",
        "subtitle": "超长预签名 · 公开 ACL · 键越权覆盖 · PUT 无体积限制 · 缺服务端加密",
        "auditTab": "存储风险",
        "guardTab": "前缀策略生成",
        "hits": "存储风险",
        "scanBtn": "审计对象存储",
        "genBtn": "生成前缀与策略守卫",
        "noScan": "点击「审计对象存储」，抓出几天有效的公开预签名和覆盖他人文件的 Key 漏洞。",
        "cleanMsg": "对象键前缀隔离、短时预签名与加密上传均已规范！"
      }
    };

    const CSS = `
.bk-root { --bk-bg:#f5f5f7; --bk-surface:#ffffff; --bk-glass:rgba(255,255,255,0.78); --bk-fill:rgba(118,118,128,0.12); --bk-border:rgba(60,60,67,0.12); --bk-text:#1d1d1f; --bk-text-2:rgba(29,29,31,0.68); --bk-blue:#0071e3; --bk-green:#248a3d; --bk-red:#d70015; --bk-red-tint:rgba(255,59,48,0.14); --bk-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --bk-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--bk-font); color:var(--bk-text); background:var(--bk-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .bk-root,[data-theme="dark"] .bk-root,[data-color-mode="dark"] .bk-root { --bk-bg:#000000; --bk-surface:#1c1c1e; --bk-glass:rgba(28,28,30,0.78); --bk-fill:rgba(118,118,128,0.24); --bk-border:rgba(255,255,255,0.12); --bk-text:#f5f5f7; --bk-text-2:rgba(245,245,247,0.70); --bk-blue:#0a84ff; --bk-green:#30d158; --bk-red:#ff453a; --bk-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .bk-root { --bk-bg:#000000; --bk-surface:#1c1c1e; --bk-glass:rgba(28,28,30,0.78); --bk-fill:rgba(118,118,128,0.24); --bk-border:rgba(255,255,255,0.12); --bk-text:#f5f5f7; --bk-text-2:rgba(245,245,247,0.70); --bk-blue:#0a84ff; --bk-green:#30d158; --bk-red:#ff453a; --bk-red-tint:rgba(255,69,58,0.18); } }
.bk-num { font-variant-numeric:tabular-nums; }
.bk-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--bk-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--bk-border); flex-wrap:wrap; }
.bk-seg { display:inline-flex; padding:2px; gap:2px; background:var(--bk-fill); border-radius:10px; }
.bk-seg button { border:0; background:transparent; color:var(--bk-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.bk-seg button[aria-selected="true"] { background:var(--bk-surface); color:var(--bk-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.bk-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--bk-fill); color:var(--bk-text); }
.bk-btn-primary { background:var(--bk-blue); color:#fff; }
.bk-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.bk-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.bk-card { background:var(--bk-surface); border:1px solid var(--bk-border); border-radius:14px; padding:13px 15px; }
.bk-kpi-label { font-size:11px; color:var(--bk-text-2); font-weight:500; }
.bk-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.bk-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--bk-border); background:var(--bk-fill); cursor:pointer; }
.bk-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.bk-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--bk-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--bk-text); font-family:var(--bk-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M5 6L19 6L17 19L7 19L5 6M5 10L19 10M9 14L15 14" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "bk-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("bucket=app-uploads ttlSec=300 maxMb=10");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "bk-root" },
        h("div", { className: "bk-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--bk-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "bk-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "bk-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "bk-btn bk-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "bk-body" },
          h("div", { className: "bk-bento bk-num" },
            h("div", { className: "bk-card" }, h("div", { className: "bk-kpi-label" }, t.filesScanned), h("div", { className: "bk-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "bk-card" }, h("div", { className: "bk-kpi-label" }, t.hits), h("div", { className: "bk-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--bk-red)" : "var(--bk-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "bk-card" }, h("div", { className: "bk-kpi-label" }, t.critical), h("div", { className: "bk-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--bk-red)" : "var(--bk-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "bk-card" }, h("div", { className: "bk-kpi-label" }, t.liveAlerts), h("div", { className: "bk-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "bk-card", style: { color: "var(--bk-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "bk-card", style: { color: "var(--bk-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "bk-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--bk-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "bk-badge", style: { background: "var(--bk-red-tint)", color: "var(--bk-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--bk-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--bk-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "bk-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "bk-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "bk-btn bk-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--bk-mono)", fontSize: 11.5, background: "var(--bk-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "bk-pill bk-num", onClick, title: "Open Bucket Shield" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `S3 · ${c} risks` : "S3 · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 131, label: () => "Bucket Shield" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Bucket Shield",
          guide: [{ id: "bkguide", order: 121, title: () => "Bucket Shield", description: () => "S3/GCS/R2 Presigned URL & Policy Auditor" }],
        }), "dsh-bucket-shield: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-bucket-shield-hdr", order: 103 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
