const { PRESETS, findRule, getRules, saveRules, newId } = EnvBadge;
const $ = (s) => document.querySelector(s);

function contrastText(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? "#111" : "#fff";
}

function badge(rule) {
  const s = document.createElement("span");
  s.className = "preview";
  s.textContent = rule.label || "ENV";
  s.style.background = rule.color;
  s.style.color = contrastText(rule.color);
  return s;
}

async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let url;
  try { url = new URL(tab?.url || ""); } catch { url = null; }

  $("#openOptions").onclick = () => {
    const base = chrome.runtime.getURL("options.html");
    chrome.tabs.create({ url: url && /^https?:/.test(url.protocol) ? `${base}?test=${encodeURIComponent(url.href)}` : base });
    window.close();
  };

  if (!url || !/^https?:|^file:/.test(url.protocol)) {
    $("#host").textContent = "Halaman ini tidak didukung";
    $("#status").textContent = "Env Badge hanya bekerja di halaman http, https, dan file.";
    return;
  }

  const host = url.host || url.pathname;
  $("#host").textContent = host;

  let rules = await getRules();
  const rule = findRule(rules, url.href);

  if (rule) {
    $("#status").textContent = "Halaman ini sudah ditandai.";
    const mb = $("#matchBlock");
    mb.hidden = false;
    const code = document.createElement("code");
    code.textContent = rule.pattern;
    const disable = document.createElement("a");
    disable.textContent = "Nonaktifkan aturan ini";
    disable.onclick = async () => {
      rules = rules.map((r) => (r.id === rule.id ? { ...r, enabled: false } : r));
      await saveRules(rules);
      window.close();
    };
    mb.append(badge(rule), document.createElement("br"));
    const line = document.createElement("div");
    line.className = "muted";
    line.style.margin = "6px 0";
    line.append("Pola: ", code);
    mb.append(line, disable);
    return;
  }

  $("#status").textContent = "Belum ada aturan untuk situs ini.";
  $("#addBlock").hidden = false;
  $("#addHost").textContent = url.hostname || host;
  PRESETS.forEach((p) => {
    const b = document.createElement("button");
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.style.background = p.color;
    b.append(dot, p.name);
    b.onclick = async () => {
      // Aturan baru ditaruh paling atas supaya menang dari pola umum seperti *staging*.
      rules = [{ id: newId(), enabled: true, pattern: url.hostname || host, label: p.label, color: p.color, position: p.position, frame: p.frame, titlePrefix: p.titlePrefix }, ...rules];
      await saveRules(rules);
      window.close();
    };
    $("#presetGrid").append(b);
  });
}

main();
