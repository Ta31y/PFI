

(function () {
  const startBtn = document.getElementById("startBtn");
  const howBtn = document.getElementById("howBtn");
  const helpBtn = document.getElementById("helpBtn");
  const silentBtn = document.getElementById("silentBtn");

  const focusables = [startBtn, howBtn, silentBtn, helpBtn].filter(Boolean);
  let focusIndex = 0;

  let soundOn = true;
  let speaking = false;



  function getDutchVoice() {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    return (
      voices.find((v) => (v.lang || "").toLowerCase() === "nl-nl") ||
      voices.find((v) => (v.lang || "").toLowerCase().startsWith("nl")) ||
      null
    );
  }

  function splitIntoChunks(text, maxLen = 180) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const sentences = clean.split(/(?<=[.!?])\s+/);
    const chunks = [];
    let buf = "";
    for (const s of sentences) {
      const candidate = (buf ? buf + " " : "") + s;
      if (candidate.length <= maxLen) buf = candidate;
      else {
        if (buf) chunks.push(buf);
        buf = s;
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  }

  function stopSpeak() {
    speaking = false;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speakQueueNL(fullText) {
    if (!soundOn) return;
    if (!("speechSynthesis" in window)) return;

    stopSpeak();
    speaking = true;

    const voice = getDutchVoice();
    const parts = splitIntoChunks(fullText, 180);

    let i = 0;
    const speakNext = () => {
      if (!speaking) return;
      if (i >= parts.length) {
        speaking = false;
        return;
      }

      const u = new SpeechSynthesisUtterance(parts[i]);
      u.lang = "nl-NL";
      u.rate = 0.93;
      u.pitch = 1.02;
      if (voice) u.voice = voice;

      u.onend = () => {
        i++;
        speakNext();
      };
      u.onerror = () => {
        speaking = false;
      };

      window.speechSynthesis.speak(u);
    };

    setTimeout(speakNext, 50);
  }

  const HOW_TEXT =
    "Dit interactieve bord helpt je om Stolpersteine in Groningen te ontdekken en de persoonlijke verhalen achter de namen te lezen. " +
    "Op de kaart zie je waar de stenen liggen en kun je een naam selecteren om meer te leren over het leven van de persoon die daar wordt herdacht. " +
    "De Schoolholm vormt het centrale punt van dit bord. Deze locatie vertelt het gezamenlijke verhaal van de bewoners van Beth Zekenim en laat zien hoe één plek meerdere levens en herinneringen met elkaar verbindt. " +
    "Uitleg. Gebruik de pijltjes om door het scherm te bewegen. Druk op spatie om een keuze te maken. Kies Start om naar de kaart te gaan.";



  function focusAt(i) {
    if (!focusables.length) return;
    focusIndex = (i + focusables.length) % focusables.length;
    const el = focusables[focusIndex];
    el?.focus({ preventScroll: true });
  }

  function activateFocusedElement() {
    let el = document.activeElement;

    if (!el || el === document.body) {
      focusAt(focusIndex);
      el = document.activeElement;
    }

    if (!el || el === document.body) return;

    if (typeof el.click === "function") el.click();
  }



  startBtn?.addEventListener("click", () => {
    window.location.href = "map.html";
  });

  howBtn?.addEventListener("click", () => speakQueueNL(HOW_TEXT));
  helpBtn?.addEventListener("click", () => speakQueueNL(HOW_TEXT));

  silentBtn?.addEventListener("click", () => {
    soundOn = !soundOn;
    silentBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    silentBtn.textContent = soundOn ? "Geluid: aan" : "Geluid: uit";
    if (!soundOn) stopSpeak();
    else speakQueueNL("Geluid staat aan.");
  });



  document.addEventListener(
    "keydown",
    (e) => {
      const k = e.key;

      if (k === "ArrowRight" || k === "Right" || k === "ArrowDown" || k === "Down") {
        e.preventDefault();
        focusAt(focusIndex + 1);
        return;
      }

      if (k === "ArrowLeft" || k === "Left" || k === "ArrowUp" || k === "Up") {
        e.preventDefault();
        focusAt(focusIndex - 1);
        return;
      }

      if (k === " " || k === "Spacebar") {
        e.preventDefault();
        activateFocusedElement();
        return;
      }

      if (k === "Enter" || k === "NumpadEnter") {
        e.preventDefault();
        return;
      }

      if (k === "Escape") {
        stopSpeak();
        return;
      }
    },
    true
  );


  const SLIDES = [
    "images/2.jpg",
    "images/3.jpg",
    "images/4.jpg",
    "images/5.jpg",
    "images/1.jpg",
  ];

  const imgEl = document.getElementById("introSlideImg");
  const dotsEl = document.getElementById("introSlideDots");

  let slideIndex = 0;
  let timer = null;

  function renderSlide() {
    if (!imgEl) return;
    if (!SLIDES.length) {
      imgEl.removeAttribute("src");
      imgEl.alt = "Geen intro-afbeeldingen toegevoegd.";
      if (dotsEl) dotsEl.innerHTML = "";
      return;
    }

    imgEl.src = SLIDES[slideIndex];
    imgEl.alt = `Intro afbeelding ${slideIndex + 1}`;

    if (dotsEl) {
      dotsEl.querySelectorAll("button").forEach((b, i) => {
        b.classList.toggle("active", i === slideIndex);
        b.setAttribute("aria-current", i === slideIndex ? "true" : "false");
      });
    }
  }

  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = "";
    SLIDES.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slide-dot";
      b.setAttribute("aria-label", `Ga naar afbeelding ${i + 1}`);
      b.addEventListener("click", () => {
        slideIndex = i;
        renderSlide();
        startAuto();
      });
      dotsEl.appendChild(b);
    });
  }

  function startAuto() {
    if (timer) clearInterval(timer);
    if (SLIDES.length <= 1) return;
    timer = setInterval(() => {
      slideIndex = (slideIndex + 1) % SLIDES.length;
      renderSlide();
    }, 5000);
  }

  focusAt(0);

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  buildDots();
  renderSlide();
  startAuto();
})();
