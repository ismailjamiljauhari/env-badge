const { PRESETS, DEFAULT_RULES, compile, findRule, getRules, saveRules, newId } = EnvBadge;
const $ = (s) => document.querySelector(s);
let rules = [];
let saveTimer = null;

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 1600);
}

function contrastText(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? "#111" : "#fff";
}

function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => { await saveRules(rules); toast("Tersimpan"); }, 300);
}

function el(tag, props = {}, children = []) {
  const e = Object.assign(document.createElement(tag), props);
  children.forEach((c) => e.append(c));
  return e;
}

function render() {
  const tbody = $("#rules");
  tbody.replaceChildren();
  rules.forEach((r, i) => {
    const preview = el("span", { className: "preview", textContent: r.label || "ENV" });
    preview.style.background = r.color;
    preview.style.color = contrastText(r.color);

    const update = (key, val) => {
      r[key] = val;
      if (key === "label") preview.textContent = val || "ENV";
      if (key === "color") { preview.style.background = val; preview.style.color = contrastText(val); }
      if (key === "enabled") tr.classList.toggle("off", !val);
      persist();
      runTest();
    };

    const pattern = el("input", { type: "text", value: r.pattern, placeholder: "*.prod.perusahaan.com" });
    const validate = () => pattern.classList.toggle("bad", !compile(pattern.value));
    validate();
    pattern.addEventListener("input", () => { validate(); update("pattern", pattern.value); });

    const label = el("input", { type: "text", value: r.label, placeholder: "PRODUCTION" });
    label.addEventListener("input", () => update("label", label.value));

    const color = el("input", { type: "color", value: r.color });
    color.addEventListener("input", () => update("color", color.value));

    const pos = el("select", {}, [el("option", { value: "top", textContent: "Atas" }), el("option", { value: "bottom", textContent: "Bawah" })]);
    pos.value = r.position;
    pos.addEventListener("change", () => update("position", pos.value));

    const check = (key) => {
      const c = el("input", { type: "checkbox", checked: !!r[key] });
      c.addEventListener("change", () => update(key, c.checked));
      return c;
    };

    const move = (d) => {
      const j = i + d;
      if (j < 0 || j >= rules.length) return;
      [rules[i], rules[j]] = [rules[j], rules[i]];
      persist(); render(); runTest();
    };
    const actions = el("div", { className: "row", style: "gap:0;flex-wrap:nowrap" }, [
      el("button", { className: "icon", textContent: "↑", title: "Naikkan prioritas", onclick: () => move(-1) }),
      el("button", { className: "icon", textContent: "↓", title: "Turunkan prioritas", onclick: () => move(1) }),
      el("button", { className: "icon", textContent: "✕", title: "Hapus", onclick: () => {
        if (!confirm(`Hapus aturan "${r.pattern}"?`)) return;
        rules.splice(i, 1); persist(); render(); runTest();
      } })
    ]);

    const tr = el("tr", { className: r.enabled ? "" : "off" }, [
      el("td", { className: "c" }, [check("enabled")]),
      el("td", {}, [pattern]),
      el("td", {}, [label]),
      el("td", {}, [color]),
      el("td", {}, [pos]),
      el("td", { className: "c" }, [check("frame")]),
      el("td", { className: "c" }, [check("titlePrefix")]),
      el("td", {}, [preview]),
      el("td", {}, [actions])
    ]);
    tr.dataset.id = r.id;
    tbody.append(tr);
  });
}

function addRule(base = PRESETS[0]) {
  rules.push({ id: newId(), enabled: true, pattern: "", label: base.label, color: base.color, position: base.position, frame: base.frame, titlePrefix: base.titlePrefix });
  persist(); render();
  const inputs = $("#rules").querySelectorAll('input[type="text"]');
  inputs[inputs.length - 2]?.focus();
}

function runTest() {
  const url = $("#testUrl").value.trim();
  const out = $("#testResult");
  document.querySelectorAll("tr.hit").forEach((t) => t.classList.remove("hit"));
  if (!url) { out.className = "muted"; out.textContent = "Ketik URL untuk melihat aturan mana yang cocok."; return; }
  try { new URL(url); } catch { out.className = "muted"; out.textContent = "URL tidak valid. Sertakan http:// atau https://"; return; }
  const r = findRule(rules, url);
  out.replaceChildren();
  if (!r) { out.className = "muted"; out.textContent = "Tidak ada aturan yang cocok, jadi tidak ada badge."; return; }
  out.className = "";
  const p = el("span", { className: "preview", textContent: r.label || "ENV" });
  p.style.background = r.color; p.style.color = contrastText(r.color);
  out.append("Cocok dengan ", el("code", { textContent: r.pattern }), " → ", p);
  document.querySelector(`tr[data-id="${CSS.escape(r.id)}"]`)?.classList.add("hit");
}

function initPresets() {
  PRESETS.forEach((p) => {
    const b = el("button", { textContent: "+ " + p.name, title: `Tambah aturan ${p.name}` });
    b.style.borderLeft = `4px solid ${p.color}`;
    b.onclick = () => addRule(p);
    $("#presets").append(b);
  });
}

$("#add").onclick = () => addRule(PRESETS[0]);
$("#testUrl").addEventListener("input", runTest);

$("#export").onclick = () => {
  const blob = new Blob([JSON.stringify({ version: 1, rules }, null, 2)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: "env-badge-rules.json" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#import").onclick = () => $("#importFile").click();
$("#importFile").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const list = Array.isArray(data) ? data : data.rules;
    if (!Array.isArray(list)) throw new Error("format");
    const clean = list.filter((r) => r && typeof r.pattern === "string").map((r) => ({
      id: newId(),
      enabled: r.enabled !== false,
      pattern: r.pattern,
      label: String(r.label || "ENV").slice(0, 40),
      color: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : "#dc2626",
      position: r.position === "bottom" ? "bottom" : "top",
      frame: !!r.frame,
      titlePrefix: !!r.titlePrefix
    }));
    if (!confirm(`Ganti ${rules.length} aturan sekarang dengan ${clean.length} aturan dari file?`)) return;
    rules = clean; persist(); render(); runTest();
  } catch { alert("File tidak valid. Gunakan file hasil Ekspor JSON."); }
};
$("#reset").onclick = () => {
  if (!confirm("Kembalikan ke aturan default? Aturan kamu sekarang akan hilang.")) return;
  rules = structuredClone(DEFAULT_RULES); persist(); render(); runTest();
};

(async () => {
  rules = await getRules();
  initPresets();
  render();
  const prefill = new URLSearchParams(location.search).get("test");
  if (prefill) { $("#testUrl").value = prefill; runTest(); }
})();
