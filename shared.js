// Shared logic: dipakai oleh content script, popup, dan options page.
(function (root) {
  const DEFAULT_RULES = [
    { id: "local", enabled: true, pattern: "localhost", label: "LOCAL", color: "#16a34a", position: "bottom", frame: false, titlePrefix: false },
    { id: "loopback", enabled: true, pattern: "127.0.0.1", label: "LOCAL", color: "#16a34a", position: "bottom", frame: false, titlePrefix: false },
    { id: "staging", enabled: true, pattern: "*staging*", label: "STAGING", color: "#ea580c", position: "top", frame: false, titlePrefix: true },
    { id: "prod-example", enabled: false, pattern: "admin.example.com", label: "⚠ PRODUCTION", color: "#dc2626", position: "top", frame: true, titlePrefix: true }
  ];

  const PRESETS = [
    { name: "Production", label: "⚠ PRODUCTION", color: "#dc2626", position: "top", frame: true, titlePrefix: true },
    { name: "Staging", label: "STAGING", color: "#ea580c", position: "top", frame: false, titlePrefix: true },
    { name: "Development", label: "DEV", color: "#2563eb", position: "bottom", frame: false, titlePrefix: false },
    { name: "Local", label: "LOCAL", color: "#16a34a", position: "bottom", frame: false, titlePrefix: false }
  ];

  function escapeRegex(s) {
    return s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }

  // Ubah pola jadi RegExp.
  // - "/.../"       → regex mentah (dicocokkan ke URL lengkap)
  // - mengandung "://" → glob dicocokkan ke URL lengkap
  // - lainnya       → glob dicocokkan ke "host[:port]/path"
  //   Tanpa wildcard & tanpa "/" → cocok dengan host itu persis (plus port apa pun).
  function compile(pattern) {
    const p = (pattern || "").trim();
    if (!p) return null;
    if (p.length > 2 && p.startsWith("/") && p.endsWith("/")) {
      try { return { re: new RegExp(p.slice(1, -1), "i"), target: "url" }; } catch { return null; }
    }
    const target = p.includes("://") ? "url" : "hostpath";
    let glob = p;
    if (target === "hostpath" && !p.includes("*") && !p.includes("/")) {
      // host persis, port opsional, path apa pun
      return { re: new RegExp("^" + escapeRegex(p) + "(:\\d+)?(/.*)?$", "i"), target };
    }
    if (target === "hostpath" && !glob.includes("/")) glob += "/*"; // "*.prod.x.com" → semua path
    const re = new RegExp("^" + glob.split("*").map(escapeRegex).join(".*") + "$", "i");
    return { re, target };
  }

  function matches(rule, url) {
    if (!rule || !rule.enabled) return false;
    let u;
    try { u = new URL(url); } catch { return false; }
    if (!/^https?:|^file:/.test(u.protocol)) return false;
    const c = compile(rule.pattern);
    if (!c) return false;
    const subject = c.target === "url" ? u.href : u.host + u.pathname;
    return c.re.test(subject);
  }

  function findRule(rules, url) {
    return (rules || []).find((r) => matches(r, url)) || null;
  }

  function getRules() {
    return new Promise((resolve) => {
      chrome.storage.sync.get({ rules: null }, (res) => {
        resolve(Array.isArray(res.rules) ? res.rules : DEFAULT_RULES);
      });
    });
  }

  function saveRules(rules) {
    return new Promise((resolve) => chrome.storage.sync.set({ rules }, resolve));
  }

  function newId() {
    return Math.random().toString(36).slice(2, 10);
  }

  const api = { DEFAULT_RULES, PRESETS, compile, matches, findRule, getRules, saveRules, newId };
  root.EnvBadge = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
