// Study Material page: search, filters, progress, navigation and lazy diagrams.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const items = $$(".qa"), links = $$(".toc a[data-q]");
  const KEY = "study-reviewed";
  let done = new Set(), category = "all";
  try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
  const text = new Map(items.map(q => [q, q.textContent.toLowerCase()]));

  if (matchMedia("(max-width: 850px)").matches) $(".toc-root").open = false;

  const visible = () => items.filter(q => !q.hidden);

  function filter() {
    const words = $("#search").value.toLowerCase().split(/\s+/).filter(Boolean);
    items.forEach(q => {
      q.hidden = (category !== "all" && q.dataset.cat !== category) || !words.every(w => text.get(q).includes(w));
    });
    $$(".qa-section").forEach(s => { s.hidden = !$$(".qa", s).some(q => !q.hidden); });
    links.forEach(a => { a.parentElement.hidden = $("#q" + a.dataset.q).hidden; });
    $("#count").textContent = `Showing ${visible().length} of ${items.length}`;
    $("#empty").hidden = visible().length > 0;
  }

  function progress() {
    items.forEach(q => {
      const yes = done.has(q.id);
      q.classList.toggle("done", yes);
      $(".mark", q).textContent = yes ? "✓ Reviewed (undo)" : "Mark as reviewed";
    });
    links.forEach(a => a.classList.toggle("done", done.has("q" + a.dataset.q)));
    const n = items.filter(q => done.has(q.id)).length;
    $(".bar span").style.width = (n / items.length) * 100 + "%";
    $(".bar").setAttribute("aria-valuenow", n);
    $("#progress-text").textContent = `${n} / ${items.length} reviewed`;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} progress(); };

  function open(q) {
    q.open = true;
    q.scrollIntoView({ block: "start" });
    history.replaceState(null, "", "#" + q.id);
  }

  // Mermaid is loaded only when the first answer is opened.
  let mermaidReady;
  async function draw(q) {
    const boxes = $$(".diagram", q).filter(d => !d.dataset.drawn);
    if (!boxes.length) return;
    mermaidReady ??= import("https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs").then(m => {
      m.default.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });
      return m.default;
    });
    try {
      const mermaid = await mermaidReady;
      for (const [i, box] of boxes.entries()) {
        box.dataset.drawn = "1";
        const source = $(".mermaid-src", box).textContent;
        const { svg } = await mermaid.render(`m-${q.id}-${i}`, source);
        box.innerHTML = svg;
      }
    } catch (e) {
      console.warn("Diagram shown as text:", e.message);
    }
  }

  items.forEach(q => {
    q.addEventListener("toggle", () => { if (q.open) draw(q); });
    $(".mark", q).addEventListener("click", () => { done.has(q.id) ? done.delete(q.id) : done.add(q.id); save(); });
    for (const [selector, step] of [[".prev", -1], [".next", 1]]) {
      $(selector, q).addEventListener("click", () => {
        const list = visible(), target = list[list.indexOf(q) + step];
        if (target) { q.open = false; open(target); }
      });
    }
  });

  $$(".part pre:not(.mermaid-src)").forEach(pre => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "Copy";
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("code", pre).textContent); b.textContent = "Copied"; }
      catch (e) { b.textContent = "Select and copy"; }
      setTimeout(() => (b.textContent = "Copy"), 1500);
    });
    pre.appendChild(b);
  });

  $$(".chips .chip").forEach(chip => chip.addEventListener("click", () => {
    category = chip.dataset.cat;
    $$(".chips .chip").forEach(c => { c.classList.toggle("active", c === chip); c.setAttribute("aria-pressed", String(c === chip)); });
    filter();
  }));
  $("#search").addEventListener("input", filter);
  $("#expand").addEventListener("click", () => visible().forEach(q => (q.open = true)));
  $("#collapse").addEventListener("click", () => items.forEach(q => (q.open = false)));
  $("#reset").addEventListener("click", () => { if (confirm("Clear all reviewed marks?")) { done.clear(); save(); } });

  links.forEach(a => a.addEventListener("click", e => { e.preventDefault(); open($("#q" + a.dataset.q)); }));
  addEventListener("beforeprint", () => items.forEach(q => (q.open = true)));

  filter(); progress();
  const start = location.hash && $(location.hash + ".qa");
  if (start) open(start);
})();
