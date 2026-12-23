/* =====================================================================
   RELATIONSHIP FINDER
   A small built-in "ask how two people are related" chat widget.

   Note: this is NOT a connected AI/LLM — it's a deterministic relationship
   calculator that walks the family tree graph (parent/child + spouse
   links) and works out the correct genealogical term (sibling, cousin,
   grand-aunt, in-law, etc). It runs entirely in the browser, needs no
   server or API key, and always gives a consistent answer based only on
   what's in data.js.
===================================================================== */

(function () {
  "use strict";

  const people = FAMILY_DATA.people;
  const byId = {};
  people.forEach((p) => (byId[p.id] = p));

  // ---------- Graph helpers ----------
  function ancestorDistances(id) {
    const distances = { [id]: 0 };
    const queue = [id];
    while (queue.length) {
      const cur = queue.shift();
      const d = distances[cur];
      const person = byId[cur];
      if (!person) continue;
      (person.parentIds || []).forEach((pid) => {
        if (byId[pid] && !(pid in distances)) {
          distances[pid] = d + 1;
          queue.push(pid);
        }
      });
    }
    return distances;
  }

  function closestCommonAncestor(ancA, ancB) {
    let best = null;
    Object.keys(ancA).forEach((id) => {
      if (id in ancB) {
        const dA = ancA[id];
        const dB = ancB[id];
        const total = dA + dB;
        if (!best || total < best.total) best = { dA, dB, total };
      }
    });
    return best;
  }

  const ORDINALS = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
  const TIMES = ["", "once ", "twice ", "three times ", "four times ", "five times "];

  function bloodSentence(pA, pB, dA, dB) {
    const n = Math.min(dA, dB);
    const m = Math.max(dA, dB);

    if (n === 0) {
      const steps = m;
      const aIsAncestor = dA === 0;
      if (steps === 1) {
        return aIsAncestor ? `${pA.name} is ${pB.name}'s parent.` : `${pA.name} is ${pB.name}'s child.`;
      }
      const greats = steps - 2;
      const prefix = greats > 0 ? "great-".repeat(greats) : "";
      const term = aIsAncestor ? prefix + "grandparent" : prefix + "grandchild";
      return `${pA.name} is ${pB.name}'s ${term}.`;
    }

    if (n === 1 && m === 1) {
      return `${pA.name} and ${pB.name} are siblings.`;
    }

    if (n === 1) {
      const greats = m - 2;
      const prefix = greats > 0 ? "great-".repeat(greats) : "";
      const auntUncleIsA = dA === 1;
      const auntUncleName = auntUncleIsA ? pA.name : pB.name;
      const nieceNephewName = auntUncleIsA ? pB.name : pA.name;
      return `${auntUncleName} is ${nieceNephewName}'s ${prefix}aunt/uncle (and ${nieceNephewName} is ${auntUncleName}'s ${prefix}niece/nephew).`;
    }

    const cousinDegree = n - 1;
    const removed = m - n;
    const degWord = ORDINALS[cousinDegree] || cousinDegree + "th";
    const removedText = removed > 0 ? ` ${(TIMES[removed] || removed + " times ").trim()} removed` : "";
    return `${pA.name} and ${pB.name} are ${degWord} cousins${removedText}.`;
  }

  function describeRelation(personA, personB) {
    if (personA.id === personB.id) {
      return `${personA.name} and ${personB.name} are the same person! 🙂`;
    }
    if (personA.spouseId === personB.id) {
      return `${personA.name} and ${personB.name} are married to each other. 💍`;
    }

    const ancA = ancestorDistances(personA.id);
    const ancB = ancestorDistances(personB.id);
    const common = closestCommonAncestor(ancA, ancB);
    if (common) return bloodSentence(personA, personB, common.dA, common.dB);

    if (personA.spouseId && byId[personA.spouseId]) {
      const spouse = byId[personA.spouseId];
      const common2 = closestCommonAncestor(ancestorDistances(spouse.id), ancB);
      if (common2) {
        return `${personA.name} is married to ${spouse.name}. ${bloodSentence(spouse, personB, common2.dA, common2.dB)} So ${personA.name} is connected to ${personB.name} by marriage.`;
      }
    }
    if (personB.spouseId && byId[personB.spouseId]) {
      const spouse = byId[personB.spouseId];
      const common3 = closestCommonAncestor(ancA, ancestorDistances(spouse.id));
      if (common3) {
        return `${personB.name} is married to ${spouse.name}. ${bloodSentence(personA, spouse, common3.dA, common3.dB)} So ${personB.name} is connected to ${personA.name} by marriage.`;
      }
    }

    return `I couldn't find a recorded blood or marriage connection between ${personA.name} and ${personB.name} in this tree yet.`;
  }

  // ---------- Name parsing ----------
  function resolvePerson(segment) {
    const s = segment.trim().toLowerCase().replace(/[?.!]/g, "");
    if (!s) return null;
    let matches = people.filter((p) => p.name.toLowerCase() === s);
    if (matches.length === 1) return matches[0];
    matches = people.filter((p) => p.name.toLowerCase().includes(s));
    if (matches.length === 1) return matches[0];
    const words = s.split(/\s+/);
    matches = people.filter((p) => {
      const nameWords = p.name.toLowerCase().split(/\s+/);
      return words.some((w) => nameWords.includes(w));
    });
    if (matches.length >= 1) return matches[0];
    return null;
  }

  function findPeopleInText(text) {
    const lower = text.toLowerCase();

    // Try "X and Y" / "X, Y" / "X & Y" / "X vs Y" shorthand first
    const parts = text
      .split(/\s+(?:and|&|vs\.?)\s+|,\s*/i)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 2) {
      const p1 = resolvePerson(parts[0]);
      const p2 = resolvePerson(parts[1]);
      if (p1 && p2 && p1.id !== p2.id) return [p1, p2];
    }

    // Fall back to scanning for full names mentioned anywhere in the sentence
    const found = [];
    people.forEach((p) => {
      const idx = lower.indexOf(p.name.toLowerCase());
      if (idx !== -1) found.push({ p, idx, len: p.name.length });
    });
    found.sort((a, b) => a.idx - b.idx || b.len - a.len);
    const kept = [];
    found.forEach((m) => {
      const overlap = kept.some((k) => !(m.idx >= k.idx + k.len || m.idx + m.len <= k.idx));
      if (!overlap) kept.push(m);
    });
    const uniquePeople = [];
    kept.forEach((k) => {
      if (!uniquePeople.find((u) => u.id === k.p.id)) uniquePeople.push(k.p);
    });
    if (uniquePeople.length >= 2) return [uniquePeople[0], uniquePeople[1]];
    return null;
  }

  // ---------- Chat UI wiring ----------
  const toggleBtn = document.getElementById("chatToggle");
  const panel = document.getElementById("chatPanel");
  const closeBtn = document.getElementById("chatClose");
  const messagesEl = document.getElementById("chatMessages");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");

  function addMessage(text, who) {
    const el = document.createElement("div");
    el.className = "chat-msg " + who;
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function sampleQuestion() {
    if (people.length >= 2) {
      return `How is ${people[0].name} related to ${people[people.length - 1].name}?`;
    }
    return "How are they related?";
  }

  let greeted = false;
  function openPanel() {
    panel.classList.add("open");
    toggleBtn.classList.add("active");
    if (!greeted) {
      addMessage(`Hi! Ask me how two people in the tree are related — e.g. "${sampleQuestion()}"`, "bot");
      greeted = true;
    }
    input.focus();
  }
  function closePanel() {
    panel.classList.remove("open");
    toggleBtn.classList.remove("active");
  }

  toggleBtn.addEventListener("click", () => {
    panel.classList.contains("open") ? closePanel() : openPanel();
  });
  closeBtn.addEventListener("click", closePanel);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";

    const pair = findPeopleInText(text);
    if (!pair) {
      addMessage(
        'I couldn\u2019t spot two people in that. Try naming them directly, e.g. "How is Mia Park related to Carlos Rivera?"',
        "bot"
      );
      return;
    }
    addMessage(describeRelation(pair[0], pair[1]), "bot");
  });
})();
