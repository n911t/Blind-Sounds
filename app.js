/* ============================================================
   MEMORY MATCH: COZY FOREST — Sound Edition (Music Theory)
   Vanilla JS · Zero deps · Single IIFE · 12-TET Accurate
   ============================================================ */

;(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════════════
     THEORY — Accurate 12-TET Music Engine
     A4 = 440 Hz · Equal Temperament
     ═══════════════════════════════════════════════════════════ */

  var THEORY = (function () {

    var NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

    var ARABIC_NAMES = {
      "C":"دو", "C#":"دو#", "D":"ري", "D#":"ري#", "E":"مي",
      "F":"فا", "F#":"فا#", "G":"صول", "G#":"صول#", "A":"لا", "A#":"لا#", "B":"سي"
    };

    var DEGREE_NAMES_MAJOR = ["الدرجة الأولى","الدرجة الثانية","الدرجة الثالثة","الرابعة","الخامسة","السادسة","السابعة"];
    var DEGREE_NAMES_MINOR = ["الدرجة الأولى","الدرجة الثانية","المصغر الثالثة","الرابعة","الخامسة","المصغر السادسة","السابعة"];

    var SCALES = {
      major:   { name:"سلم كبير",   intervals:[0,2,4,5,7,9,11],  degreeNames: DEGREE_NAMES_MAJOR, qualities:["Major","minor","minor","Major","Major","minor","diminished"] },
      minor:   { name:"سلم صغير",   intervals:[0,2,3,5,7,8,10],  degreeNames: DEGREE_NAMES_MINOR, qualities:["minor","diminished","Major","minor","minor","Major","Major"] },
      dorian:  { name:"سلم دوريان", intervals:[0,2,3,5,7,9,10],  degreeNames: DEGREE_NAMES_MINOR, qualities:["minor","minor","Major","Major","minor","diminished","Major"] },
      mixolydian:{ name:"سلم ميكсолديان",intervals:[0,2,4,5,7,9,10],degreeNames:DEGREE_NAMES_MAJOR,qualities:["Major","major","diminished","minor","minor","major","minor"] },
      penta:   { name:"سلم بيناتوني",intervals:[0,2,4,7,9],      degreeNames:["الدرجة الأولى","الدرجة الثانية","الدرجة الثالثة","الخامسة","السادسة"], qualities:["Major","Major","Major","Major","Major"] },
      blues:   { name:"سلم بلوز",    intervals:[0,3,5,6,7,10],   degreeNames:["الدرجة الأولى","المصغر الثالثة","الرابعة","المنقوص الخامسة","الخامسة","المصغر السابعة"], qualities:["Major","Major","Major","Major","Major","Major"] },
      harmonic:{ name:"سلم هارموني صغير",intervals:[0,2,3,5,7,8,11],degreeNames:DEGREE_NAMES_MINOR,qualities:["minor","diminished","augmented","minor","Major","Major","diminished"] }
    };

    function midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function noteIndex(name) {
      var base = name.replace(/#|b/g, "");
      var idx = NOTE_NAMES.indexOf(base);
      if (idx === -1) idx = 0;
      if (name.indexOf("#") !== -1) idx = (idx + 1) % 12;
      if (name.indexOf("b") !== -1) idx = (idx + 11) % 12;
      return idx;
    }

    function generateScale(rootNote, scaleType) {
      var scale = SCALES[scaleType];
      if (!scale) return [];
      var rootIdx = noteIndex(rootNote);
      var octave = 4;
      var notes = [];
      for (var i = 0; i < scale.intervals.length; i++) {
        var semitones = scale.intervals[i];
        var noteIdx = (rootIdx + semitones) % 12;
        var noteName = NOTE_NAMES[noteIdx];
        var midi = (octave + 1) * 12 + noteIdx;
        if (noteIdx < rootIdx && i > 0) midi += 12;
        notes.push({
          name: noteName,
          arabicName: ARABIC_NAMES[noteName],
          freq: Math.round(midiToFreq(midi) * 100) / 100,
          midi: midi,
          degree: i + 1,
          degreeName: scale.degreeNames[i],
          quality: scale.qualities[i]
        });
      }
      return notes;
    }

    function getCircleOfFifths(rootNote) {
      var rootIdx = noteIndex(rootNote);
      var result = [];
      for (var i = 0; i < 12; i++) {
        var idx = (rootIdx + i * 7) % 12;
        result.push(NOTE_NAMES[idx]);
      }
      return result;
    }

    function getCircleOfFourths(rootNote) {
      var rootIdx = noteIndex(rootNote);
      var result = [];
      for (var i = 0; i < 12; i++) {
        var idx = (rootIdx + i * 5) % 12;
        result.push(NOTE_NAMES[idx]);
      }
      return result;
    }

    return {
      NOTE_NAMES: NOTE_NAMES,
      ARABIC_NAMES: ARABIC_NAMES,
      SCALES: SCALES,
      midiToFreq: midiToFreq,
      noteIndex: noteIndex,
      generateScale: generateScale,
      getCircleOfFifths: getCircleOfFifths,
      getCircleOfFourths: getCircleOfFourths
    };
  })();

  /* ═══════════════════════════════════════════════════════════
     ROOT NOTES — 12 chromatic roots
     ═══════════════════════════════════════════════════════════ */

  var ROOT_NOTES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

  var ROOT_LABELS = {
    "C":"دو","C#":"دو#","D":"ري","D#":"ري#","E":"مي","F":"فا",
    "F#":"فا#","G":"صول","G#":"صول#","A":"لا","A#":"لا#","B":"سي"
  };

  /* ═══════════════════════════════════════════════════════════
     DIFFICULTY
     ═══════════════════════════════════════════════════════════ */

  var DIFF = {
    easy:   { pairs: 4,  label: "سهل" },
    medium: { pairs: 6,  label: "متوسط" },
    hard:   { pairs: 8,  label: "صعب" }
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
  var diff = "easy", scaleType = "major", rootNote = "C", inst = "piano";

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

  function osc(c, type, freq) {
    var o = c.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    return o;
  }

  function fadeGain(c, startTime, vol, dur) {
    var g = c.createGain();
    g.gain.setValueAtTime(0, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + .008);
    g.gain.exponentialRampToValueAtTime(.001, startTime + dur);
    return g;
  }

  /* ── Instrument Synths ────────────────────────────────── */

  function synthPiano(c, t, freq, dur) {
    var o1 = osc(c, "sine", freq);
    var g1 = fadeGain(c, t, .13, dur);
    o1.connect(g1).connect(c.destination);
    o1.start(t); o1.stop(t + dur + .05);

    var o2 = osc(c, "triangle", freq * 2);
    var g2 = fadeGain(c, t, .04, dur * .6);
    o2.connect(g2).connect(c.destination);
    o2.start(t); o2.stop(t + dur * .6 + .05);
  }

  function synthGuitar(c, t, freq, dur) {
    var o = osc(c, "sawtooth", freq);
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = freq * 3.5;
    f.Q.value = 1;
    var g = fadeGain(c, t, .1, dur * .5);
    o.connect(f).connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur * .5 + .05);
  }

  function synthFlute(c, t, freq, dur) {
    var o = osc(c, "sine", freq);
    var vib = osc(c, "sine", 5);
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
    var o = osc(c, "triangle", freq);
    var g = fadeGain(c, t, .14, dur * .55);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur * .55 + .05);

    var o2 = osc(c, "sine", freq * 3);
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

  function sfxFlip() {
    var c = ensureAudio(); if (!c) return;
    uiTone(c, 880, .05, "sine", .06);
  }

  function sfxMatch() {
    var c = ensureAudio(); if (!c) return;
    uiTone(c, 523, .4, "sine", .08);
    uiTone(c, 659, .4, "sine", .08, .06);
    uiTone(c, 784, .4, "sine", .08, .12);
  }

  function sfxFail() {
    var c = ensureAudio(); if (!c) return;
    uiTone(c, 440, .25, "triangle", .07);
    uiTone(c, 370, .25, "triangle", .07, .1);
  }

  function sfxWin() {
    var c = ensureAudio(); if (!c) return;
    [523,659,784,1047].forEach(function (f, i) {
      uiTone(c, f, .35, "sine", .1, i * .1);
    });
  }

  function uiTone(c, freq, dur, type, vol, delay) {
    var t = c.currentTime + (delay || 0);
    var o = osc(c, type, freq);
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
     SCALE INFO DISPLAY
     ================================================================ */

  function updateScaleInfo() {
    var scale = THEORY.generateScale(rootNote, scaleType);
    var diffPairs = DIFF[diff].pairs;
    var display = scale.slice(0, diffPairs);

    var html = '<div class="scale-info-title">' +
      THEORY.SCALES[scaleType].name + ' — ' + ROOT_LABELS[rootNote] + '</div>';
    html += '<div class="scale-info-notes">';
    display.forEach(function (n) {
      html += '<span class="scale-note">' +
        '<span class="scale-note-name">' + n.name + '</span>' +
        '<span class="scale-note-arabic">' + n.arabicName + '</span>' +
        '<span class="scale-note-freq">' + n.freq + ' Hz</span>' +
        '</span>';
    });
    html += '</div>';
    html += '<div class="scale-info-circle">';
    html += '<span class="circle-label">دوائر الموسيقى:</span> ';
    html += '<span class="circle-item">الدوائر الخامس: ' +
      THEORY.getCircleOfFifths(rootNote).slice(0, 7).join(' → ') + '</span>';
    html += '</div>';

    dom.scaleInfo.innerHTML = html;
  }

  /* ================================================================
     DECK
     ================================================================ */

  function makeDeck() {
    var scale = THEORY.generateScale(rootNote, scaleType);
    var n = DIFF[diff].pairs;
    totalPairs = Math.min(n, scale.length);

    var deck = [];
    for (var i = 0; i < totalPairs; i++) {
      var note = scale[i];
      var obj = {
        type: i,
        name: note.name,
        arabicName: note.arabicName,
        freq: note.freq,
        midi: note.midi,
        degree: note.degree,
        degreeName: note.degreeName,
        quality: note.quality,
        color: COLORS[i % COLORS.length]
      };
      deck.push(obj);
      deck.push(Object.assign({}, obj));
    }

    /* Fisher-Yates shuffle */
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
      root.setAttribute("aria-label", "بطاقة مخفية");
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

      /* Face 3: Note (matched — shows note name + theory info) */
      var note = document.createElement("div");
      note.className = "card-face card-note";
      note.style.background = c.color + "18";
      note.style.borderColor = c.color;

      var noteName = document.createElement("span");
      noteName.className = "note-name";
      noteName.textContent = c.name;

      var noteArabic = document.createElement("span");
      noteArabic.className = "note-arabic";
      noteArabic.textContent = c.arabicName;

      var noteDegree = document.createElement("span");
      noteDegree.className = "note-degree";
      noteDegree.textContent = c.degreeName + ' (' + c.quality + ')';

      var noteFreq = document.createElement("span");
      noteFreq.className = "note-freq";
      noteFreq.textContent = c.freq + " Hz";

      note.appendChild(noteName);
      note.appendChild(noteArabic);
      note.appendChild(noteDegree);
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
    first.el.setAttribute("aria-label", first.name + " " + first.arabicName);
    second.el.setAttribute("aria-label", second.name + " " + second.arabicName);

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
      "الحركات: " + moves + "  |  الوقت: " + fmtTime(seconds);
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
    updateScaleInfo();
    cards = makeDeck();
    render();
    logI("New game — " + totalPairs + " pairs, " + rootNote + " " + scaleType + ", " + inst);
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

    /* scale type */
    dom.scaleSel.addEventListener("change", function () {
      scaleType = dom.scaleSel.value;
      restart();
    });

    /* instrument — no restart, just change timbre */
    dom.instSel.addEventListener("change", function () {
      inst = dom.instSel.value;
    });

    /* root note buttons */
    dom.rootBtns.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dom.rootBtns.querySelectorAll(".btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        rootNote = btn.dataset.v;
        restart();
      });
    });
  }

  /* ================================================================
     INIT
     ================================================================ */

  function init() {
    dom.grid       = $("grid");
    dom.moves      = $("moves");
    dom.timer      = $("timer");
    dom.overlay    = $("overlay");
    dom.overlayMsg = $("overlayMsg");
    dom.diffBtns   = $("diffGroup");
    dom.scaleSel   = $("scaleSel");
    dom.instSel    = $("instSel");
    dom.rootBtns   = $("rootGroup");
    dom.scaleInfo  = $("scaleInfo");

    $("restartBtn").addEventListener("click", restart);
    $("overlayRestart").addEventListener("click", restart);

    /* unlock audio on first user gesture */
    document.body.addEventListener("click", function () { ensureAudio(); }, { once: true });

    setupSettings();
    updateScaleInfo();
    cards = makeDeck();
    render();
    logI("Ready — " + totalPairs + " pairs, " + rootNote + " " + scaleType);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
