/* =====================================================================
   FAMILY TREE VIEWER
   Pure read-only renderer: lays out people from data.js into a
   pannable / zoomable tree, with click-to-expand detail popups.
   Nothing in this file edits data.js — editing happens by changing
   that file directly and pushing to GitHub. See README.md.
===================================================================== */

(function () {
  "use strict";

  // ---------- Layout constants (px) ----------
  const CARD_W = 170;
  const CARD_H = 128;
  const COUPLE_GAP = 22;
  const SIBLING_GAP = 46;
  const ROOT_GAP = 90;
  const ROW_HEIGHT = 230;
  const PADDING = 120;

  const GEN_COLORS = ["#7c3aed", "#0ea5e9", "#f59e0b", "#ec4899", "#10b981", "#ef4444"];
  const AVATAR_PALETTE = ["#7c3aed", "#0ea5e9", "#f59e0b", "#ec4899", "#10b981", "#ef4444", "#6366f1", "#14b8a6"];

  // ---------- Data indexing ----------
  const people = FAMILY_DATA.people;
  const byId = {};
  people.forEach((p) => (byId[p.id] = p));

  document.getElementById("familyTitle").textContent = FAMILY_DATA.familyName || "Family Tree";
  document.title = FAMILY_DATA.familyName || "Family Tree";

  // ---------- Generation resolution (iterative relaxation) ----------
  const generation = {};
  (function resolveGenerations() {
    let changed = true;
    let guard = 0;
    while (changed && guard < people.length + 5) {
      changed = false;
      guard++;
      people.forEach((p) => {
        if (generation[p.id] !== undefined) return;
        const parents = (p.parentIds || []).filter((id) => byId[id]);
        if (parents.length > 0) {
          if (parents.every((id) => generation[id] !== undefined)) {
            generation[p.id] = Math.max(...parents.map((id) => generation[id])) + 1;
            changed = true;
          }
        } else if (
          parents.length === 0 &&
          p.spouseId &&
          byId[p.spouseId] &&
          (byId[p.spouseId].parentIds || []).filter((id) => byId[id]).length === 0
        ) {
          // true founder couple: neither spouse has recorded parents
          generation[p.id] = 0;
          changed = true;
        } else if (p.spouseId && byId[p.spouseId] && generation[p.spouseId] !== undefined) {
          generation[p.id] = generation[p.spouseId];
          changed = true;
        } else if (parents.length === 0 && !p.spouseId) {
          generation[p.id] = 0;
          changed = true;
        }
      });
    }
    // anything left unresolved (e.g. two married-in founders with no parents) -> 0
    people.forEach((p) => {
      if (generation[p.id] === undefined) generation[p.id] = 0;
    });
  })();

  // ---------- Build "units" (a person, or a couple) ----------
  const unitOf = {}; // personId -> unitKey
  const units = {}; // unitKey -> { members:[ids], generation }

  function coupleKey(a, b) {
    return [a, b].sort().join("+");
  }

  people.forEach((p) => {
    if (unitOf[p.id]) return;
    if (p.spouseId && byId[p.spouseId]) {
      const key = coupleKey(p.id, p.spouseId);
      if (!units[key]) {
        units[key] = { key, members: [p.id, p.spouseId], generation: Math.min(generation[p.id], generation[p.spouseId]) };
      }
      unitOf[p.id] = key;
      unitOf[p.spouseId] = key;
    } else {
      const key = "u:" + p.id;
      units[key] = { key, members: [p.id], generation: generation[p.id] };
      unitOf[p.id] = key;
    }
  });

  // ---------- Parent/child relations between units ----------
  function bloodParentsOfUnit(unit) {
    // the member(s) of this unit who actually have parentIds recorded
    const idsWithParents = unit.members.filter((id) => (byId[id].parentIds || []).some((pid) => byId[pid]));
    if (idsWithParents.length === 0) return [];
    return (byId[idsWithParents[0]].parentIds || []).filter((pid) => byId[pid]);
  }

  Object.values(units).forEach((unit) => {
    const parentPeople = bloodParentsOfUnit(unit);
    if (parentPeople.length > 0) {
      unit.parentUnitKey = unitOf[parentPeople[0]];
    } else {
      unit.parentUnitKey = null;
    }
  });

  const childrenOfUnit = {}; // unitKey -> [unitKey]
  Object.values(units).forEach((unit) => {
    if (unit.parentUnitKey) {
      (childrenOfUnit[unit.parentUnitKey] = childrenOfUnit[unit.parentUnitKey] || []).push(unit.key);
    }
  });
  // stable left-to-right order: by average birth year of children's own members
  function avgBirth(unitKey) {
    const members = units[unitKey].members.map((id) => byId[id]);
    const years = members.map((m) => m.birthYear).filter((y) => typeof y === "number");
    return years.length ? years.reduce((a, b) => a + b, 0) / years.length : 9999;
  }
  Object.keys(childrenOfUnit).forEach((k) => {
    childrenOfUnit[k].sort((a, b) => avgBirth(a) - avgBirth(b));
  });

  const rootUnits = Object.values(units)
    .filter((u) => !u.parentUnitKey)
    .map((u) => u.key)
    .sort((a, b) => avgBirth(a) - avgBirth(b));

  // ---------- Width computation (Reingold-Tilford style) ----------
  function ownWidth(unitKey) {
    const u = units[unitKey];
    return u.members.length === 2 ? CARD_W * 2 + COUPLE_GAP : CARD_W;
  }

  const widthMemo = {};
  function computeWidth(unitKey) {
    if (widthMemo[unitKey] !== undefined) return widthMemo[unitKey];
    const kids = childrenOfUnit[unitKey] || [];
    let w;
    if (kids.length === 0) {
      w = ownWidth(unitKey);
    } else {
      const childrenWidth = kids.reduce((sum, k) => sum + computeWidth(k), 0) + SIBLING_GAP * (kids.length - 1);
      w = Math.max(ownWidth(unitKey), childrenWidth);
    }
    widthMemo[unitKey] = w;
    return w;
  }
  Object.keys(units).forEach(computeWidth);

  // ---------- X position assignment ----------
  const pos = {}; // unitKey -> { left, width, center }
  function assignX(unitKey, xLeft) {
    const width = widthMemo[unitKey];
    const kids = childrenOfUnit[unitKey] || [];
    let center;
    if (kids.length === 0) {
      center = xLeft + width / 2;
    } else {
      const childrenWidth = kids.reduce((sum, k) => sum + widthMemo[k], 0) + SIBLING_GAP * (kids.length - 1);
      let cursor = xLeft + (width - childrenWidth) / 2;
      const centers = [];
      kids.forEach((k) => {
        assignX(k, cursor);
        centers.push(pos[k].center);
        cursor += widthMemo[k] + SIBLING_GAP;
      });
      center = (Math.min(...centers) + Math.max(...centers)) / 2;
    }
    pos[unitKey] = { left: xLeft, width, center };
  }

  let cursor = 0;
  rootUnits.forEach((key) => {
    assignX(key, cursor);
    cursor += widthMemo[key] + ROOT_GAP;
  });
  const totalWidth = cursor - ROOT_GAP;
  const maxGen = Math.max(0, ...Object.values(units).map((u) => u.generation));
  const totalHeight = (maxGen + 1) * ROW_HEIGHT;

  // ---------- Rendering ----------
  const nodesEl = document.getElementById("nodes");
  const linesEl = document.getElementById("lines");
  const canvasEl = document.getElementById("canvas");
  const viewportEl = document.getElementById("viewport");

  const canvasWidth = totalWidth + PADDING * 2;
  const canvasHeight = totalHeight + PADDING * 2;
  canvasEl.style.width = canvasWidth + "px";
  canvasEl.style.height = canvasHeight + "px";
  linesEl.setAttribute("width", canvasWidth);
  linesEl.setAttribute("height", canvasHeight);
  linesEl.setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`);

  function rowY(gen) {
    return PADDING + gen * ROW_HEIGHT;
  }
  function px(x) {
    return x + PADDING;
  }

  function colorForName(name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
  }
  function initials(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
  }

  const cardEls = {}; // personId -> DOM element
  const svgNS = "http://www.w3.org/2000/svg";

  function makeLine(x1, y1, x2, y2) {
    const l = document.createElementNS(svgNS, "path");
    l.setAttribute("d", `M ${x1} ${y1} L ${x2} ${y2}`);
    l.setAttribute("stroke", "rgba(255,255,255,0.55)");
    l.setAttribute("stroke-width", "2.5");
    l.setAttribute("fill", "none");
    l.setAttribute("stroke-linecap", "round");
    return l;
  }

  // Draw couple + parent/child connectors, then cards
  Object.values(units).forEach((unit) => {
    const p = pos[unit.key];
    const y = rowY(unit.generation);
    const cardTop = y;
    const cardBottom = y + CARD_H;

    if (unit.members.length === 2) {
      const leftX = px(p.center) - ownWidth(unit.key) / 2;
      const midY = cardTop + CARD_H / 2;
      linesEl.appendChild(makeLine(leftX + CARD_W, midY, leftX + CARD_W + COUPLE_GAP, midY));
    }

    // connector to parent unit
    if (unit.parentUnitKey) {
      const parentUnit = units[unit.parentUnitKey];
      const parentPos = pos[unit.parentUnitKey];
      const parentY = rowY(parentUnit.generation) + CARD_H;
      const childTopY = cardTop;
      const midY = parentY + (childTopY - parentY) / 2;
      const parentX = px(parentPos.center);
      const childX = px(p.center);
      linesEl.appendChild(makeLine(parentX, parentY, parentX, midY));
      linesEl.appendChild(makeLine(parentX, midY, childX, midY));
      linesEl.appendChild(makeLine(childX, midY, childX, childTopY));
    }
  });

  // Cards
  Object.values(units).forEach((unit) => {
    const p = pos[unit.key];
    const y = rowY(unit.generation);
    const w = ownWidth(unit.key);
    const leftX = px(p.center) - w / 2;

    unit.members.forEach((id, idx) => {
      const person = byId[id];
      const cardX = unit.members.length === 2 ? leftX + idx * (CARD_W + COUPLE_GAP) : leftX;
      const el = document.createElement("div");
      el.className = "person" + (person.deathYear ? " deceased" : "");
      el.style.left = cardX + "px";
      el.style.top = y + "px";
      el.style.setProperty("--gen-color", GEN_COLORS[unit.generation % GEN_COLORS.length]);
      el.style.setProperty("--avatar-color", colorForName(person.name));

      const avatarInner = person.photo
        ? `<img src="${escapeAttr(person.photo)}" alt="">`
        : initials(person.name);

      el.innerHTML = `
        <div class="avatar">${avatarInner}</div>
        <div class="name">${escapeHtml(person.name)}</div>
        <div class="years">${yearsLabel(person)}</div>
      `;
      el.addEventListener("click", () => openModal(person.id));
      nodesEl.appendChild(el);
      cardEls[id] = el;
    });
  });

  function yearsLabel(p) {
    if (!p.birthYear && !p.deathYear) return "";
    return `${p.birthYear || "?"} – ${p.deathYear || "present"}`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  // ---------- Pan & Zoom ----------
  let scale = 1;
  let tx = 0;
  let ty = 0;
  const MIN_SCALE = 0.08;
  const MAX_SCALE = 2.2;

  function applyTransform() {
    canvasEl.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function fitToScreen(animate) {
    const vw = viewportEl.clientWidth;
    const vh = viewportEl.clientHeight - 60;
    const s = Math.min(vw / canvasWidth, vh / canvasHeight, 1);
    scale = Math.min(MAX_SCALE, s); // no MIN_SCALE floor here: a wide tree must still fit fully
    tx = (vw - canvasWidth * scale) / 2;
    ty = 70 + (vh - canvasHeight * scale) / 2;
    applyTransform();
  }

  window.addEventListener("resize", () => fitToScreen());
  fitToScreen();

  // Mouse drag
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  viewportEl.addEventListener("mousedown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    viewportEl.classList.add("grabbing");
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    tx += e.clientX - lastX;
    ty += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    applyTransform();
    hideHint();
  });
  window.addEventListener("mouseup", () => {
    dragging = false;
    viewportEl.classList.remove("grabbing");
  });

  // Wheel zoom (zoom toward cursor)
  viewportEl.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = viewportEl.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const delta = -e.deltaY * 0.0015;
      zoomAt(cx, cy, delta);
      hideHint();
    },
    { passive: false }
  );

  function zoomAt(cx, cy, delta) {
    const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * (1 + delta)));
    const ratio = newScale / scale;
    tx = cx - (cx - tx) * ratio;
    ty = cy - (cy - ty) * ratio;
    scale = newScale;
    applyTransform();
  }

  // Touch: drag + pinch
  let touchMode = null;
  let touchStart = {};
  viewportEl.addEventListener(
    "touchstart",
    (e) => {
      hideHint();
      if (e.touches.length === 1) {
        touchMode = "pan";
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx, ty };
      } else if (e.touches.length === 2) {
        touchMode = "pinch";
        const [a, b] = e.touches;
        touchStart = {
          dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
          scale,
          midX: (a.clientX + b.clientX) / 2,
          midY: (a.clientY + b.clientY) / 2,
          tx,
          ty,
        };
      }
    },
    { passive: true }
  );
  viewportEl.addEventListener(
    "touchmove",
    (e) => {
      e.preventDefault();
      if (touchMode === "pan" && e.touches.length === 1) {
        tx = touchStart.tx + (e.touches[0].clientX - touchStart.x);
        ty = touchStart.ty + (e.touches[0].clientY - touchStart.y);
        applyTransform();
      } else if (touchMode === "pinch" && e.touches.length === 2) {
        const [a, b] = e.touches;
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, touchStart.scale * (dist / touchStart.dist)));
        const ratio = newScale / scale;
        const rect = viewportEl.getBoundingClientRect();
        const cx = touchStart.midX - rect.left;
        const cy = touchStart.midY - rect.top;
        tx = cx - (cx - tx) * ratio;
        ty = cy - (cy - ty) * ratio;
        scale = newScale;
        applyTransform();
      }
    },
    { passive: false }
  );
  viewportEl.addEventListener("touchend", () => {
    touchMode = null;
  });

  document.getElementById("zoomIn").addEventListener("click", () => zoomAt(viewportEl.clientWidth / 2, viewportEl.clientHeight / 2, 0.25));
  document.getElementById("zoomOut").addEventListener("click", () => zoomAt(viewportEl.clientWidth / 2, viewportEl.clientHeight / 2, -0.25));
  document.getElementById("fitBtn").addEventListener("click", () => fitToScreen());

  function hideHint() {
    document.getElementById("hint").classList.add("hidden");
  }

  function focusOnPerson(id) {
    const el = cardEls[id];
    if (!el) return;
    const cardLeft = parseFloat(el.style.left);
    const cardTop = parseFloat(el.style.top);
    const vw = viewportEl.clientWidth;
    const vh = viewportEl.clientHeight;
    const targetScale = Math.max(scale, 0.9);
    scale = targetScale;
    tx = vw / 2 - (cardLeft + CARD_W / 2) * scale;
    ty = vh / 2 - (cardTop + CARD_H / 2) * scale;
    applyTransform();
    el.classList.remove("highlight");
    void el.offsetWidth;
    el.classList.add("highlight");
  }

  // ---------- Modal ----------
  const overlay = document.getElementById("modalOverlay");
  function openModal(id) {
    const person = byId[id];
    document.getElementById("modalAvatar").style.setProperty("--avatar-color", colorForName(person.name));
    document.getElementById("modalAvatar").innerHTML = person.photo
      ? `<img src="${escapeAttr(person.photo)}" alt="">`
      : initials(person.name);
    document.getElementById("modalName").textContent = person.name;
    document.getElementById("modalMeta").textContent = yearsLabel(person);
    const occEl = document.getElementById("modalOccupation");
    if (person.occupation) {
      occEl.style.display = "inline-block";
      occEl.textContent = person.occupation;
    } else {
      occEl.style.display = "none";
    }
    document.getElementById("modalBio").textContent = person.bio || "";

    const relEl = document.getElementById("modalRelations");
    relEl.innerHTML = "";
    const addChip = (label, pid) => {
      const other = byId[pid];
      if (!other) return;
      const chip = document.createElement("div");
      chip.className = "rel-chip";
      chip.innerHTML = `<span class="rel-label">${label}</span><span>${escapeHtml(other.name)}</span>`;
      chip.addEventListener("click", () => {
        closeModal();
        setTimeout(() => {
          openModal(pid);
          focusOnPerson(pid);
        }, 180);
      });
      relEl.appendChild(chip);
    };
    if (person.spouseId) addChip("Spouse", person.spouseId);
    (person.parentIds || []).forEach((pid) => addChip("Parent", pid));
    people
      .filter((c) => (c.parentIds || []).includes(id))
      .forEach((c) => addChip("Child", c.id));

    overlay.classList.add("open");
  }
  function closeModal() {
    overlay.classList.remove("open");
  }
  document.getElementById("modalClose").addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // ---------- Search ----------
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    searchResults.innerHTML = "";
    if (!q) {
      searchResults.classList.remove("open");
      return;
    }
    const matches = people.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8);
    if (matches.length === 0) {
      searchResults.classList.remove("open");
      return;
    }
    matches.forEach((p) => {
      const item = document.createElement("div");
      item.className = "search-result-item";
      item.innerHTML = `<span>${escapeHtml(p.name)}</span><span class="yr">${yearsLabel(p)}</span>`;
      item.addEventListener("click", () => {
        searchInput.value = "";
        searchResults.classList.remove("open");
        focusOnPerson(p.id);
      });
      searchResults.appendChild(item);
    });
    searchResults.classList.add("open");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) searchResults.classList.remove("open");
  });

  setTimeout(hideHint, 6000);
})();
