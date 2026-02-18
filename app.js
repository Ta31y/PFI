(function () {
  const PROVINCE_CENTER = [53.25, 6.75];
  const PROVINCE_ZOOM = 10;

  const SCHOOLHOLM_CENTER = [53.2152025314538, 6.563798386895107];
  const SCHOOLHOLM_ZOOM = 17;

  const map = L.map("map", {
    zoomControl: false,
    scrollWheelZoom: true,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
  }).setView(PROVINCE_CENTER, PROVINCE_ZOOM);

  map.keyboard.disable();

  L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    {
      attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 20,
    },
  ).addTo(map);

  L.control.zoom({ position: "bottomright" }).addTo(map);

  function isSchoolholmStone(stone) {
    return typeof stone.id === "string" && stone.id.startsWith("schoolholm-");
  }

  function isFolkingStone(stone) {
    return typeof stone.id === "string" && stone.id.startsWith("folking-");
  }

  function isSchoolholm38(stone) {
    return (
      typeof stone.id === "string" && stone.id.startsWith("schoolholm-26-")
    );
  }

  function isFunctionalStone(stone) {
    if (!stone || !stone.id) return false;
    return stone.id === "schoolholm-hub" || isFolkingStone(stone);
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[m],
    );
  }

  function profileUrl(stone) {
    return `profile.html?id=${encodeURIComponent(stone.id)}`;
  }

  function popupHtml(stone) {
    return `
      <div>
        <p class="popup-title">${escapeHtml(stone.name)}</p>
        <p class="popup-meta">${escapeHtml(stone.address)}</p>
        <p class="popup-meta">
          Geboren: ${escapeHtml(stone.born)} •
          Gedeporteerd: ${escapeHtml(stone.deported)} •
          Vermoord: ${escapeHtml(stone.murdered)}
        </p>
        <a class="popup-link" href="${profileUrl(stone)}">Bekijk profiel</a>
      </div>
    `;
  }

  function getSchoolholmPeople() {
    return STONES.filter(isSchoolholm38);
  }

  function getSchoolholmHubStone() {
    return {
      id: "schoolholm-hub",
      name: "Schoolholm 26 (Beth Zekenim)",
      address: "Schoolholm 26, Groningen (Beth Zekenim)",
      city: "Groningen",
      lat: SCHOOLHOLM_CENTER[0],
      lng: SCHOOLHOLM_CENTER[1],
      born: "—",
      deported: "—",
      murdered: "—",
    };
  }

  const hubModal = document.getElementById("schoolholmHubModal");
  const hubBackdrop = hubModal?.querySelector(".modal-backdrop");
  const hubClose = document.getElementById("hubClose");
  const hubList = document.getElementById("hubList");

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("open");
    modalEl.setAttribute("aria-hidden", "false");
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("open");
    modalEl.setAttribute("aria-hidden", "true");
  }

  function isHubOpen() {
    return !!hubModal?.classList.contains("open");
  }

  function speakNL(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(String(text || ""));
    u.lang = "nl-NL";
    u.rate = 0.95;
    u.pitch = 1;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const dutch = voices.find((v) =>
      (v.lang || "").toLowerCase().startsWith("nl"),
    );
    if (dutch) u.voice = dutch;

    window.speechSynthesis.speak(u);
  }

  let hubPeople = [];
  let hubActive = 0;
  const HUB_COLS = 2;

  function hubApplyHighlight() {
    if (!hubList) return;

    const CLOSE_IDX = hubPeople.length;

    hubList
      .querySelectorAll(".hub-item.hub-active")
      .forEach((el) => el.classList.remove("hub-active"));

    hubClose?.classList.remove("hub-close-active");

    if (hubActive === CLOSE_IDX) {
      hubClose?.classList.add("hub-close-active");
      hubClose?.focus?.({ preventScroll: true });
      speakNL("Sluiten");
      return;
    }

    const el = hubList.querySelector(`.hub-item[data-idx="${hubActive}"]`);
    if (el) {
      el.classList.add("hub-active");
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });

      const nm = el.querySelector(".hub-name")?.textContent || "";
      if (nm) speakNL(nm);
    }
  }

  function hubOpenProfile() {
    const stone = hubPeople[hubActive];
    if (!stone) return;
    window.location.href = profileUrl(stone);
  }

  function buildHubList() {
    if (!hubList) return;

    hubPeople = getSchoolholmPeople();
    hubActive = 0;
    hubList.innerHTML = "";

    hubPeople.forEach((p, idx) => {
      const item = document.createElement("div");
      item.className = "hub-item";
      item.dataset.idx = String(idx);
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");

      item.innerHTML = `
        <div class="hub-name">
          <span class="hub-stone-icon" aria-hidden="true"></span>
          ${escapeHtml(p.name)}
        </div>
        <div class="hub-meta">${escapeHtml(p.address)}</div>
      `;

      item.addEventListener("click", () => {
        hubActive = idx;
        hubApplyHighlight();
        hubOpenProfile();
      });

      hubList.appendChild(item);
    });

    hubApplyHighlight();
  }

  function openHubModal() {
    buildHubList();
    openModal(hubModal);
    hubApplyHighlight();
  }

  function closeHubModal() {
    closeModal(hubModal);
  }

  hubClose?.addEventListener("click", closeHubModal);
  hubBackdrop?.addEventListener("click", closeHubModal);

  function squareIcon(isSchoolholm) {
    return L.divIcon({
      className: "",
      iconSize: isSchoolholm ? [22, 22] : [18, 18],
      iconAnchor: isSchoolholm ? [11, 11] : [9, 9],
      html: `
        <div style="
          width:${isSchoolholm ? 22 : 18}px;
          height:${isSchoolholm ? 22 : 18}px;
          border-radius:4px;
          background: rgba(255,211,106,0.95);
          border: 2px solid rgba(0,0,0,0.45);
          box-shadow: 0 6px 14px rgba(0,0,0,0.35);
        "></div>
      `,
    });
  }

  function squareIconActive(isSchoolholm) {
    return L.divIcon({
      className: "",
      iconSize: isSchoolholm ? [22, 22] : [18, 18],
      iconAnchor: isSchoolholm ? [11, 11] : [9, 9],
      html: `
        <div style="
          width:${isSchoolholm ? 22 : 18}px;
          height:${isSchoolholm ? 22 : 18}px;
          border-radius:4px;
          background: rgba(255,211,106,0.95);
          border: 2px solid rgba(0,0,0,0.45);
          box-shadow:
            0 0 0 3px rgba(255,255,120,0.95),
            0 0 18px rgba(255,255,120,0.85),
            0 6px 14px rgba(0,0,0,0.35);
        "></div>
      `,
    });
  }

  const markers = new Map();
  const layerGroup = L.layerGroup().addTo(map);

  function getMapDataset() {
    const hub = getSchoolholmHubStone();
    return [hub, ...STONES.filter((s) => !isSchoolholm38(s))];
  }

  function getFunctionalDataset() {
    const hub = getSchoolholmHubStone();
    const folking = STONES.filter((s) => isFolkingStone(s));
    return [hub, ...folking];
  }

  function renderMarkers(items) {
    layerGroup.clearLayers();
    markers.clear();

    for (const stone of items) {
      const isHub = stone.id === "schoolholm-hub";
      const functional = isFunctionalStone(stone);
      const iconIsSchoolholm = isHub ? true : isSchoolholmStone(stone);

      const marker = L.marker([stone.lat, stone.lng], {
        icon: squareIcon(iconIsSchoolholm),
        keyboard: false,
        interactive: functional,
      });

      if (isHub) {
        marker.bindPopup(
          `
            <div>
              <p class="popup-title">Schoolholm 26 (Beth Zekenim)</p>
              <p class="popup-meta">
                Klik om alle <b>38 Stolpersteine</b> op deze locatie te bekijken.
              </p>
            </div>
          `,
          { closeButton: true },
        );
      } else if (isFolkingStone(stone)) {
        marker.bindPopup(popupHtml(stone), { closeButton: true });
      }

      marker.addTo(layerGroup);
      markers.set(stone.id, marker);
    }
  }

  let navItems = [];
  let activeStoneId = "schoolholm-hub";

  function refreshNavItems() {
    navItems = getFunctionalDataset();
    if (!navItems.length) return;

    if (!navItems.some((s) => s.id === activeStoneId)) {
      activeStoneId = navItems[0].id;
    }
  }

  function getActiveStone() {
    return navItems.find((s) => s.id === activeStoneId) || null;
  }

  function resetAllMarkerIcons() {
    markers.forEach((marker, id) => {
      if (id === "schoolholm-hub") {
        marker.setIcon(squareIcon(true));
        return;
      }
      const stone = STONES.find((s) => s.id === id);
      if (!stone) return;
      marker.setIcon(squareIcon(isSchoolholmStone(stone)));
    });
  }

  function applyActiveHighlight() {
    resetAllMarkerIcons();
    const m = markers.get(activeStoneId);
    if (!m) return;

    if (activeStoneId === "schoolholm-hub") {
      m.setIcon(squareIconActive(true));
      return;
    }

    const stone = STONES.find((s) => s.id === activeStoneId);
    if (stone) m.setIcon(squareIconActive(isSchoolholmStone(stone)));
  }

  function focusStoneOnMap(stoneId) {
    const m = markers.get(stoneId);
    if (!m) return;

    const ll = m.getLatLng();

    if (stoneId === "schoolholm-hub") {
      map.setView(ll, Math.max(map.getZoom(), 17), { animate: true });
      m.openPopup();
      return;
    }

    map.setView(ll, Math.max(map.getZoom(), 16), { animate: true });
    m.openPopup();
  }

  function approxDistScore(dx, dy, dir) {
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dir === "up" || dir === "down") return dist + Math.abs(dx) * 2.2;
    return dist + Math.abs(dy) * 2.2;
  }

  function findNextStoneByDirection(dir) {
    refreshNavItems();
    const cur = getActiveStone();
    if (!cur) return null;

    let best = null;
    let bestScore = Infinity;

    for (const s of navItems) {
      if (s.id === cur.id) continue;

      const dy = s.lat - cur.lat;
      const dx = s.lng - cur.lng;

      if (dir === "up" && dy <= 0) continue;
      if (dir === "down" && dy >= 0) continue;
      if (dir === "left" && dx >= 0) continue;
      if (dir === "right" && dx <= 0) continue;

      const score = approxDistScore(dx, dy, dir);
      if (score < bestScore) {
        bestScore = score;
        best = s;
      }
    }

    return best;
  }

  function setActiveStone(stone) {
    if (!stone) return;

    activeStoneId = stone.id;
    applyActiveHighlight();
    focusStoneOnMap(activeStoneId);

    if (activeStoneId === "schoolholm-hub") {
      speakNL("Schoolholm. Druk op knopje 1 om namen te openen.");
    } else {
      speakNL(`${stone.name}. ${stone.address}`);
    }
  }

  function performSelect() {
    if (isHubOpen()) {
      const CLOSE_IDX = hubPeople.length;

      if (hubActive === CLOSE_IDX) {
        closeHubModal();
        return;
      }

      hubOpenProfile();
      return;
    }

    refreshNavItems();
    const cur = getActiveStone();
    if (!cur) return;

    if (cur.id === "schoolholm-hub") {
      openHubModal();
      return;
    }

    window.location.href = profileUrl(cur);
  }

  const mapEl = document.getElementById("map");
  if (mapEl) mapEl.setAttribute("tabindex", "0");

  window.addEventListener(
    "keydown",
    (e) => {
      const k = e.key;

      if (isHubOpen()) {
        const CLOSE_IDX = hubPeople.length;

        if (k === "Escape") {
          e.preventDefault();
          closeHubModal();
          return;
        }

        if (k === "ArrowLeft" || k === "Left") {
          e.preventDefault();
          if (hubActive === CLOSE_IDX) return;
          hubActive = Math.max(0, hubActive - 1);
          hubApplyHighlight();
          return;
        }
        if (k === "ArrowRight" || k === "Right") {
          e.preventDefault();
          if (hubActive === CLOSE_IDX) return;
          hubActive = Math.min(hubPeople.length - 1, hubActive + 1);
          hubApplyHighlight();
          return;
        }

        if (k === "ArrowUp" || k === "Up") {
          e.preventDefault();

          if (hubActive !== CLOSE_IDX && hubActive < HUB_COLS) {
            hubActive = CLOSE_IDX;
            hubApplyHighlight();
            return;
          }

          if (hubActive === CLOSE_IDX) {
            hubActive = 0;
            hubApplyHighlight();
            return;
          }

          hubActive = Math.max(0, hubActive - HUB_COLS);
          hubApplyHighlight();
          return;
        }

        if (k === "ArrowDown" || k === "Down") {
          e.preventDefault();

          if (hubActive === CLOSE_IDX) {
            hubActive = 0;
            hubApplyHighlight();
            return;
          }

          hubActive = Math.min(hubPeople.length - 1, hubActive + HUB_COLS);
          hubApplyHighlight();
          return;
        }

        if (k === " " || k === "Spacebar") {
          e.preventDefault();
          performSelect();
          return;
        }

        if (k === "Enter" || k === "NumpadEnter") {
          e.preventDefault();
          return;
        }

        return;
      }

      if (k === " " || k === "Spacebar") {
        e.preventDefault();
        performSelect();
        return;
      }

      if (k === "Enter" || k === "NumpadEnter") {
        e.preventDefault();
        return;
      }

      if (k === "ArrowUp" || k === "Up") {
        e.preventDefault();
        const next = findNextStoneByDirection("up");
        if (next) setActiveStone(next);
        return;
      }
      if (k === "ArrowDown" || k === "Down") {
        e.preventDefault();
        const next = findNextStoneByDirection("down");
        if (next) setActiveStone(next);
        return;
      }
      if (k === "ArrowLeft" || k === "Left") {
        e.preventDefault();
        const next = findNextStoneByDirection("left");
        if (next) setActiveStone(next);
        return;
      }
      if (k === "ArrowRight" || k === "Right") {
        e.preventDefault();
        const next = findNextStoneByDirection("right");
        if (next) setActiveStone(next);
        return;
      }
    },
    true,
  );

  renderMarkers(getMapDataset());

  map.setView(SCHOOLHOLM_CENTER, SCHOOLHOLM_ZOOM, { animate: true });

  refreshNavItems();
  const hub = getFunctionalDataset().find((s) => s.id === "schoolholm-hub");
  if (hub) {
    activeStoneId = hub.id;
    applyActiveHighlight();
    focusStoneOnMap(activeStoneId);
    speakNL("Schoolholm. Druk op knopje 1 om namen te openen.");
  }
})();
