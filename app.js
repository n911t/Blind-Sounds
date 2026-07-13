/* ============================================================
   MEMORY MATCH: COZY FOREST — Sound Edition
   Vanilla JS · Zero deps · Single IIFE
   ============================================================ */

;(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════════════
     NOTES — Western 12-TET, A4 = 440 Hz
     ═══════════════════════════════════════════════════════════ */

  var N = {
    C4:  { name: "\u062F\u0648",           freq: 261.63 },
    D4:  { name: "\u0631\u064A",           freq: 293.66 },
    Eb4: { name: "\u0645\u064A\u266D",     freq: 311.13 },
    E4:  { name: "\u0645\u064A",           freq: 329.63 },
    F4:  { name: "\u0641\u0627",           freq: 349.23 },
    G4:  { name: "\u0633\u0648\u0644",     freq: 392.00 },
    Ab4: { name: "\u0644\u0627\u266D",     freq: 415.30 },
    A4:  { name: "\u0644\u0627",           freq: 440.00 },
    Bb4: { name: "\u0633\u064A\u266D",     freq: 466.16 },
    B4:  { name: "\u0633\u064A",           freq: 493.88 },
    C5:  { name: "\u062F\u0648",           freq: 523.25 },
    D5:  { name: "\u0631\u064A",           freq: 587.33 },
    E5:  { name: "\u0645\u064A",           freq: 659.25 },
    F5:  { name: "\u0641\u0627",           freq: 698.46 },
    G5:  { name: "\u0633\u0648\u0644",     freq: 783.99 },
    A5:  { name: "\u0644\u0627",           freq: 880.00 }
  };

  /* ═══════════════════════════════════════════════════════════
     SCALES
     ═══════════════════════════════════════════════════════════ */

  var SCALES = {
    major: { label: "\u0633\u0644\u0645 \u0643\u0628\u064A\u0631",
             keys: ["C4","D4","E4","F4","G4","A4","B4","C5"] },
    minor: { label: "\u0633\u0644\u0645 \u0635\u063A\u064A\u0631",
             keys: ["A4","B4","C5","D5","E5","F5","G5","A5"] },
    penta: { label: "\u0628\u064A\u0646\u0627\u062A\u0648\u0646\u064A",
             keys: ["C4","D4","E4","G4","A4","C5"] },
    blues: { label: "\u0628\u0644\u0648\u0632",
             keys: ["C4","Eb4","F4","Gb4","G4","Bb4","C5"] }
  };

  /* ═══════════════════════════════════════════════════════════
     DIFFICULTY
     ═══════════════════════════════════════════════════════════ */

  var DIFF = {
    easy:   { pairs: 4,  label: "\u0633\u0647\u0644" },
    medium: { pairs: 6,  label: "\u0645\u062A\u0648\u0633\u0637" },
    hard:   { pairs: 8,  label: "\u0635\u0639\u0628" }
  };

  var COLORS = [
    "#c97b63","#d4a574","#e8c170","#8fb87a",
    "#7aaa94","#b39ddb","#f48fb1","#e57373"
  ];

  /* ═══════════════════════════════════════════════════════════
     STATE
     ═══════════════════════════════════════════════════════════ */

  var cards = [], first = null, second = null, locked = false;
  var moves = 0, matched = 0, totalPairs = 4;
  var seconds = 0, tickId = null, started = false;
  var diff = "easy", scaleKey = "major", inst = "piano";

  /* ═══════════════════════════════════════════════════════════
     DOM
     ═══════════════════════════════════════════════════════════ */

  var dom = {};
  function $(id) { return document.getElementById(id); }

  /* ═══════════════════════════════════════════════════════════
     LOGGING
     ═══════════════════════════════════════════════════════════ */

  var TAG = "CozyForest";
  function logI(m) { console.log("[" + TAG + "] " + m); }
  function logE(m) { console.error("[" + TAG + "] " + m); }

  /* ================================================================
     AUDIO — Web Audio API procedural synthesis
     ================================================================ */

  var ctx = null;

  function ensureAudio() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { logE("Audio: " + e.message); return null; }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  /** Simple oscillator helper */
  function osc(c, type, freq, startTime) {
    var o = c.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    return o;
  }

  /** Exponential fade-out gain */
  function fadeGain(c, startTime, vol, dur) {
    var g = c.createGain();
    g.gain.setValueAtTime(0, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + .008);
    g.gain.exponentialRampToValueAtTime(.001, startTime + dur);
    return g;
  }

  /* ── Instrument Synths ────────────────────────────────── */

  function synthPiano(c, t, freq, dur) {
    var o1 = osc(c, "sine", freq, t);
    var g1 = fadeGain(c, t, .13, dur);
    o1.connect(g1).connect(c.destination);
    o1.start(t); o1.stop(t + dur + .05);

    var o2 = osc(c, "triangle", freq * 2, t);
    var g2 = fadeGain(c, t, .04, dur * .6);
    o2.connect(g2).connect(c.destination);
    o2.start(t); o2.stop(t + dur * .6 + .05);
  }

  function synthGuitar(c, t, freq, dur) {
    var o = osc(c, "sawtooth", freq, t);
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = freq * 3.5;
    f.Q.value = 1;
    var g = fadeGain(c, t, .1, dur * .5);
    o.connect(f).connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur * .5 + .05);
  }

  function synthFlute(c, t, freq, dur) {
    var o = osc(c, "sine", freq, t);
    var vib = osc(c, "sine", 5, t);
    var vibG = c.createGain();
    vibG.gain.value = 3;
    vib.connect(vibG).connect(o.frequency);

    var g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.1, t + .07);
    g.gain.setValueAtTime(.1, t + dur - .07);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(c.destination);

    o.start(t); o.stop(t + dur + .05);
    vib.start(t); vib.stop(t + dur + .05);
  }

  function synthXylo(c, t, freq, dur) {
    var o = osc(c, "triangle", freq, t);
    var g = fadeGain(c, t, .14, dur * .55);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur * .55 + .05);

    var o2 = osc(c, "sine", freq * 3, t);
    var g2 = fadeGain(c, t, .03, dur * .25);
    o2.connect(g2).connect(c.destination);
    o2.start(t); o2.stop(t + dur * .25 + .05);
  }

  function playNote(freq) {
    var c = ensureAudio();
    if (!c) return;
    var t = c.currentTime;
    var d = 1.4;
    switch (inst) {
      case "piano":  synthPiano(c, t, freq, d);  break;
      case "guitar": synthGuitar(c, t, freq, d);  break;
      case "flute":  synthFlute(c, t, freq, d);   break;
      case "xylo":   synthXylo(c, t, freq, d);    break;
    }
  }

  /* ── UI Sound Effects ─────────────────────────────────── */

  function sfxFlip()  { var c = ensureAudio(); if (!c) return; tone(c, 880, .05, "sine", .06); }
  function sfxMatch() { var c = ensureAudio(); if (!c) return; var t = c.currentTime;
    tone(c, 523, .4, "sine", .08); tone(c, 659, .4, "sine", .08, .06); tone(c, 784, .4, "sine", .08, .12);
  }
  function sfxFail()  { var c = ensureAudio(); if (!c) return; var t = c.currentTime;
    tone(c, 440, .25, "triangle", .07); tone(c, 370, .25, "triangle", .07, .1);
  }
  function sfxWin()   { var c = ensureAudio(); if (!c) return;
    [523,659,784,1047].forEach(function (f, i) { tone(c, f, .35, "sine", .1, i * .1); });
  }

  function tone(c, freq, dur, type, vol) {
    var t = c.currentTime;
    var o = osc(c, type, freq, t);
    var g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .006);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + .02);
  }

  /* ================================================================
     PARTICLES
     ================================================================ */

  function burst(x, y, n) {
    for (var i = 0; i < n; i++) {
      (function () {
        var el = document.createElement("div");
        el.className = "particle " + (Math.random() < .6 ? "warm" : "rose");
        var sz = 5 + Math.random() * 5;
        el.style.width = sz + "px";
        el.style.height = sz + "px";
        el.style.left = x + "px";
        el.style.top = y + "px";
        el.style.setProperty("--dx", ((Math.random() - .5) * 70) + "px");
        el.style.setProperty("--dy", (-(50 + Math.random() * 70)) + "px");
        el.style.animation = "rise " + (.7 + Math.random() * .4) + "s ease-out forwards";
        document.body.appendChild(el);
        setTimeout(function () { el.remove(); }, 1300);
      })();
    }
  }

  function confetti() {
    var cx = innerWidth / 2, cy = innerHeight * .3;
    var cols = ["#ffd54f","#ffb300","#ff8f00","#ff6f00","#f48fb1","#b39ddb"];
    for (var i = 0; i < 45; i++) {
      (function (idx) {
        setTimeout(function () {
          var el = document.createElement("div");
          el.className = "confetti";
          var sz = 6 + Math.random() * 5;
          el.style.width = sz + "px";
          el.style.height = sz + "px";
          el.style.background = cols[idx % cols.length];
          el.style.borderRadius = Math.random() < .4 ? "2px" : "50%";
          el.style.left = (cx + (Math.random() - .5) * 220) + "px";
          el.style.top = (cy + (Math.random() - .5) * 60) + "px";
          el.style.setProperty("--dx", ((Math.random() - .5) * 280) + "px");
          el.style.setProperty("--dy", (80 + Math.random() * 180) + "px");
          el.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
          el.style.animation = "fall " + (2 + Math.random() * 1.5) + "s ease-out forwards";
          document.body.appendChild(el);
          setTimeout(function () { el.remove(); }, 4000);
        }, idx * 16);
      })(i);
    }
  }

  /* ================================================================
     DECK
     ================================================================ */

  function makeDeck() {
    var scale = SCALES[scaleKey];
    var n = DIFF[diff].pairs;
    totalPairs = n;

    /* pick first n keys, cap at available */
    var keys = scale.keys.slice(0, Math.min(n, scale.keys.length));
    totalPairs = keys.length;

    var deck = [];
    keys.forEach(function (key, i) {
      var note = N[key];
      if (!note) return;
      var obj = { type: i, key: key, name: note.name, freq: note.freq, color: COLORS[i % COLORS.length] };
      deck.push(obj);
      deck.push(Object.assign({}, obj));
    });

    /* Fisher-Yates */
    for (var j = deck.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = deck[j]; deck[j] = deck[k]; deck[k] = tmp;
    }

    return deck.map(function (c, idx) {
      c.idx = idx;
      c.el = null;
      c.flipped = false;
      c.matched = false;
      return c;
    });
  }

  /* ================================================================
     RENDER
     ================================================================ */

  function render() {
    dom.grid.innerHTML = "";

    cards.forEach(function (c) {
      var root = document.createElement("div");
      root.className = "card";
      root.tabIndex = 0;
      root.setAttribute("role", "button");
      root.setAttribute("aria-label", "\u0628\u0637\u0627\u0642\u0629 \u0645\u062E\u0641\u064A\u0629");
      root.dataset.idx = c.idx;

      var inner = document.createElement("div");
      inner.className = "card-inner";

      /* Face 1: Back (wood) */
      var back = document.createElement("div");
      back.className = "card-face card-back";
      var deco = document.createElement("div");
      deco.className = "deco";
      back.appendChild(deco);

      /* Face 2: Front (uniform — tone icon) */
      var front = document.createElement("div");
      front.className = "card-face card-front";
      var toneIcon = document.createElement("span");
      toneIcon.className = "tone-icon";
      toneIcon.textContent = "\u266A";
      front.appendChild(toneIcon);

      /* Face 3: Note (matched — shows note name) */
      var note = document.createElement("div");
      note.className = "card-face card-note";
      note.style.background = c.color + "18";
      note.style.borderColor = c.color;
      var noteName = document.createElement("span");
      noteName.className = "note-name";
      noteName.textContent = c.name;
      var noteFreq = document.createElement("span");
      noteFreq.className = "note-freq";
      noteFreq.textContent = Math.round(c.freq) + " Hz";
      note.appendChild(noteName);
      note.appendChild(noteFreq);

      inner.appendChild(back);
      inner.appendChild(front);
      inner.appendChild(note);
      root.appendChild(inner);
      dom.grid.appendChild(root);

      c.el = root;

      root.addEventListener("click", function () { onPick(c); });
      root.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(c); }
      });
    });
  }

  /* ================================================================
     TIMER
     ================================================================ */

  function startTick() {
    if (tickId) return;
    tickId = setInterval(function () {
      seconds++;
      dom.timer.textContent = fmtTime(seconds);
    }, 1000);
  }

  function stopTick() {
    clearInterval(tickId);
    tickId = null;
  }

  function fmtTime(s) {
    var m = Math.floor(s / 60);
    var sec = s % 60;
    return m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  /* ================================================================
     GAME LOGIC
     ================================================================ */

  function onPick(c) {
    if (locked || c.flipped || c.matched || c === first) return;
    if (!started) { started = true; startTick(); }

    /* flip + play tone */
    c.flipped = true;
    c.el.classList.add("flipped", "sound");
    sfxFlip();
    playNote(c.freq);

    /* remove sound ring class after anim */
    setTimeout(function () { c.el.classList.remove("sound"); }, 750);

    if (!first) { first = c; return; }

    second = c;
    locked = true;
    moves++;
    dom.moves.textContent = moves;

    checkPair();
  }

  function checkPair() {
    if (first.type === second.type) onMatch();
    else onMismatch();
  }

  function onMatch() {
    first.matched = true;
    second.matched = true;
    first.el.classList.add("matched");
    second.el.classList.add("matched");
    first.el.setAttribute("aria-label", first.name);
    second.el.setAttribute("aria-label", second.name);

    matched++;
    sfxMatch();

    var r1 = first.el.getBoundingClientRect();
    var r2 = second.el.getBoundingClientRect();
    burst((r1.left + r2.left + r1.width) / 2, (r1.top + r2.top + r1.height) / 2, 10);

    resetPair();
    if (matched === totalPairs) setTimeout(onWin, 350);
  }

  function onMismatch() {
    first.el.classList.add("wrong");
    second.el.classList.add("wrong");
    sfxFail();

    setTimeout(function () {
      if (first) { first.flipped = false; first.el.classList.remove("flipped", "wrong"); }
      if (second) { second.flipped = false; second.el.classList.remove("flipped", "wrong"); }
      resetPair();
    }, 1100);
  }

  function resetPair() {
    first = null;
    second = null;
    locked = false;
  }

  /* ================================================================
     VICTORY
     ================================================================ */

  function onWin() {
    stopTick();
    sfxWin();
    confetti();
    dom.overlayMsg.textContent =
      "\u0627\u0644\u062D\u0631\u0643\u0627\u062A: " + moves +
      "  |  \u0627\u0644\u0648\u0642\u062A: " + fmtTime(seconds);
    dom.overlay.classList.remove("hidden");
    logI("Victory — " + moves + " moves, " + seconds + "s");
  }

  /* ================================================================
     RESET
     ================================================================ */

  function restart() {
    stopTick();
    cards = [];
    first = null;
    second = null;
    locked = false;
    moves = 0;
    matched = 0;
    seconds = 0;
    started = false;
    dom.moves.textContent = "0";
    dom.timer.textContent = "0:00";
    dom.overlay.classList.add("hidden");
    cards = makeDeck();
    render();
    logI("New game — " + totalPairs + " pairs, " + scaleKey + ", " + inst);
  }

  /* ================================================================
     SETTINGS
     ================================================================ */

  function setupSettings() {
    /* difficulty */
    dom.diffBtns.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dom.diffBtns.querySelectorAll(".btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        diff = btn.dataset.v;
        restart();
      });
    });

    /* scale */
    dom.scaleSel.addEventListener("change", function () {
      scaleKey = dom.scaleSel.value;
      restart();
    });

    /* instrument — no restart, just change timbre */
    dom.instSel.addEventListener("change", function () {
      inst = dom.instSel.value;
    });
  }

  /* ================================================================
     INIT
     ================================================================ */

  function init() {
    dom.grid      = $("grid");
    dom.moves     = $("moves");
    dom.timer     = $("timer");
    dom.overlay   = $("overlay");
    dom.overlayMsg = $("overlayMsg");
    dom.diffBtns  = $("diffGroup");
    dom.scaleSel  = $("scaleSel");
    dom.instSel   = $("instSel");

    $("restartBtn").addEventListener("click", restart);
    $("overlayRestart").addEventListener("click", restart);

    /* unlock audio on first user gesture */
    document.body.addEventListener("click", function () { ensureAudio(); }, { once: true });

    setupSettings();
    cards = makeDeck();
    render();
    logI("Ready — " + totalPairs + " pairs");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();