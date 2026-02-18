

(function () {
  function getQueryParam(name) {
    const url = new URL(window.location.href);
    return url.searchParams.get(name);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function safeText(el, text) {
    if (!el) return;
    el.textContent = text ?? "";
  }

  const ALL = Array.isArray(window.STONES) ? window.STONES : [];

  const id = getQueryParam("id");
  const stone = ALL.find((s) => s.id === id);

  if (!stone) {
    document.body.innerHTML = `
      <div style="padding:24px; color:white; font-family:system-ui;">
        <h1>Profiel niet gevonden</h1>
        <p>Geen geldig profiel-id in de URL. Voorbeeld: <code>?id=schoolholm-26-01</code></p>
      </div>
    `;
    return;
  }



  safeText(byId("name"), stone.name);
  safeText(byId("address"), stone.address || "");
  safeText(byId("subtitle"), stone.city ? `Stolperstein • ${stone.city}` : "Stolperstein");

  safeText(byId("groupPill"), stone.address || "—");
  safeText(byId("idPill"), stone.id || "—");

  safeText(byId("born"), stone.born_full || stone.born || "—");
  safeText(byId("bornPlace"), stone.birth_place || " ");

  safeText(byId("deported"), stone.deported || "—");
  safeText(byId("deportedFrom"), stone.deported_from || " ");

  safeText(byId("murdered"), stone.murdered || "—");
  safeText(byId("diedWhere"), stone.died_where || " ");

  safeText(byId("storyIntro"), stone.storyIntro || stone.details || "—");
  safeText(byId("storyBefore"), stone.storyBefore || "—");
  safeText(byId("storyDuring"), stone.storyDuring || "—");
  safeText(byId("storyWhyHere"), stone.storyWhyHere || "—");
  safeText(byId("quoteText"), stone.quote || "—");

  const sourcesList = byId("sourcesList");
  if (sourcesList) {
    sourcesList.innerHTML = "";
    const src = Array.isArray(stone.sources) ? stone.sources : [];
    if (src.length) {
      src.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        sourcesList.appendChild(li);
      });
    }
  }



  const photos = Array.isArray(stone.photos) ? stone.photos : [];
  const imgEl = byId("slideImg");
  const dotsEl = byId("slideDots");
  const hintEl = byId("slideHint");

  let idx = 0;

  function renderSlide() {
    if (!imgEl) return;

    if (!photos.length) {
      imgEl.removeAttribute("src");
      imgEl.alt = "Geen afbeeldingen toegevoegd.";
      if (hintEl) hintEl.textContent = "Geen afbeeldingen toegevoegd voor dit profiel.";
      if (dotsEl) dotsEl.innerHTML = "";
      return;
    }

    imgEl.src = photos[idx];
    imgEl.alt = `Afbeelding ${idx + 1} bij ${stone.name}`;

    if (dotsEl) {
      dotsEl.querySelectorAll("button").forEach((b, i) => {
        b.classList.toggle("active", i === idx);
        b.setAttribute("aria-current", i === idx ? "true" : "false");
      });
    }
  }

  if (dotsEl) {
    dotsEl.innerHTML = "";
    photos.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slide-dot";
      b.setAttribute("aria-label", `Ga naar afbeelding ${i + 1}`);
      b.addEventListener("click", () => {
        idx = i;
        renderSlide();
        startAutoSlideshow();
      });
      dotsEl.appendChild(b);
    });
  }

  if (hintEl && photos.length) hintEl.textContent = "Klik/tap op de bolletjes om te wisselen.";

  renderSlide();

  let slideTimer = null;

  function startAutoSlideshow() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = null;
    if (!photos || photos.length <= 1) return;

    slideTimer = setInterval(() => {
      idx = (idx + 1) % photos.length;
      renderSlide();
    }, 5000);
  }

  function stopAutoSlideshow() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = null;
  }

  startAutoSlideshow();
  window.addEventListener("beforeunload", stopAutoSlideshow);



  const list = ALL.filter((s) => s.id && s.id !== "schoolholm-hub");

  function goTo(offset) {
    const curIndex = list.findIndex((s) => s.id === stone.id);
    if (curIndex < 0) return;
    const nextIndex = (curIndex + offset + list.length) % list.length;
    const nextStone = list[nextIndex];
    window.location.href = `profile.html?id=${encodeURIComponent(nextStone.id)}`;
  }

  const prevBtn = byId("prevBtn");
  const nextBtn = byId("nextBtn");

  prevBtn?.addEventListener("click", () => goTo(-1));
  nextBtn?.addEventListener("click", () => goTo(+1));



  const speakBtn = byId("speakBtn");

  let speaking = false;
  let queuedParts = [];
  let queuedIndex = 0;

  function stopSpeak() {
    speaking = false;
    queuedParts = [];
    queuedIndex = 0;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function getDutchVoice() {
    const voices = window.speechSynthesis.getVoices?.() || [];
    return voices.find((v) => (v.lang || "").toLowerCase().startsWith("nl")) || null;
  }

  function splitIntoChunks(text, maxLen = 220) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];

    const sentences = clean.split(/(?<=[.!?])\s+/);
    const chunks = [];
    let buf = "";

    for (const s of sentences) {
      if (!s) continue;
      const candidate = (buf ? buf + " " : "") + s;

      if (candidate.length <= maxLen) {
        buf = candidate;
      } else {
        if (buf) chunks.push(buf);
        if (s.length > maxLen) {
          let start = 0;
          while (start < s.length) {
            chunks.push(s.slice(start, start + maxLen));
            start += maxLen;
          }
          buf = "";
        } else {
          buf = s;
        }
      }
    }
    if (buf) chunks.push(buf);

    return chunks;
  }

  function formatLine(label, value) {
    const v = String(value || "").trim();
    if (!v || v === "—") return "";
    return `${label}: ${v}.`;
  }

  function buildFullProfileText(st) {
    const lines = [];

    if (st.name) lines.push(st.name);
    if (st.address) lines.push(`Adres: ${st.address}.`);
    if (st.city) lines.push(`Plaats: ${st.city}.`);

    lines.push("Tijdlijn.");
    lines.push(formatLine("Geboren", st.born_full || st.born));
    lines.push(formatLine("Geboorteplaats", st.birth_place));
    lines.push(formatLine("Gedeporteerd", st.deported));
    lines.push(formatLine("Vanuit", st.deported_from));
    lines.push(formatLine("Vermoord of overleden", st.murdered));
    lines.push(formatLine("Locatie", st.died_where));

    lines.push("Verhaal.");
    if (st.storyIntro) lines.push(st.storyIntro);
    else if (st.details) lines.push(st.details);

    if (st.storyBefore && st.storyBefore !== "—") lines.push(`Voor de oorlog. ${st.storyBefore}`);
    if (st.storyDuring && st.storyDuring !== "—") lines.push(`Wat er gebeurde. ${st.storyDuring}`);
    if (st.storyWhyHere && st.storyWhyHere !== "—") lines.push(`Waarom deze steen hier ligt. ${st.storyWhyHere}`);

    if (st.quote && st.quote !== "—") {
      lines.push("Citaat.");
      lines.push(st.quote);
    }

    const src = Array.isArray(st.sources) ? st.sources : [];
    if (src.length) {
      lines.push("Bronnen.");
      src.forEach((s, i) => lines.push(`Bron ${i + 1}. ${s}`));
    }

    return lines.filter(Boolean).join(" ");
  }

  function speakNextFromQueue(voice) {
    if (!speaking) return;
    if (queuedIndex >= queuedParts.length) {
      speaking = false;
      return;
    }

    const u = new SpeechSynthesisUtterance(queuedParts[queuedIndex]);
    u.lang = "nl-NL";
    u.rate = 0.95;
    u.pitch = 1;
    if (voice) u.voice = voice;

    u.onend = () => {
      queuedIndex++;
      speakNextFromQueue(voice);
    };
    u.onerror = () => {
      speaking = false;
    };

    window.speechSynthesis.speak(u);
  }

  function startSpeakFullProfile() {
    if (!("speechSynthesis" in window)) return;

    stopSpeak();
    speaking = true;

    const fullText = buildFullProfileText(stone);
    queuedParts = splitIntoChunks(fullText, 220);
    queuedIndex = 0;

    const tryStart = () => {
      const voice = getDutchVoice();
      if (!queuedParts.length) {
        speaking = false;
        return;
      }
      speakNextFromQueue(voice);
    };

    tryStart();

    const onVoices = () => {
      if (!speaking) return;
      if (window.speechSynthesis.speaking) return;
      tryStart();
    };

    window.speechSynthesis.onvoiceschanged = onVoices;
  }

  speakBtn?.addEventListener("click", startSpeakFullProfile);



  function getFocusable() {
    const selector = [
      "a[href]",
      "button:not([disabled])",
      "[role='button']",
      "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    const els = Array.from(document.querySelectorAll(selector))
      .filter((el) => el.offsetParent !== null);

    return els;
  }

  function setJoyFocus(el) {
    if (!el) return;
    document.querySelectorAll(".joy-focus").forEach((x) => x.classList.remove("joy-focus"));
    el.classList.add("joy-focus");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function moveFocus(dir) {
    const els = getFocusable();
    if (!els.length) return;

    const active = document.activeElement;
    let i = els.indexOf(active);
    if (i < 0) i = 0;

    if (dir === "prev") i = (i - 1 + els.length) % els.length;
    else i = (i + 1) % els.length;

    setJoyFocus(els[i]);
  }

  function activateFocused() {
    let el = document.activeElement;
    if (!el || el === document.body) {
      const els = getFocusable();
      if (!els.length) return;
      el = els[0];
      setJoyFocus(el);
    }
    if (!el) return;

    if (typeof el.click === "function") el.click();
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  }

  setTimeout(() => {
    const startEl = speakBtn || nextBtn || prevBtn || document.querySelector("a.back");
    if (startEl) setJoyFocus(startEl);
  }, 50);

  document.addEventListener("keydown", (e) => {
    const k = e.key;

    if (k === "Escape") {
      stopSpeak();
      return;
    }

    if (k === "Enter" || k === "NumpadEnter") {
      e.preventDefault();
      startSpeakFullProfile();
      return;
    }

    if (k === " " || k === "Spacebar") {
      e.preventDefault();
      activateFocused();
      return;
    }

    if (k === "ArrowLeft" || k === "Left" || k === "ArrowUp" || k === "Up") {
      e.preventDefault();
      moveFocus("prev");
      return;
    }
    if (k === "ArrowRight" || k === "Right" || k === "ArrowDown" || k === "Down") {
      e.preventDefault();
      moveFocus("next");
      return;
    }
  }, true);
})();
