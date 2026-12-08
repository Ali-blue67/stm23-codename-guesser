/* =========================================================================
   STM23 WISHLIST CODENAME — app logic
   ========================================================================= */
(function () {
  "use strict";

  var CFG = window.STM23_CONFIG || {};
  var CHARS = window.STM23_CHARACTERS || [];
  var BOARD_KEY = "stm23-board-v1";
  var THEME_KEY = "stm23-theme";
  var DEMO = /[?&]demo\b/.test(location.search);

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var norm = function (s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  };
  var slugify = function (s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var uid = function () {
    return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  };
  var reducedMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shortName(full) {
    var parts = full.split(" ");
    if (parts.length <= 2) return full;
    var last = parts[parts.length - 1];
    var prev = parts[parts.length - 2].toLowerCase();
    if (["dela", "de", "del", "delos", "san", "sta", "sta.", "santa", "van", "von"].indexOf(prev) !== -1) {
      last = parts[parts.length - 2] + " " + last;
    }
    return parts[0] + " " + last;
  }

  /* Flat-style placeholder head with a white outline, generated per person */
  function placeholderFace(name, i) {
    var skins = ["#f2c6a0", "#e2ab85", "#c98e6b", "#f5d2b8", "#b97d58", "#ecb994"];
    var hairs = ["#2b1d16", "#3e2a1f", "#1c1c22", "#5b3a24", "#46302a", "#24201f"];
    var skin = skins[i % skins.length], hair = hairs[(i * 7) % hairs.length];
    var style = i % 4;
    var initials = name.split(" ").filter(Boolean);
    initials = (initials[0][0] + initials[initials.length - 1][0]).toUpperCase();

    var back = "", front = "";
    if (style === 1) back = '<rect x="27" y="34" width="66" height="70" rx="26" fill="' + hair + '"/>';
    if (style === 2) back = '<circle cx="60" cy="20" r="11" fill="' + hair + '"/>';
    if (style === 3) front = '<path d="M32 50 L36 30 L44 38 L50 24 L58 36 L66 22 L72 36 L80 28 L88 50 Q60 40 32 50Z" fill="' + hair + '"/>';
    else front = '<path d="M31 58 Q29 26 60 24 Q91 26 89 58 L85 46 Q72 40 58 44 Q44 38 35 46 Z" fill="' + hair + '"/>';

    var outline = function (fill) {
      var f = fill ? "" : ' fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"';
      var g = '<g' + f + '>';
      g += back.replace(/fill="[^"]+"/, fill ? 'fill="' + hair + '"' : "");
      g += '<circle cx="34" cy="66" r="7" ' + (fill ? 'fill="' + skin + '"' : "") + '/>';
      g += '<circle cx="86" cy="66" r="7" ' + (fill ? 'fill="' + skin + '"' : "") + '/>';
      g += '<rect x="34" y="36" width="52" height="60" rx="22" ' + (fill ? 'fill="' + skin + '"' : "") + '/>';
      g += front.replace(/fill="[^"]+"/, fill ? 'fill="' + hair + '"' : "");
      return g + "</g>";
    };
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
      outline(false) + outline(true) +
      '<circle cx="50" cy="68" r="3.3" fill="#2b2522"/><circle cx="70" cy="68" r="3.3" fill="#2b2522"/>' +
      '<circle cx="44" cy="78" r="4" fill="#f08f86" opacity=".55"/><circle cx="76" cy="78" r="4" fill="#f08f86" opacity=".55"/>' +
      '<path d="M54 82 Q60 87 66 82" stroke="#2b2522" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="94" cy="98" r="15" fill="#c8323c" stroke="#fff" stroke-width="4"/>' +
      '<text x="94" y="103.5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="14" fill="#fff">' + initials + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- data ---------- */
  var codenames = (CFG.codenames || []).map(function (c) { return String(c).trim(); }).filter(Boolean);
  var people = (CFG.people || [])
    .map(function (n) { return String(n).replace(/\s+/g, " ").trim(); })
    .filter(Boolean)
    .map(function (name, i) {
      return { id: slugify(name), name: name, short: shortName(name), key: norm(name), i: i, src: placeholderFace(name, i), real: false };
    });
  var byId = {}, byName = {};
  people.forEach(function (p) { byId[p.id] = p; byName[p.key] = p; });

  var state = { assignments: {}, submissionId: null };
  var selected = null; // { personId, from: codename|null }
  var tagEls = {};

  /* ---------- elements ---------- */
  var el = {
    tagGrid: $("#tagGrid"), faceList: $("#faceList"), sack: $("#sack"), sackBody: $("#sackBody"),
    sackToggle: $("#sackToggle"), sackCount: $("#sackCount"), sackEmpty: $("#sackEmpty"),
    search: $("#search"), progressLabel: $("#progressLabel"), progressFill: $("#progressFill"),
    selBar: $("#selBar"), selImg: $("#selImg"), selText: $("#selText"), selReturn: $("#selReturn"), selCancel: $("#selCancel"),
    submitBtn: $("#submitBtn"), clearBtn: $("#clearBtn"), overlay: $("#overlay"), ovArt: $("#ovArt"),
    ovTitle: $("#ovTitle"), ovText: $("#ovText"), ovActions: $("#ovActions"), confirm: $("#confirmDialog"),
    cfText: $("#cfText"), toast: $("#toast"), live: $("#live"), themeToggle: $("#themeToggle"),
    resultsGrid: $("#resultsGrid"), resultsMeta: $("#resultsMeta"), resultsNote: $("#resultsNote"),
    resultsSearch: $("#resultsSearch"), refreshBtn: $("#refreshBtn")
  };

  /* ---------- announcements ---------- */
  var toastTimer;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("show"); }, 2600);
  }
  function announce(msg) {
    el.live.textContent = "";
    setTimeout(function () { el.live.textContent = msg; }, 30);
  }

  /* ---------- images: swap placeholders for files in /faces ---------- */
  function resolveFace(p) {
    var exts = CFG.imageExtensions || ["png", "webp", "svg", "jpg", "jpeg"];
    var folder = CFG.facesFolder || "faces/";
    var v = CFG.imageVersion ? "?v=" + encodeURIComponent(CFG.imageVersion) : "";
    var k = 0;
    (function next() {
      if (k >= exts.length) return;
      var url = folder + p.id + "." + exts[k++] + v;
      var img = new Image();
      img.onload = function () {
        p.src = url; p.real = true;
        document.querySelectorAll('img[data-person="' + p.id + '"]').forEach(function (i) { applyImg(i, p); });
      };
      img.onerror = next;
      img.src = url;
    })();
  }
  function applyImg(img, p) {
    img.src = p.src;
    img.classList.toggle("is-real", p.real);
    img.classList.toggle("outline", p.real && CFG.autoWhiteOutline !== false);
  }
  function imgTag(p) {
    var cls = p.real ? "is-real" + (CFG.autoWhiteOutline !== false ? " outline" : "") : "";
    return '<img src="' + esc(p.src) + '" class="' + cls + '" alt="" draggable="false" data-person="' + esc(p.id) + '">';
  }

  /* ---------- decorations ---------- */
  function buildDecor() {
    var tiles = $("#heroTiles");
    tiles.innerHTML = CHARS.map(function (c) {
      return '<div class="tile">' + window.STM23_characterSVG(c) + "</div>";
    }).join("") +
      '<svg class="tiles-bow" viewBox="0 0 48 30" aria-hidden="true"><path d="M22 14 L14 28 L18 27 L20 30 L24 16Z M26 14 L34 28 L30 27 L28 30 L24 16Z" fill="#a2242d"/>' +
      '<path d="M24 13 C16 1 3 2 5 10 C6 17 16 17 24 13Z M24 13 C32 1 45 2 43 10 C42 17 32 17 24 13Z" fill="#d33a3a"/>' +
      '<path d="M24 13 C18 6 10 6 10 10 M24 13 C30 6 38 6 38 10" stroke="#a2242d" stroke-width="1.5" fill="none"/><circle cx="24" cy="13" r="4.2" fill="#a2242d"/></svg>';

    var lights = $("#lights");
    var colors = ["#e2333b", "#f2b73f", "#2fb36b", "#4d8bf0", "#f2b73f"];
    var count = Math.max(10, Math.round(window.innerWidth / 46));
    var html = "";
    for (var i = 0; i < count; i++) {
      html += '<span class="bulb" style="--c:' + colors[i % colors.length] + ";--d:" + (i % 5) * 0.35 + 's"></span>';
    }
    lights.innerHTML = html;
  }

  /* ---------- QR code (Results tab) ---------- */
  function setupQR() {
    var frame = $("#qrFrame"), urlEl = $("#qrUrl"), zoom = $("#qrZoom");
    if (CFG.siteUrl) {
      urlEl.textContent = String(CFG.siteUrl).replace(/^https?:\/\//, "").replace(/\/$/, "");
      urlEl.hidden = false;
    }
    var src = (CFG.qrImage || "assets/qr-code.png") + (CFG.imageVersion ? "?v=" + encodeURIComponent(CFG.imageVersion) : "");
    var img = new Image();
    img.onload = function () {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qr-frame";
      btn.id = "qrFrame";
      btn.setAttribute("aria-label", "QR code for this website. Press to enlarge.");
      btn.innerHTML = '<img alt="" src="' + esc(src) + '">';
      frame.replaceWith(btn);
      $("#qrZoomImg").src = src;
      btn.addEventListener("click", function () {
        if (zoom.showModal) zoom.showModal(); else window.open(src, "_blank");
      });
    };
    img.src = src; // if the file isn't there yet, the placeholder simply stays
  }

  /* ---------- theme ---------- */
  function setTheme(t, save) {
    document.documentElement.setAttribute("data-theme", t);
    el.themeToggle.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === "dark" ? "#0e1714" : "#1f6b45";
    if (save) store.set(THEME_KEY, t);
  }

  /* ---------- state ---------- */
  function codeOf(personId) {
    for (var c in state.assignments) if (state.assignments[c] === personId) return c;
    return null;
  }
  function save() { store.set(BOARD_KEY, JSON.stringify(state)); }
  function load() {
    try {
      var s = JSON.parse(store.get(BOARD_KEY) || "null");
      if (!s || typeof s !== "object") return;
      var used = {};
      Object.keys(s.assignments || {}).forEach(function (c) {
        var pid = s.assignments[c];
        if (codenames.indexOf(c) !== -1 && byId[pid] && !used[pid]) { state.assignments[c] = pid; used[pid] = 1; }
      });
      state.submissionId = typeof s.submissionId === "string" ? s.submissionId : null;
    } catch (e) {}
  }

  function place(personId, codename) {
    var from = codeOf(personId);
    if (from === codename) return;
    var existing = state.assignments[codename];
    if (from) delete state.assignments[from];
    if (existing && from) state.assignments[from] = existing; // swap
    state.assignments[codename] = personId;
    var p = byId[personId];
    var msg = p.name + " placed on " + codename + ".";
    if (existing) msg += " " + byId[existing].name + (from ? " moved to " + from + "." : " went back to the sack.");
    announce(msg);
    changed([codename, from], codename);
  }
  function unplace(personId) {
    var from = codeOf(personId);
    if (!from) return;
    delete state.assignments[from];
    announce(byId[personId].name + " is back in the Gift Sack.");
    changed([from]);
  }
  function changed(codes, popCode) {
    codes.forEach(function (c) { if (c) updateTag(c, c === popCode); });
    renderSack();
    updateProgress();
    save();
  }

  /* ---------- render: tags ---------- */
  var SLOT_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M7 35c1-8 7-12 13-12s12 4 13 12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var X_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function buildTags() {
    el.tagGrid.innerHTML = "";
    codenames.forEach(function (c, i) {
      var li = document.createElement("li");
      li.className = "tag";
      li.dataset.drop = "tag";
      li.dataset.codename = c;
      li.innerHTML =
        '<span class="tag-hole" aria-hidden="true"></span>' +
        '<div class="slot"></div>' +
        '<p class="tag-no">No. ' + String(i + 1).padStart(2, "0") + "</p>" +
        '<h3 class="tag-name">' + esc(c) + "</h3>" +
        '<p class="tag-guess"></p>';
      el.tagGrid.appendChild(li);
      tagEls[c] = li;
      updateTag(c);
    });
  }

  function updateTag(c, pop) {
    var li = tagEls[c];
    if (!li) return;
    var slot = li.querySelector(".slot");
    var guess = li.querySelector(".tag-guess");
    var pid = state.assignments[c];
    var hadFocus = slot.contains(document.activeElement);
    li.classList.toggle("is-filled", !!pid);
    if (pid) {
      var p = byId[pid];
      slot.innerHTML =
        '<button type="button" class="face face--placed' + (pop ? " pop" : "") + '" data-person="' + esc(p.id) + '" data-from="' + esc(c) + '" ' +
        'aria-label="' + esc(p.name + ", your guess for " + c + ". Press to move.") + '" title="' + esc(p.name) + '">' +
        '<span class="face-img">' + imgTag(p) + "</span></button>" +
        '<button type="button" class="face-remove" data-remove="' + esc(p.id) + '" aria-label="' + esc("Send " + p.name + " back to the sack") + '">' + X_ICON + "</button>";
      guess.textContent = p.name;
    } else {
      slot.innerHTML = '<button type="button" class="slot-empty" aria-label="' + esc("Empty tag: " + c + ". Place selected face here.") + '">' + SLOT_ICON + "</button>";
      guess.textContent = "Drop a face here";
    }
    if (hadFocus) {
      var f = slot.querySelector("button");
      if (f) f.focus({ preventScroll: true });
    }
  }

  /* ---------- render: sack ---------- */
  function renderSack() {
    var q = norm(el.search.value);
    var used = {};
    Object.keys(state.assignments).forEach(function (c) { used[state.assignments[c]] = 1; });
    var left = people.filter(function (p) { return !used[p.id]; });
    var shown = left.filter(function (p) { return !q || p.key.indexOf(q) !== -1; });
    var focusedId = document.activeElement && el.faceList.contains(document.activeElement) ? document.activeElement.dataset.person : null;

    el.faceList.innerHTML = shown.map(function (p) {
      var sel = selected && selected.personId === p.id && !selected.from;
      return '<li><button type="button" class="face' + (sel ? " is-selected" : "") + '" data-person="' + esc(p.id) + '" ' +
        'aria-pressed="' + (sel ? "true" : "false") + '" aria-label="' + esc(p.name) + '" title="' + esc(p.name) + '">' +
        '<span class="face-img">' + imgTag(p) + '</span><span class="face-name">' + esc(p.short) + "</span></button></li>";
    }).join("");

    el.sackCount.textContent = left.length + (left.length === 1 ? " face" : " faces");
    if (!left.length) {
      el.sackEmpty.textContent = "The sack is empty. Every face has a tag! 🎉";
      el.sackEmpty.hidden = false;
    } else if (!shown.length) {
      el.sackEmpty.textContent = "No one called “" + el.search.value.trim() + "” is left in the sack.";
      el.sackEmpty.hidden = false;
    } else el.sackEmpty.hidden = true;

    if (focusedId) {
      var b = el.faceList.querySelector('[data-person="' + focusedId + '"]');
      if (b) b.focus({ preventScroll: true });
    }
  }

  function updateProgress() {
    var n = Object.keys(state.assignments).length;
    var total = codenames.length;
    el.progressLabel.textContent = n + " of " + total + " tags matched";
    el.progressFill.style.width = (total ? (n / total) * 100 : 0) + "%";
  }

  /* ---------- tap / keyboard selection ---------- */
  function select(personId, from) {
    selected = { personId: personId, from: from || null };
    var p = byId[personId];
    document.body.classList.add("has-selection");
    el.selBar.hidden = false;
    applyImg(el.selImg, p);
    el.selText.textContent = p.name.split(" ")[0] + " picked up. Tap a tag to place.";
    el.selReturn.hidden = !from;
    el.sack.classList.remove("is-collapsed");
    el.sackToggle.setAttribute("aria-expanded", "true");
    markSelected();
    announce(p.name + " picked up. Choose a codename tag to place them" + (from ? ", or put them back in the sack." : "."));
    syncSackHeight();
  }
  function deselect() {
    if (!selected) return;
    selected = null;
    document.body.classList.remove("has-selection");
    el.selBar.hidden = true;
    markSelected();
    syncSackHeight();
  }
  function markSelected() {
    document.querySelectorAll(".face").forEach(function (f) {
      var on = !!selected && f.dataset.person === selected.personId;
      f.classList.toggle("is-selected", on);
      if (!f.classList.contains("face--placed")) f.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  var suppressClick = false;

  document.addEventListener("click", function (e) {
    if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }

    var rm = e.target.closest("[data-remove]");
    if (rm) { deselect(); unplace(rm.dataset.remove); return; }

    var face = e.target.closest(".face");
    var tag = e.target.closest(".tag[data-codename]");

    if (face && face.closest("#sack")) {
      if (selected && selected.personId === face.dataset.person) deselect();
      else select(face.dataset.person, null);
      return;
    }
    if (face && tag) {
      if (selected && selected.personId !== face.dataset.person) {
        var pid = selected.personId; deselect(); place(pid, tag.dataset.codename); return;
      }
      if (selected && selected.personId === face.dataset.person) { deselect(); return; }
      select(face.dataset.person, tag.dataset.codename);
      return;
    }
    if (tag && el.tagGrid.contains(tag)) {
      if (selected) { var id = selected.personId; deselect(); place(id, tag.dataset.codename); }
      else if (e.target.closest(".slot-empty")) {
        toast("Pick a face from the Gift Sack first 🎁");
        el.sack.classList.remove("is-collapsed");
        el.sackToggle.setAttribute("aria-expanded", "true");
        var first = el.faceList.querySelector(".face");
        if (first && e.detail === 0) first.focus();
      }
      return;
    }
    if (selected && selected.from && e.target.closest("#sackBody")) {
      var back = selected.personId; deselect(); unplace(back);
    }
  }, true);

  el.selCancel.addEventListener("click", deselect);
  el.selReturn.addEventListener("click", function () {
    if (selected) { var id = selected.personId; deselect(); unplace(id); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (drag && drag.started) cancelDrag();
      else deselect();
    }
  });
  document.addEventListener("contextmenu", function (e) { if (e.target.closest(".face")) e.preventDefault(); });

  /* ---------- drag & drop (mouse, pen and touch via Pointer Events) ---------- */
  var drag = null, ghost = null, overEl = null, rafId = 0;

  document.addEventListener("pointerdown", function (e) {
    var face = e.target.closest(".face");
    if (!face || e.target.closest("[data-remove]")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = {
      id: e.pointerId, face: face, personId: face.dataset.person, from: face.dataset.from || null,
      x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, type: e.pointerType, started: false, timer: 0
    };
    if (e.pointerType !== "mouse") {
      drag.timer = setTimeout(function () { if (drag && !drag.started) startDrag(); }, 280);
    }
  });

  window.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.started) {
      var dx = drag.x - drag.x0, dy = drag.y - drag.y0, dist = Math.hypot(dx, dy);
      if (drag.type === "mouse") { if (dist > 5) startDrag(); }
      else if (!drag.from && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) startDrag();
      else if (dist > 10) clearPending();
      return;
    }
    e.preventDefault();
    moveGhost();
    hitTest();
  }, { passive: false });

  window.addEventListener("pointerup", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.started) finishDrag(); else clearPending();
  });
  window.addEventListener("pointercancel", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.started) cancelDrag(); else clearPending();
  });
  // Stop the page from scrolling while a face is being dragged on touch screens
  document.addEventListener("touchmove", function (e) { if (drag && drag.started) e.preventDefault(); }, { passive: false });

  function clearPending() { if (drag) clearTimeout(drag.timer); drag = null; }

  function startDrag() {
    clearTimeout(drag.timer);
    drag.started = true;
    deselect();
    var p = byId[drag.personId];
    ghost = document.createElement("div");
    ghost.className = "ghost";
    ghost.innerHTML = imgTag(p);
    document.body.appendChild(ghost);
    drag.face.classList.add("is-drag-source");
    document.body.classList.add("is-dragging");
    if (drag.from) {
      document.body.classList.add("is-dragging-placed");
      if (el.sack.classList.contains("is-collapsed")) el.sack.classList.add("peek");
    }
    if (navigator.vibrate && drag.type === "touch") { try { navigator.vibrate(12); } catch (err) {} }
    moveGhost();
    hitTest();
    rafId = requestAnimationFrame(autoScroll);
  }

  function moveGhost() {
    if (!ghost) return;
    var lift = drag.type === "touch" ? 46 : 0;
    ghost.style.transform = "translate(" + (drag.x - 48) + "px," + (drag.y - 48 - lift) + "px)";
  }

  function hitTest() {
    var lift = drag.type === "touch" ? 46 : 0; // match the face floating above the finger
    var t = document.elementFromPoint(drag.x, Math.max(0, drag.y - lift));
    var zone = t ? t.closest("[data-drop]") : null;
    if (zone === overEl) return;
    if (overEl) overEl.classList.remove("is-over");
    overEl = zone;
    if (overEl && !(overEl === el.sack && !drag.from)) overEl.classList.add("is-over");
  }

  function autoScroll() {
    if (!drag || !drag.started) return;
    var header = document.querySelector(".topbar").getBoundingClientRect().bottom;
    var sackTop = el.sack.getBoundingClientRect().top;
    var y = drag.y, v = 0, band = 70;
    if (y < header + band) v = -Math.min(18, (header + band - y) / 3);
    else if (y > sackTop - band && y < sackTop) v = Math.min(18, (y - (sackTop - band)) / 3);
    if (v) { window.scrollBy(0, v); hitTest(); }
    rafId = requestAnimationFrame(autoScroll);
  }

  function endDragVisuals() {
    cancelAnimationFrame(rafId);
    if (ghost) ghost.remove();
    ghost = null;
    if (overEl) overEl.classList.remove("is-over");
    overEl = null;
    document.body.classList.remove("is-dragging", "is-dragging-placed");
    el.sack.classList.remove("peek");
    if (drag && drag.face) drag.face.classList.remove("is-drag-source");
  }

  function finishDrag() {
    var zone = overEl, d = drag;
    endDragVisuals();
    drag = null;
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 0);
    if (!zone) return;
    if (zone.dataset.drop === "tag") place(d.personId, zone.dataset.codename);
    else if (zone.dataset.drop === "sack" && d.from) unplace(d.personId);
  }
  function cancelDrag() { endDragVisuals(); drag = null; }

  /* Mouse wheel scrolls the tray sideways when it's in single-row mode */
  el.sackBody.addEventListener("wheel", function (e) {
    var horizontal = getComputedStyle(el.sackBody).overflowX === "auto";
    if (horizontal && Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.sackBody.scrollWidth > el.sackBody.clientWidth) {
      el.sackBody.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  /* ---------- sack controls ---------- */
  el.sackToggle.addEventListener("click", function () {
    var collapsed = el.sack.classList.toggle("is-collapsed");
    el.sackToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
    syncSackHeight();
  });
  el.search.addEventListener("input", function () {
    renderSack();
    el.sackBody.scrollLeft = 0;
    el.sackBody.scrollTop = 0;
  });
  el.search.addEventListener("focus", function () {
    el.sack.classList.remove("is-collapsed");
    el.sackToggle.setAttribute("aria-expanded", "true");
  });
  el.search.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var first = el.faceList.querySelector(".face");
      if (first) { e.preventDefault(); first.focus(); }
    }
  });

  function syncSackHeight() {
    var h = el.sack.offsetHeight;
    document.documentElement.style.setProperty("--sack-h", h + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(syncSackHeight).observe(el.sack);
  window.addEventListener("resize", syncSackHeight);

  /* ---------- submit ---------- */
  function confirmDialog(text) {
    el.cfText.textContent = text;
    if (!el.confirm.showModal) return Promise.resolve(window.confirm(text));
    return new Promise(function (resolve) {
      el.confirm.returnValue = "";
      el.confirm.showModal();
      el.confirm.addEventListener("close", function h() {
        el.confirm.removeEventListener("close", h);
        resolve(el.confirm.returnValue === "ok");
      });
    });
  }

  async function submit() {
    deselect();
    var entries = codenames
      .filter(function (c) { return state.assignments[c]; })
      .map(function (c) { return { codename: c, person: byId[state.assignments[c]].name }; });

    if (!entries.length) {
      el.submitBtn.classList.remove("shake"); void el.submitBtn.offsetWidth; el.submitBtn.classList.add("shake");
      toast("Match at least one codename first 🎄");
      return;
    }
    var max = Math.min(codenames.length, people.length);
    if (entries.length < max) {
      var ok = await confirmDialog("You’ve matched " + entries.length + " of " + codenames.length +
        " codenames. Empty tags won’t be counted. Send what you have?");
      if (!ok) return;
    }
    if (!state.submissionId) { state.submissionId = uid(); save(); }
    var payload = { submissionId: state.submissionId, submittedAt: new Date().toISOString(), entries: entries };

    showOverlay("loading");
    var minWait = wait(2000);
    try {
      await Promise.all([sendToSheet(payload), minWait]);
      showOverlay("success");
      resetBoard(true);
      resultsCache = null;
    } catch (err) {
      await minWait;
      console.error(err);
      showOverlay("error", err && err.message);
    }
  }

  async function sendToSheet(payload) {
    if (!CFG.appsScriptUrl) {
      console.warn("[STM23] No appsScriptUrl in config.js — demo mode, nothing saved.", payload);
      return { ok: true, demo: true };
    }
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    try {
      // text/plain keeps this a "simple" request, so Apps Script accepts it without a CORS preflight
      var res = await fetch(CFG.appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow",
        signal: ctrl ? ctrl.signal : undefined
      });
      var data = await res.json();
      if (!data || !data.ok) throw new Error((data && data.error) || "The logbook didn’t accept the guesses.");
      return data;
    } finally { clearTimeout(t); }
  }

  function resetBoard(silent) {
    state.assignments = {};
    state.submissionId = null;
    el.search.value = "";
    store.del(BOARD_KEY);
    codenames.forEach(function (c) { updateTag(c); });
    renderSack();
    updateProgress();
    if (!silent) announce("Board cleared. All faces are back in the sack.");
  }

  el.submitBtn.addEventListener("click", submit);
  el.clearBtn.addEventListener("click", async function () {
    if (!Object.keys(state.assignments).length) { toast("Your board is already empty"); return; }
    var dlg = $("#cfTitle");
    var old = dlg.textContent;
    dlg.textContent = "Clear your board?";
    el.confirm.querySelector('[value="ok"]').textContent = "Clear it";
    var ok = await confirmDialog("All faces go back into the Gift Sack. This can’t be undone.");
    dlg.textContent = old;
    el.confirm.querySelector('[value="ok"]').textContent = "Send anyway";
    if (ok) { resetBoard(); toast("Board cleared"); }
  });

  /* ---------- overlay ---------- */
  var GIFT_SVG =
    '<svg viewBox="0 0 100 110">' +
    '<g class="gift-box"><rect x="18" y="52" width="64" height="50" rx="6" fill="#c8323c"/><rect x="44" y="52" width="12" height="50" fill="#f2b73f"/></g>' +
    '<g class="gift-lid"><rect x="12" y="38" width="76" height="16" rx="5" fill="#a2242d"/><rect x="44" y="38" width="12" height="16" fill="#f2b73f"/>' +
    '<path d="M50 38 C38 22 26 30 36 38 Z M50 38 C62 22 74 30 64 38 Z" fill="#f2b73f"/></g>' +
    '<path class="gift-spark" d="M20 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#f2b73f"/>' +
    '<path class="gift-spark" d="M80 14 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#2fb36b"/>' +
    '<path class="gift-spark" d="M86 46 l1.4 3.5 3.5 1.4 -3.5 1.4 -1.4 3.5 -1.4 -3.5 -3.5 -1.4 3.5 -1.4z" fill="#4d8bf0"/>' +
    "</svg>";

  function successSVG() {
    var colors = ["#c8323c", "#f2b73f", "#2fb36b", "#4d8bf0"];
    var bits = "";
    for (var i = 0; i < 16; i++) {
      var a = (i / 16) * Math.PI * 2, r = 70 + (i % 3) * 14;
      bits += '<rect class="confetti" x="58" y="58" width="6" height="10" rx="1.5" fill="' + colors[i % 4] + '" ' +
        'style="--x:' + Math.round(Math.cos(a) * r) + "px;--y:" + Math.round(Math.sin(a) * r) + "px;animation-delay:" + (0.3 + (i % 4) * 0.05) + 's"/>';
    }
    return '<svg viewBox="0 0 120 120">' + bits +
      '<circle cx="60" cy="60" r="44" fill="none" stroke="#2fb36b" stroke-width="7" class="check-ring" transform="rotate(-90 60 60)"/>' +
      '<path d="M40 61 L54 74 L80 46" fill="none" stroke="#2fb36b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" class="check-mark"/>' +
      "</svg>";
  }

  var ovTimer, ovLastFocus;
  function showOverlay(kind, detail) {
    clearInterval(ovTimer);
    if (el.overlay.hidden) ovLastFocus = document.activeElement;
    el.overlay.hidden = false;
    el.ovActions.innerHTML = "";
    if (kind === "loading") {
      el.ovArt.innerHTML = GIFT_SVG;
      el.ovTitle.textContent = "Wrapping up your guesses…";
      var lines = ["Checking it twice…", "Tying the ribbon…", "Sleigh is on its way…"];
      var n = 0;
      el.ovText.textContent = lines[0];
      ovTimer = setInterval(function () { n = (n + 1) % lines.length; el.ovText.textContent = lines[n]; }, 700);
      el.overlay.setAttribute("aria-busy", "true");
      el.ovTitle.setAttribute("tabindex", "-1");
      el.ovTitle.focus();
    } else if (kind === "success") {
      el.overlay.removeAttribute("aria-busy");
      el.ovArt.innerHTML = successSVG();
      el.ovTitle.textContent = "Guesses wrapped & delivered!";
      el.ovText.textContent = "Your board is fresh again. Play another round anytime.";
      el.ovActions.innerHTML = '<button class="btn btn-pine" type="button" data-ov="close">Play again</button>';
      el.ovActions.querySelector("button").focus();
      announce("Guesses wrapped and delivered! Your board has been reset.");
      ovTimer = setTimeout(hideOverlay, 3200);
    } else {
      el.overlay.removeAttribute("aria-busy");
      el.ovArt.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="none" stroke="#c8323c" stroke-width="7"/><path d="M60 36v30" stroke="#c8323c" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="82" r="5" fill="#c8323c"/></svg>';
      el.ovTitle.textContent = "The sleigh got stuck in the snow";
      el.ovText.textContent = "Your guesses weren’t sent, but they’re still on your board. Check your connection and try again." +
        (detail && !/abort/i.test(detail) ? " (" + detail + ")" : "");
      el.ovActions.innerHTML =
        '<button class="btn btn-quiet" type="button" data-ov="close">Close</button>' +
        '<button class="btn btn-berry" type="button" data-ov="retry">Try again</button>';
      el.ovActions.querySelector('[data-ov="retry"]').focus();
    }
  }
  function hideOverlay() {
    clearInterval(ovTimer); clearTimeout(ovTimer);
    el.overlay.hidden = true;
    if (ovLastFocus && document.contains(ovLastFocus)) ovLastFocus.focus({ preventScroll: true });
    else el.submitBtn.focus({ preventScroll: true });
  }
  el.ovActions.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ov]");
    if (!b) return;
    hideOverlay();
    if (b.dataset.ov === "retry") submit();
    if (b.dataset.ov === "close" && b.textContent === "Play again") window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  /* ---------- tabs ---------- */
  var tabs = [$("#tab-guess"), $("#tab-results")];
  function showTab(name, focus) {
    tabs.forEach(function (t) {
      var on = t.id === "tab-" + name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
    document.body.dataset.tab = name;
    deselect();
    if (history.replaceState) history.replaceState(null, "", "#" + name);
    if (name === "results") { loadResults(false); startResultsTimer(); }
    else stopResultsTimer();
    syncSackHeight();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { showTab(t.id.replace("tab-", "")); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (e.key === "Home") d = -i; if (e.key === "End") d = tabs.length - 1 - i;
      if (!d) return;
      e.preventDefault();
      var nt = tabs[(i + d + tabs.length) % tabs.length];
      showTab(nt.id.replace("tab-", ""), true);
    });
  });
  $(".brand").addEventListener("click", function (e) { e.preventDefault(); showTab("guess"); window.scrollTo({ top: 0 }); });

  /* ---------- results ---------- */
  var resultsCache = null, resultsTimer = 0, resultsLoading = false;

  function startResultsTimer() {
    stopResultsTimer();
    var s = Number(CFG.resultsRefreshSeconds) || 0;
    if (s > 0) resultsTimer = setInterval(function () { if (!document.hidden) loadResults(true, true); }, s * 1000);
  }
  function stopResultsTimer() { clearInterval(resultsTimer); }

  function demoSummary() {
    var results = codenames.map(function (c, i) {
      var total = 3 + ((i * 7) % 9);
      if (i % 9 === 4) return { codename: c, top: [], topVotes: 0, totalVotes: 0 };
      var a = people[(i * 5) % people.length].name, b = people[(i * 5 + 3) % people.length].name;
      var tie = i % 7 === 2;
      var top = Math.max(2, Math.round(total * (0.35 + (i % 4) * 0.12)));
      return { codename: c, top: tie ? [a, b] : [a], topVotes: tie ? Math.floor(total / 2) : Math.min(top, total), totalVotes: total };
    });
    return { ok: true, submissions: 17, updatedAt: new Date().toISOString(), results: results, demo: true };
  }

  async function loadResults(force, quiet) {
    if (CFG.showResults === false) {
      el.resultsMeta.textContent = "Results are under wraps";
      el.resultsGrid.innerHTML = "";
      el.resultsNote.hidden = false;
      el.resultsNote.innerHTML = '<span class="big" aria-hidden="true">🎁</span>The results are still wrapped. Check back at the big reveal!';
      return;
    }
    if (resultsLoading) return;
    if (resultsCache && !force && Date.now() - resultsCache.at < 30000) { renderResults(resultsCache.data); return; }

    if (!CFG.appsScriptUrl && !DEMO) {
      el.resultsMeta.textContent = "Not connected to Google Sheets yet";
      el.resultsGrid.innerHTML = "";
      el.resultsNote.hidden = false;
      el.resultsNote.innerHTML = '<span class="big" aria-hidden="true">🔌</span>Add your Web App URL to <code>config.js</code> to show live results here.<br>Want a preview? Open this page with <code>?demo</code> at the end of the address.';
      return;
    }

    resultsLoading = true;
    if (!quiet) {
      el.refreshBtn.disabled = true;
      if (!resultsCache) renderSkeleton();
      el.resultsMeta.textContent = "Fetching the latest guesses…";
    }
    try {
      var data;
      if (!CFG.appsScriptUrl) { await wait(500); data = demoSummary(); }
      else {
        var url = CFG.appsScriptUrl + (CFG.appsScriptUrl.indexOf("?") === -1 ? "?" : "&") + "action=summary&t=" + Date.now();
        var res = await fetch(url, { redirect: "follow" });
        data = await res.json();
        if (!data || !data.ok) throw new Error((data && data.error) || "Bad response");
      }
      resultsCache = { at: Date.now(), data: data };
      renderResults(data);
    } catch (err) {
      console.error(err);
      if (!quiet) {
        el.resultsMeta.textContent = "Couldn’t reach the logbook";
        if (!resultsCache) {
          el.resultsGrid.innerHTML = "";
          el.resultsNote.hidden = false;
          el.resultsNote.innerHTML = '<span class="big" aria-hidden="true">❄️</span>The results got snowed in. Check your connection and press Refresh.';
        } else toast("Couldn’t refresh. Showing the last results.");
      }
    } finally {
      resultsLoading = false;
      el.refreshBtn.disabled = false;
    }
  }

  function renderSkeleton() {
    el.resultsNote.hidden = true;
    var h = "";
    for (var i = 0; i < Math.min(8, codenames.length); i++) {
      h += '<li class="tag skeleton" aria-hidden="true"><span class="tag-hole"></span><div class="r-face"></div><p class="tag-no">&nbsp;</p><h3 class="tag-name">Loading codename</h3><p class="r-person">Loading</p></li>';
    }
    el.resultsGrid.innerHTML = h;
  }

  var CROWN = '<svg class="r-crown" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 24 L6 10 L12 16 L16 6 L20 16 L26 10 L28 24 Z" fill="#f2b73f" stroke="#c98d14" stroke-width="1.5" stroke-linejoin="round"/><rect x="4" y="24" width="24" height="4" rx="1.5" fill="#c98d14"/></svg>';

  function personFor(name) {
    var p = byName[norm(name)];
    if (p) return p;
    return { id: slugify(name), name: name, short: shortName(name), src: placeholderFace(name, name.length), real: false };
  }

  function renderResults(data) {
    var map = {};
    (data.results || []).forEach(function (r) { map[norm(r.codename)] = r; });
    var q = norm(el.resultsSearch.value);
    var voted = 0;
    var items = codenames.map(function (c, i) {
      var r = map[norm(c)] || { codename: c, top: [], topVotes: 0, totalVotes: 0 };
      if (r.totalVotes) voted++;
      return { c: c, i: i, r: r };
    }).filter(function (it) {
      if (!q) return true;
      return norm(it.c).indexOf(q) !== -1 || (it.r.top || []).some(function (n) { return norm(n).indexOf(q) !== -1; });
    });

    var subs = Number(data.submissions) || 0;
    var when = data.updatedAt ? new Date(data.updatedAt) : new Date();
    el.resultsMeta.textContent = (data.demo ? "Preview data · " : "") + subs + (subs === 1 ? " player" : " players") +
      " so far · updated " + when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    if (!subs && !data.demo) {
      el.resultsNote.hidden = false;
      el.resultsNote.innerHTML = '<span class="big" aria-hidden="true">🎄</span>No guesses yet. Be the first to play on the Guess tab!';
    } else if (!items.length) {
      el.resultsNote.hidden = false;
      el.resultsNote.textContent = "Nothing matches “" + el.resultsSearch.value.trim() + "”.";
    } else el.resultsNote.hidden = true;

    el.resultsGrid.innerHTML = items.map(function (it) {
      var r = it.r, top = r.top || [];
      var head = '<span class="tag-hole" aria-hidden="true"></span>';
      var no = '<p class="tag-no">No. ' + String(it.i + 1).padStart(2, "0") + "</p>";
      var title = '<h3 class="tag-name">' + esc(it.c) + "</h3>";
      if (!top.length || !r.totalVotes) {
        return '<li class="tag">' + head + '<div class="r-face"><div class="unknown" aria-hidden="true">?</div></div>' + no + title +
          '<p class="r-meta">No guesses yet</p></li>';
      }
      var p = personFor(top[0]);
      var pct = Math.round((r.topVotes / r.totalVotes) * 100);
      var tie = top.length > 1;
      return '<li class="tag is-filled">' + head +
        '<div class="r-face">' + imgTag(p).replace('alt=""', 'alt="' + esc(p.name) + '"') + (tie ? "" : CROWN) +
        (tie ? '<span class="r-tie">Tie</span>' : "") + "</div>" + no + title +
        '<p class="r-person">' + esc(p.name) + "</p>" +
        (tie ? '<p class="r-also">Tied with ' + esc(top.slice(1).map(function (n) { return personFor(n).short; }).join(", ")) + "</p>" : "") +
        '<p class="r-meta">' + r.topVotes + " of " + r.totalVotes + (r.totalVotes === 1 ? " guess" : " guesses") + " · " + pct + "%</p>" +
        '<div class="r-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div></li>';
    }).join("");
  }

  el.refreshBtn.addEventListener("click", function () { loadResults(true); });
  el.resultsSearch.addEventListener("input", function () { if (resultsCache) renderResults(resultsCache.data); });

  /* ---------- falling snow ---------- */
  function snow() {
    var c = $("#snow");
    if (reducedMotion || !c.getContext) return;
    var ctx = c.getContext("2d"), flakes = [], w, h, dpr;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    }
    size(); window.addEventListener("resize", size);
    var n = Math.min(60, Math.round(innerWidth / 22));
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, s: 0.15 + Math.random() * 0.45, d: Math.random() * 6 });
    (function tick(t) {
      if (!document.hidden) {
        var rgb = getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "255,255,255";
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(" + rgb + (rgb.indexOf("255") === 0 ? ",0.55)" : ",0.28)");
        flakes.forEach(function (f) {
          f.y += f.s / innerHeight * 2.2;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          var x = (f.x + Math.sin(t / 1600 + f.d) * 0.008) * w;
          ctx.beginPath(); ctx.arc(x, f.y * h, f.r * dpr, 0, Math.PI * 2); ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    })(0);
  }

  /* ---------- init ---------- */
  function init() {
    setTheme(document.documentElement.getAttribute("data-theme") || "light", false);
    el.themeToggle.addEventListener("click", function () {
      setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
    if (window.matchMedia) {
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
        if (!store.get(THEME_KEY)) setTheme(e.matches ? "dark" : "light", false);
      });
    }
    if (!CFG.appsScriptUrl) $("#demoBanner").hidden = false;

    buildDecor();
    setupQR();
    load();
    buildTags();
    renderSack();
    updateProgress();
    people.forEach(resolveFace);
    syncSackHeight();
    snow();
    showTab(location.hash === "#results" ? "results" : "guess");
  }

  init();
})();
