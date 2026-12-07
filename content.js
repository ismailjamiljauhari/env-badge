(() => {
  const HOST_ID = "__env-badge-host__";
  let originalTitle = null;
  let originalIcons = null;
  let titleObserver = null;
  let dismissed = false;
  let current = null;

  function contrastText(hex) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#111" : "#fff";
  }

  function removeBadge() {
    document.getElementById(HOST_ID)?.remove();
  }

  function renderBadge(rule) {
    removeBadge();
    if (dismissed) return;
    const host = document.createElement("div");
    host.id = HOST_ID;
    // Shadow DOM supaya CSS halaman tidak merusak tampilan banner.
    const shadow = host.attachShadow({ mode: "closed" });
    const fg = contrastText(rule.color);
    const pos = rule.position === "bottom" ? "bottom:0" : "top:0";
    shadow.innerHTML = `
      <style>
        .bar{position:fixed;left:0;right:0;${pos};z-index:2147483647;display:flex;align-items:center;justify-content:center;gap:12px;
          height:26px;background:${rule.color};color:${fg};font:600 12px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
          letter-spacing:.08em;box-shadow:0 1px 4px rgba(0,0,0,.25);transition:opacity .15s;pointer-events:auto}
        .bar:hover{opacity:.25}
        .host{opacity:.85;font-weight:500;letter-spacing:0}
        button{all:unset;cursor:pointer;padding:2px 8px;border-radius:4px;font-size:14px;color:${fg};opacity:.8}
        button:hover{opacity:1;background:rgba(0,0,0,.15)}
        .frame{position:fixed;inset:0;z-index:2147483646;pointer-events:none;box-shadow:inset 0 0 0 4px ${rule.color}}
      </style>
      ${rule.frame ? '<div class="frame"></div>' : ""}
      <div class="bar" role="status" title="Env Badge — arahkan kursor untuk transparan">
        <span></span><span class="host"></span>
        <button title="Sembunyikan sampai halaman dimuat ulang">&times;</button>
      </div>`;
    shadow.querySelector(".bar span").textContent = rule.label || "ENV";
    shadow.querySelector(".host").textContent = location.host;
    shadow.querySelector("button").addEventListener("click", () => {
      dismissed = true;
      shadow.querySelector(".bar").remove(); // frame tetap ada sebagai pengingat
    });
    (document.documentElement || document).appendChild(host);
  }

  // ---------- Judul tab ----------
  function prefixFor(rule) {
    return `[${(rule.label || "ENV").replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "ENV"}] `;
  }

  function applyTitle(rule) {
    const want = prefixFor(rule);
    const fix = () => {
      if (!document.title.startsWith(want)) {
        if (originalTitle === null) originalTitle = document.title;
        document.title = want + document.title.replace(/^\[[^\]]*\]\s/, "");
      }
    };
    fix();
    titleObserver?.disconnect();
    const titleEl = document.querySelector("head > title");
    titleObserver = new MutationObserver(fix);
    titleObserver.observe(titleEl || document.head || document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function restoreTitle() {
    titleObserver?.disconnect();
    titleObserver = null;
    document.title = document.title.replace(/^\[[^\]]*\]\s/, "");
    originalTitle = null;
  }

  // ---------- Favicon ----------
  function drawFavicon(rule) {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const setIcon = (href) => {
      if (!originalIcons) originalIcons = [...document.querySelectorAll('link[rel~="icon"]')].map((l) => l.cloneNode());
      document.querySelectorAll('link[rel~="icon"]').forEach((l) => l.remove());
      const link = document.createElement("link");
      link.rel = "icon";
      link.dataset.envBadge = "1";
      link.href = href;
      document.head.appendChild(link);
    };
    const drawDot = () => {
      ctx.beginPath();
      ctx.arc(size - 9, size - 9, 8, 0, Math.PI * 2);
      ctx.fillStyle = rule.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
    };
    const fallback = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = rule.color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(0, 0, size, size, 6) : ctx.rect(0, 0, size, size);
      ctx.fill();
      ctx.fillStyle = contrastText(rule.color);
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const ch = (rule.label || "E").replace(/[^\p{L}\p{N}]/gu, "").charAt(0).toUpperCase() || "E";
      ctx.fillText(ch, size / 2, size / 2 + 1);
      setIcon(canvas.toDataURL());
    };
    const existing = document.querySelector('link[rel~="icon"]:not([data-env-badge])');
    const src = existing?.href || `${location.origin}/favicon.ico`;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, size, size);
        drawDot();
        setIcon(canvas.toDataURL()); // bisa throw jika canvas "tainted" (CORS)
      } catch { fallback(); }
    };
    img.onerror = fallback;
    img.src = src;
  }

  function restoreFavicon() {
    if (!originalIcons) return;
    document.querySelectorAll("link[data-env-badge]").forEach((l) => l.remove());
    originalIcons.forEach((l) => document.head.appendChild(l));
    originalIcons = null;
  }

  // ---------- Orkestrasi ----------
  async function apply() {
    const rules = await EnvBadge.getRules();
    const rule = EnvBadge.findRule(rules, location.href);
    const key = rule ? JSON.stringify(rule) : null;
    if (key === current) return;
    const hadRule = current !== null;
    current = key;

    if (!rule) {
      removeBadge();
      if (hadRule) { restoreTitle(); restoreFavicon(); }
      return;
    }
    renderBadge(rule);
    if (rule.titlePrefix) applyTitle(rule); else if (hadRule) restoreTitle();
    drawFavicon(rule);
  }

  function whenReady(fn) {
    if (document.head && document.body) fn();
    else document.addEventListener("DOMContentLoaded", fn, { once: true });
  }

  // Banner secepat mungkin, favicon/judul setelah <head> tersedia.
  whenReady(apply);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.rules) { dismissed = false; whenReady(apply); }
  });

  // SPA: URL berubah tanpa reload (pushState/popstate).
  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) { lastUrl = location.href; apply(); }
  }, 1000);

  // Beberapa framework menghapus elemen asing dari <html>; pasang ulang jika hilang.
  setInterval(() => {
    if (current && !dismissed && !document.getElementById(HOST_ID)) renderBadge(JSON.parse(current));
  }, 2000);
})();
