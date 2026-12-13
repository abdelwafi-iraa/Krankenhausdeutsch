(function () {
  "use strict";
  const CATS = window.KH_CATEGORIES;
  const ITEMS = window.KH_ITEMS;
  const $ = (id) => document.getElementById(id);
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function visual(item, big) { const box = el("div", big ? "modal-visual" : "thumb"); if (item.cat === "respiratory") { box.hidden = true; return box; } if (item.img) { const img = new Image(); img.src = item.localImage ? item.img : (item.img.startsWith("http") ? item.img : (window.KH_IMG ? window.KH_IMG[item.img] : "images/" + item.img)); img.alt = item.de; img.loading = "lazy"; img.onerror = () => { img.remove(); box.appendChild(el("span", "placeholder", item.emoji || "🖼️")); }; box.appendChild(img); } else { box.appendChild(el("span", "placeholder", item.emoji || "🖼️")); } return box; }
  function catOf(id) { return CATS.find((c) => c.id === id); }
  let current = "home"; let history = [];
  function show(id, push = true) { if (push && current !== id) history.push(current); current = id; document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id)); $("backBtn").hidden = id === "home"; window.scrollTo(0, 0); }
  function goBack() { if (current === "quizRun") { $("exitBox").hidden = false; return; } const prev = history.pop() || "home"; show(prev, false); }
  $("backBtn").addEventListener("click", goBack);
  $("exitYes").addEventListener("click", () => { $("exitBox").hidden = true; quiz = null; history = []; show("home", false); });
  $("exitNo").addEventListener("click", () => ($("exitBox").hidden = true));
  document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { const target = b.dataset.go; if (target === "learn") renderCategories(); if (target === "quiz") prepareQuizSetup(); if (target === "worksheets") renderWorksheets(); show(target === "quiz" ? "quizSetup" : target); }));
  function renderCategories() { const grid = $("catGrid"); grid.innerHTML = ""; CATS.forEach((c) => { const count = ITEMS.filter((i) => i.cat === c.id).length; const btn = el("button", "cat-btn"); btn.appendChild(el("span", "c-icon", c.icon)); btn.appendChild(el("span", "c-de", c.de)); btn.appendChild(el("span", "c-ar", c.ar)); btn.appendChild(el("span", "c-count", count + " كلمة")); btn.addEventListener("click", () => openCategory(c.id)); grid.appendChild(btn); }); }
  function renderWorksheets() {
    const list = $("worksheetList"); list.innerHTML = "";
    (window.KH_WORKSHEETS || []).forEach((w) => {
      const card = el("article", "worksheet-card");
      const head = el("div", "worksheet-head");
      head.appendChild(el("strong", "worksheet-title", w.title));
      head.appendChild(el("span", "worksheet-de", w.de));
      card.appendChild(head);
      card.appendChild(el("p", "worksheet-task", w.task));
      const meta = el("div", "worksheet-meta", "المدة: " + w.duration + " · صفحة الدليل: " + w.page);
      card.appendChild(meta);
      if (w.link) { const a = el("a", "worksheet-link", "افتح التمرين الخارجي ↗"); a.href = w.link; a.target = "_blank"; a.rel = "noopener"; card.appendChild(a); }
      list.appendChild(card);
    });
  }
  function openCategory(catId) { const c = catOf(catId); $("cardsTitle").textContent = c.ar + " · " + c.de; const grid = $("cardGrid"); grid.innerHTML = ""; ITEMS.filter((i) => i.cat === catId).forEach((item) => { const card = el("div", "item-card"); card.appendChild(visual(item, false)); card.appendChild(el("div", "de", item.de)); card.appendChild(el("div", "ar", item.ar)); card.addEventListener("click", () => openModal(item)); grid.appendChild(card); }); show("cards"); }
  let modalItem = null;
  function openModal(item) { modalItem = item; const old = $("modalVisual"); const fresh = visual(item, true); fresh.id = "modalVisual"; old.replaceWith(fresh); $("modalDe").textContent = item.de; $("modalAr").textContent = item.ar;
    const sourceBox = $("modalSource"); sourceBox.innerHTML = "";
    const credit = item.cat === "respiratory" ? null : (window.KH_IMAGE_CREDITS || []).find(c => item.img && item.img.includes(encodeURIComponent(c.file)));
    if (credit) { const link = el("a", "", "مصدر الصورة والترخيص"); link.href = credit.source; link.target = "_blank"; link.rel = "noopener"; sourceBox.appendChild(link); sourceBox.appendChild(el("span", "", " · " + credit.license)); }
    $("modal").hidden = false; }
  $("closeModal").addEventListener("click", () => ($("modal").hidden = true));
  $("modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("modal").hidden = true; });
  $("speakBtn").addEventListener("click", () => speak(modalItem && modalItem.de));
  function speak(text) { if (!text || !("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, "").split("/")[0]); u.lang = "de-DE"; u.rate = 0.9; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); }
  let quiz = null;
  function prepareQuizSetup() { const sel = $("quizCat"); sel.innerHTML = ""; sel.appendChild(new Option("كل الفئات · Alle Kategorien", "all")); CATS.forEach((c) => sel.appendChild(new Option(c.ar + " · " + c.de, c.id))); }
  document.querySelectorAll("#quizCount button").forEach((b) => b.addEventListener("click", () => { document.querySelectorAll("#quizCount button").forEach((x) => x.classList.remove("on")); b.classList.add("on"); }));
  function buildQuestion(item, pool) { const isPhrase = item.cat === "questions"; const sameCat = pool.filter((i) => i.cat === item.cat && i.de !== item.de); const others = pool.filter((i) => i.de !== item.de); const distractorsSource = shuffle(sameCat.length >= 3 ? sameCat : others); const seen = new Set([item.de]); const distractors = []; for (const d of distractorsSource) { if (distractors.length === 3) break; if (!seen.has(d.de)) { seen.add(d.de); distractors.push(d.de); } } const options = shuffle([item.de, ...distractors]); if (!isPhrase && item.img) return { kind: "visual", item, options, prompt: "ما اسم هذا بالألمانية؟" }; return { kind: "text", item, options, prompt: item.ar }; }
  $("startQuiz").addEventListener("click", () => { const catId = $("quizCat").value; const activeBtn = document.querySelector("#quizCount button.on"); const n = Number(activeBtn ? activeBtn.dataset.n : 10); const pool = catId === "all" ? ITEMS : ITEMS.filter((i) => i.cat === catId); const picked = shuffle(pool).slice(0, n > 0 ? Math.min(n, pool.length) : pool.length); quiz = { questions: picked.map((it) => buildQuestion(it, ITEMS)), index: 0, score: 0, wrong: [] }; show("quizRun"); renderQuestion(); });
  function renderQuestion() { const q = quiz.questions[quiz.index]; const total = quiz.questions.length; $("bar").style.width = (quiz.index / total) * 100 + "%"; $("counter").textContent = (quiz.index + 1) + " / " + total; const v = $("qVisual"); v.innerHTML = ""; v.style.display = q.kind === "visual" ? "flex" : "none"; if (q.kind === "visual") { const content = visual(q.item, true); v.appendChild(content.firstChild); } $("qText").textContent = q.prompt; const opts = $("options"); opts.innerHTML = ""; q.options.forEach((o) => { const b = el("button", "opt", o); b.addEventListener("click", () => answer(b, o)); opts.appendChild(b); }); $("feedback").textContent = ""; $("feedback").className = "feedback"; $("nextQ").hidden = true; $("nextQ").textContent = quiz.index === total - 1 ? "عرض النتيجة ›" : "التالي ›"; }
  function answer(btn, chosen) { const q = quiz.questions[quiz.index]; const correct = q.item.de; document.querySelectorAll("#options .opt").forEach((b) => { b.disabled = true; if (b.textContent === correct) b.classList.add("correct"); }); if (chosen === correct) { quiz.score++; $("feedback").textContent = "Richtig! ✔ صحيح"; $("feedback").classList.add("ok"); } else { btn.classList.add("wrong"); quiz.wrong.push({ item: q.item, chosen, prompt: q.prompt }); $("feedback").textContent = "Falsch ✘ خطأ"; $("feedback").classList.add("bad"); } $("nextQ").hidden = false; }
  $("nextQ").addEventListener("click", () => { quiz.index++; if (quiz.index >= quiz.questions.length) return showResult(); renderQuestion(); });
  function showResult() { const total = quiz.questions.length; $("bar").style.width = "100%"; $("score").textContent = quiz.score + " / " + total; const pct = total ? quiz.score / total : 0; $("resultMsg").textContent = pct >= 0.9 ? "ممتاز! 🎉 Ausgezeichnet!" : pct >= 0.6 ? "جيد جدًا 👍 Gut gemacht!" : "استمر في التدريب 💪 Weiter üben!"; const list = $("wrongList"); list.innerHTML = ""; if (!quiz.wrong.length) list.appendChild(el("li", "", "لا توجد أخطاء ✔")); quiz.wrong.forEach((w) => { const li = el("li"); li.appendChild(el("span", "yours", "✘ " + w.chosen)); li.appendChild(el("span", "right", "✔ " + w.item.de)); list.appendChild(li); }); show("quizResult"); }
  $("retry").addEventListener("click", () => { prepareQuizSetup(); show("quizSetup"); });
  renderCategories(); prepareQuizSetup();
})();