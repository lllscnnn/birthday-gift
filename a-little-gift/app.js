/* ============================================================
   生日礼物网站 · 交互逻辑
   一般不需要改这个文件，改 config.js 就够了。
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.GIFT_CONFIG || {};
  var PREVIEW = /[?&]preview\b/.test(location.search);
  if (PREVIEW) document.documentElement.classList.add("preview");

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function text(v) { return v == null ? "" : String(v); }

  /* ---------- 基本信息 ---------- */
  var friendName = text(cfg.friendName || "朋友");
  $$("[data-name]").forEach(function (el) { el.textContent = friendName; });
  document.title = "给 " + friendName;

  var coverImg = $("#coverImg");
  if (coverImg && cfg.cover) coverImg.src = cfg.cover;

  var signatureEl = $("[data-signature]");
  if (signatureEl) signatureEl.textContent = text(cfg.signature || "");

  var musicLabel = $("#musicLabel");
  if (musicLabel) musicLabel.textContent = text(cfg.musicLabel || "");

  /* ---------- 飘雪 & 氧气微粒 ---------- */
  var snow = $("#snow");
  if (snow) {
    var s;
    for (s = 0; s < 28; s++) {
      var flake = document.createElement("span");
      flake.style.left = (Math.random() * 100).toFixed(2) + "%";
      flake.style.animationDuration = (9 + Math.random() * 11).toFixed(2) + "s";
      flake.style.animationDelay = (-Math.random() * 22).toFixed(2) + "s";
      flake.style.setProperty("--drift", ((Math.random() * 2 - 1) * 70).toFixed(0) + "px");
      var pick = Math.random();
      if (s % 9 === 4) flake.classList.add("gold");
      else if (s % 13 === 6) flake.classList.add("red");
      else if (pick < .35) flake.classList.add("small");
      else if (pick < .55) flake.classList.add("soft");
      else if (pick > .82) flake.classList.add("big");
      snow.appendChild(flake);
    }
    for (s = 0; s < 8; s++) {
      var mote = document.createElement("span");
      mote.className = "float";
      mote.style.left = (Math.random() * 100).toFixed(2) + "%";
      mote.style.top = (5 + Math.random() * 90).toFixed(2) + "%";
      mote.style.animationDuration = (9 + Math.random() * 12).toFixed(2) + "s";
      mote.style.animationDelay = (-Math.random() * 18).toFixed(2) + "s";
      mote.style.setProperty("--drift", ((Math.random() * 2 - 1) * 24).toFixed(0) + "px");
      snow.appendChild(mote);
    }
  }

  /* ---------- 滚动进场 ---------- */
  var revealEls = $$(".reveal");
  if (PREVIEW || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 一次一页翻页 ---------- */
  var deck = $("#deck");
  var allPages = $$(".page");
  var pager = $("#pager");
  var pagerDots = $("#pagerDots");
  var prevBtn = $("#prevPage");
  var nextBtn = $("#nextPage");
  var currentPage = null;

  function visiblePages() {
    return allPages.filter(function (p) { return !p.hidden; });
  }

  function updatePager() {
    var list = visiblePages();
    var idx = list.indexOf(currentPage);
    if (pagerDots) {
      pagerDots.innerHTML = "";
      list.forEach(function (p, i) {
        var dot = document.createElement("span");
        dot.className = "pager-dot" + (i === idx ? " is-active" : "");
        pagerDots.appendChild(dot);
      });
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx < 0 || idx >= list.length - 1;
  }

  function revealPage(el) {
    if (!el) return;
    $$(".reveal", el).forEach(function (node, i) {
      window.setTimeout(function () { node.classList.add("in"); }, 70 + i * 55);
    });
  }

  function showPage(el, opts) {
    if (!el || el.hidden) return false;
    var list = visiblePages();
    if (list.indexOf(el) === -1) return false;
    if (el === currentPage) {
      updatePager();
      return true;
    }
    allPages.forEach(function (p) {
      var active = p === el;
      p.classList.toggle("is-active", active);
      p.setAttribute("aria-hidden", active ? "false" : "true");
      if ("inert" in p) p.inert = !active;
    });
    currentPage = el;
    el.scrollTop = 0;
    updatePager();
    revealPage(el);
    if (el.id === "music-section" && !(opts && opts.skipAutoBgm)) {
      startBgmOnEnter();
    }
    var ae = document.activeElement;
    if (ae && ae !== document.body && !el.contains(ae) && pager && !pager.contains(ae) && ae.blur) {
      ae.blur();
    }
    return true;
  }

  function nextPage() {
    var list = visiblePages();
    var i = list.indexOf(currentPage);
    if (i >= 0 && i < list.length - 1) showPage(list[i + 1]);
  }

  function prevPage() {
    var list = visiblePages();
    var i = list.indexOf(currentPage);
    if (i > 0) showPage(list[i - 1]);
  }

  allPages.forEach(function (p) {
    var active = p.classList.contains("is-active");
    p.setAttribute("aria-hidden", active ? "false" : "true");
    if ("inert" in p) p.inert = !active;
    if (active) currentPage = p;
  });

  if (!currentPage) {
    var firstPage = visiblePages()[0];
    if (firstPage) showPage(firstPage);
  } else {
    updatePager();
    revealPage(currentPage);
  }

  if (prevBtn) prevBtn.addEventListener("click", prevPage);
  if (nextBtn) nextBtn.addEventListener("click", nextPage);

  window.addEventListener("keydown", function (e) {
    var target = e.target || {};
    var tag = (target.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      nextPage();
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      prevPage();
    }
  });

  if (deck) {
    var swipeStart = null;
    deck.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) {
        swipeStart = null;
        return;
      }
      var target = e.target;
      if (target && target.closest && target.closest("input, textarea, select, button, a, [role=button]")) {
        swipeStart = null;
        return;
      }
      swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    deck.addEventListener("touchend", function (e) {
      if (!swipeStart) return;
      var t = e.changedTouches && e.changedTouches[0];
      var start = swipeStart;
      swipeStart = null;
      if (!t) return;
      var dx = t.clientX - start.x;
      var dy = t.clientY - start.y;
      if (Math.abs(dy) < 56 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
      if (currentPage && currentPage.scrollHeight > currentPage.clientHeight + 2) {
        if (dy < 0 && currentPage.scrollTop + currentPage.clientHeight < currentPage.scrollHeight - 4) return;
        if (dy > 0 && currentPage.scrollTop > 4) return;
      }
      if (dy < 0) nextPage(); else prevPage();
    }, { passive: true });

    var wheelAt = 0;
    deck.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaY) < 8) return;
      if (currentPage && currentPage.scrollHeight > currentPage.clientHeight + 2) {
        if (e.deltaY > 0 && currentPage.scrollTop + currentPage.clientHeight < currentPage.scrollHeight - 4) return;
        if (e.deltaY < 0 && currentPage.scrollTop > 4) return;
      }
      e.preventDefault();
      var now = Date.now();
      if (now < wheelAt) return;
      wheelAt = now + 650;
      if (e.deltaY > 0) nextPage(); else prevPage();
    }, { passive: false });
  }

  /* ---------- 封面按钮 ---------- */
  var enterBtn = $("#enterBtn");
  if (enterBtn) {
    enterBtn.addEventListener("click", function () {
      showPage($("#music-section"));
    });
  }

  /* ---------- 照片数据 ---------- */
  var photos = (Array.isArray(cfg.photos) ? cfg.photos : []).filter(function (p) {
    return p && p.src;
  });

  /* ---------- 旋转木马 ---------- */
  var ring = $("#ring");
  var carousel = $("#carousel");
  var musicSection = $("#music-section");
  var musicHint = $("#musicHint");

  var horseSeats = [];
  var carouselSpin = { angle: 0, running: false, raf: 0, last: 0 };
  var carouselReducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function layoutHorses() {
    if (!ring || !horseSeats.length) return;
    var stage = ring.parentNode;
    var stageWidth = stage && stage.clientWidth ? stage.clientWidth : 346;
    var radius = Math.max(86, Math.min(160, stageWidth * 0.31));
    var count = horseSeats.length;
    for (var i = 0; i < count; i++) {
      var theta = carouselSpin.angle + i * 2 * Math.PI / count;
      var z = Math.cos(theta);
      var depth = (z + 1) / 2;
      var x = Math.sin(theta) * radius;
      var y = -(1 - depth) * 22;
      var scale = 0.7 + 0.32 * depth;
      var mirror = z < 0 ? -1 : 1;
      var seatEl = horseSeats[i];
      seatEl.style.transform =
        "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" +
        (scale * mirror).toFixed(3) + "," + scale.toFixed(3) + ")";
      seatEl.style.zIndex = String(Math.round(depth * 100) + 1);
    }
  }

  function carouselTick(ts) {
    if (!carouselSpin.running) return;
    if (!carouselSpin.last) carouselSpin.last = ts;
    var dt = Math.min(0.05, (ts - carouselSpin.last) / 1000);
    carouselSpin.last = ts;
    carouselSpin.angle = (carouselSpin.angle + dt * (2 * Math.PI / 30)) % (2 * Math.PI);
    layoutHorses();
    carouselSpin.raf = window.requestAnimationFrame(carouselTick);
  }

  function setCarouselSpin(on) {
    on = !!on && !carouselReducedMotion;
    if (carousel) carousel.setAttribute("data-spinning", on ? "1" : "0");
    if (on === carouselSpin.running) return;
    carouselSpin.running = on;
    if (on) {
      carouselSpin.last = 0;
      carouselSpin.raf = window.requestAnimationFrame(carouselTick);
    } else if (carouselSpin.raf) {
      window.cancelAnimationFrame(carouselSpin.raf);
      carouselSpin.raf = 0;
    }
  }

  if (ring) {
    var horses = ["assets/decor/horse-a.svg", "assets/decor/horse-b.svg"];
    var horseCount = 8;
    for (var h = 0; h < horseCount; h++) {
      var seat = document.createElement("div");
      seat.className = "horse-seat";
      seat.setAttribute("aria-hidden", "true");

      var bob = document.createElement("div");
      bob.className = "horse-bob";
      bob.style.setProperty("--bob-delay", (-h * 0.37).toFixed(2) + "s");

      var horse = document.createElement("img");
      horse.src = horses[h % 2];
      horse.alt = "";
      horse.draggable = false;
      horse.decoding = "async";

      bob.appendChild(horse);
      seat.appendChild(bob);
      ring.appendChild(seat);
      horseSeats.push(seat);
    }
    if (carousel) carousel.setAttribute("data-spinning", "0");
    layoutHorses();
    window.addEventListener("resize", layoutHorses);
  }

  /* ---------- 音乐 + 语音 ---------- */
  var audio = $("#music-audio");
  var voiceAudio = $("#voice-audio");
  var playing = false;
  var voicePlaying = false;
  var voiceAvailable = !!(voiceAudio && cfg.voice);
  var BGM_LEVEL = 0.5;
  var BGM_UNDER_VOICE = 0.2;

  function updateMusicUI() {
    if (musicSection) musicSection.classList.toggle("playing", playing);
    if (carousel) carousel.setAttribute("aria-pressed", voicePlaying ? "true" : "false");
    setCarouselSpin(playing);
    if (!musicHint) return;
    if (voicePlaying) {
      musicHint.textContent = "♪ 正在听 · 语音和配乐一起";
    } else if (playing) {
      musicHint.textContent = voiceAvailable
        ? "♪ 配乐正在播放 · 轻触旋转木马听我说"
        : "♪ 配乐正在播放";
    } else {
      musicHint.textContent = voiceAvailable
        ? "轻触旋转木马 · 听我说"
        : "轻触旋转木马 · 播放音乐";
    }
  }

  if (audio) {
    audio.src = cfg.music || "assets/audio/music.wav";
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = BGM_LEVEL;
    audio.addEventListener("error", function () {
      playing = false;
      updateMusicUI();
      if (musicHint && !voicePlaying) musicHint.textContent = "没有找到配乐文件，把音频放进 assets/audio/ 就好。";
    });
  }

  if (voiceAudio && cfg.voice) {
    voiceAudio.src = cfg.voice;
    voiceAudio.preload = "auto";
    voiceAudio.volume = 1;
    voiceAudio.addEventListener("ended", function () {
      voicePlaying = false;
      if (audio) audio.volume = BGM_LEVEL;
      updateMusicUI();
    });
    voiceAudio.addEventListener("error", function () {
      voiceAvailable = false;
      voicePlaying = false;
      if (audio) audio.volume = BGM_LEVEL;
      updateMusicUI();
    });
  }

  updateMusicUI();

  function startBgmOnEnter() {
    if (!audio) return;
    if (audio.paused) {
      try { audio.currentTime = 0; } catch (e) {}
    }
    playing = true;
    audio.volume = voicePlaying ? BGM_UNDER_VOICE : BGM_LEVEL;
    if (audio.paused) {
      var musicPromise = audio.play();
      if (musicPromise && typeof musicPromise.catch === "function") {
        musicPromise.catch(function () {
          if (audio.paused) {
            playing = false;
            updateMusicUI();
          }
        });
      }
    }
    updateMusicUI();
  }

  function startVoiceAndMusic() {
    if (!audio && !voiceAudio) return;
    var hasVoice = !!(voiceAudio && voiceAvailable);
    if (voiceAudio) {
      voiceAudio.pause();
      try { voiceAudio.currentTime = 0; } catch (e) {}
      voiceAudio.volume = 1;
    }
    voicePlaying = hasVoice;

    if (audio) {
      audio.volume = hasVoice ? BGM_UNDER_VOICE : BGM_LEVEL;
      if (audio.paused) {
        try { audio.currentTime = 0; } catch (e) {}
        playing = true;
        var musicPromise = audio.play();
        if (musicPromise && typeof musicPromise.catch === "function") {
          musicPromise.catch(function () {
            if (audio.paused) {
              playing = false;
              updateMusicUI();
            }
          });
        }
      } else {
        playing = true;
      }
    }

    if (hasVoice) {
      var voicePromise = voiceAudio.play();
      if (voicePromise && typeof voicePromise.catch === "function") {
        voicePromise.catch(function () {
          voicePlaying = false;
          if (audio) audio.volume = BGM_LEVEL;
          updateMusicUI();
        });
      }
    } else if (audio) {
      audio.volume = BGM_LEVEL;
    }

    updateMusicUI();
  }

  function pauseVoiceAndMusic() {
    if (voiceAudio) voiceAudio.pause();
    if (audio) audio.pause();
    playing = false;
    voicePlaying = false;
    if (audio) audio.volume = BGM_LEVEL;
    updateMusicUI();
  }

  function toggleMusic() {
    if (!audio && !voiceAudio) return;
    if (voicePlaying || (!voiceAvailable && playing)) {
      pauseVoiceAndMusic();
    } else {
      startVoiceAndMusic();
    }
  }

  if (carousel) {
    carousel.addEventListener("click", toggleMusic);
    carousel.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleMusic();
      }
    });
  }

  /* ---------- 小音效（快门、开门、吹蜡烛） ---------- */
  var actx = null;

  function getCtx() {
    try {
      if (!actx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === "suspended") actx.resume();
      return actx;
    } catch (e) {
      return null;
    }
  }

  function playShutterSound() {
    var ctx = getCtx();
    if (!ctx) return;
    var duration = 0.08;
    var buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
    }
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2200;
    filter.Q.value = 0.8;
    var gain = ctx.createGain();
    gain.gain.value = 0.16;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  function playChime() {
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    [659.25, 830.61, 987.77, 1318.51].forEach(function (freq, i) {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      var gain = ctx.createGain();
      var t0 = now + i * 0.11;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.1, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.35);
    });
  }

  function playBlowSound() {
    var ctx = getCtx();
    if (!ctx) return;
    var duration = 0.7;
    var buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      var t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, t * 1.4)) * 0.5;
    }
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + duration);
    var gain = ctx.createGain();
    gain.gain.value = 0.22;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  function playFireworksSound() {
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime;
    var sr = ctx.sampleRate;

    // 礼花炮“嘭”的一声：短促的噪声 + 低频
    var popLength = Math.floor(sr * 0.35);
    var popBuffer = ctx.createBuffer(1, popLength, sr);
    var popData = popBuffer.getChannelData(0);
    for (var i = 0; i < popLength; i++) {
      var t = i / sr;
      popData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 16) * 0.78;
    }
    var popSource = ctx.createBufferSource();
    popSource.buffer = popBuffer;
    var popFilter = ctx.createBiquadFilter();
    popFilter.type = "lowpass";
    popFilter.frequency.setValueAtTime(3200, now);
    popFilter.frequency.exponentialRampToValueAtTime(500, now + 0.25);
    var popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.exponentialRampToValueAtTime(0.28, now + 0.008);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    popSource.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(ctx.destination);
    popSource.start(now);

    var thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    var thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.17, now + 0.008);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.3);

    // 彩带散开的“噼啪”声
    var sparkleLength = Math.floor(sr * 1.5);
    var sparkleBuffer = ctx.createBuffer(2, sparkleLength, sr);
    for (var ch = 0; ch < 2; ch++) {
      var channel = sparkleBuffer.getChannelData(ch);
      for (var p = 0; p < 22; p++) {
        var start = 0.14 + Math.random() * 1.1;
        var burst = 0.004 + Math.random() * 0.016;
        var amp = 0.1 + Math.random() * 0.3;
        var startSample = Math.floor(start * sr);
        var burstSamples = Math.max(1, Math.floor(burst * sr));
        for (var j = 0; j < burstSamples && startSample + j < sparkleLength; j++) {
          channel[startSample + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (burstSamples * 0.3));
        }
      }
    }
    var sparkleSource = ctx.createBufferSource();
    sparkleSource.buffer = sparkleBuffer;
    var sparkleFilter = ctx.createBiquadFilter();
    sparkleFilter.type = "highpass";
    sparkleFilter.frequency.value = 1200;
    var sparkleGain = ctx.createGain();
    sparkleGain.gain.setValueAtTime(0.0001, now);
    sparkleGain.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
    sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    sparkleSource.connect(sparkleFilter);
    sparkleFilter.connect(sparkleGain);
    sparkleGain.connect(ctx.destination);
    sparkleSource.start(now + 0.05);

    // 礼花散开时的几颗小铃音
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach(function (freq, index) {
      var start = now + 0.08 + index * 0.09;
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      var toneGain = ctx.createGain();
      toneGain.gain.setValueAtTime(0.0001, start);
      toneGain.gain.exponentialRampToValueAtTime(0.05, start + 0.01);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(toneGain);
      toneGain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  /* ---------- 拍立得 ---------- */
  var photoStack = $("#photoStack");
  var camera = $("#camera");
  var shutter = $("#shutter");
  var flashOverlay = $("#flashOverlay");
  var stackItems = [];
  var shotIndex = 0;
  var cooling = false;

  var SLOTS = [
    { tx: "0px", ty: "0px", rz: null, sc: "1" },
    { tx: "-14px", ty: "-12px", rz: "-5deg", sc: ".95" },
    { tx: "16px", ty: "-22px", rz: "6deg", sc: ".9" },
    { tx: "-6px", ty: "-32px", rz: "-2deg", sc: ".86" }
  ];

  function refreshStack() {
    stackItems.forEach(function (item, idx) {
      var slot = Math.min(idx, 3);
      item.el.classList.remove("slot-0", "slot-1", "slot-2", "slot-3");
      item.el.classList.add("slot-" + slot);
      item.el.style.setProperty("--tx", SLOTS[slot].tx);
      item.el.style.setProperty("--ty", SLOTS[slot].ty);
      item.el.style.setProperty("--rz", slot === 0 ? item.rot : SLOTS[slot].rz);
      item.el.style.setProperty("--sc", SLOTS[slot].sc);
    });
  }

  function addPolaroid() {
    if (!photoStack || !photos.length) return;
    var p = photos[shotIndex % photos.length];
    shotIndex++;

    var fig = document.createElement("figure");
    fig.className = "polaroid entering";

    var img = document.createElement("img");
    img.src = p.src;
    img.alt = text(p.caption || "照片");
    img.decoding = "async";

    var cap = document.createElement("figcaption");
    cap.textContent = text(p.caption || "");

    fig.appendChild(img);
    fig.appendChild(cap);

    var rot = (Math.random() * 5 - 2.5).toFixed(2) + "deg";
    stackItems.unshift({ el: fig, rot: rot });

    photoStack.appendChild(fig);
    fig.addEventListener("animationend", function () {
      fig.classList.remove("entering");
    }, { once: true });

    if (stackItems.length > 4) {
      var old = stackItems.pop();
      old.el.style.opacity = "0";
      window.setTimeout(function () { old.el.remove(); }, 600);
    }

    refreshStack();
    photoStack.classList.add("has-photos");
  }

  function takePhoto() {
    if (cooling || !camera) return;
    cooling = true;
    if (shutter) shutter.disabled = true;
    camera.classList.add("pressed");

    if (flashOverlay) {
      flashOverlay.classList.remove("go");
      void flashOverlay.offsetWidth;
      flashOverlay.classList.add("go");
    }
    playShutterSound();
    window.setTimeout(addPolaroid, 180);
    window.setTimeout(function () { camera.classList.remove("pressed"); }, 200);
    window.setTimeout(function () {
      cooling = false;
      if (shutter) shutter.disabled = false;
    }, 850);
  }

  if (shutter) shutter.addEventListener("click", takePhoto);
  if (camera) {
    camera.addEventListener("click", takePhoto);
    camera.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        takePhoto();
      }
    });
  }

  /* ---------- 密码门 ---------- */
  var gateForm = $("#gateForm");
  var birthdayInput = $("#birthdayInput");
  var gateError = $("#gateError");
  var doorScene = $("#doorScene");
  var cakeSection = $("#cake-section");
  var messageSection = $("#message-section");
  var birthday = text(cfg.birthday || "").trim();
  var validDigits = {};

  (function buildValidDigits() {
    var m = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(birthday);
    if (!m) return;
    var y = m[1];
    var mo = parseInt(m[2], 10);
    var d = parseInt(m[3], 10);
    if (!mo || !d) return;
    var mm = String(mo).padStart(2, "0");
    var dd = String(d).padStart(2, "0");
    [y + mm + dd, y + mo + d, y.slice(2) + mm + dd, y.slice(2) + mo + d, mm + dd, String(mo) + d]
      .forEach(function (v) { validDigits[v] = true; });
  })();

  function digitise(value) {
    return String(value || "").replace(/\D/g, "");
  }

  var unlocked = false;

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (gateError) gateError.textContent = "";
    if (doorScene) doorScene.classList.add("opened");
    if (gateForm) {
      var input = $("#birthdayInput");
      var button = gateForm.querySelector("button[type=submit]");
      if (input) input.disabled = true;
      if (button) button.disabled = true;
    }
    playChime();
    window.setTimeout(function () {
      if (gateForm) gateForm.classList.add("gone");
    }, 700);
    window.setTimeout(function () {
      if (!cakeSection) return;
      cakeSection.hidden = false;
      showPage(cakeSection);
    }, 1250);
  }

  if (gateForm) {
    gateForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (unlocked) return;
      var value = digitise(birthdayInput ? birthdayInput.value : "");
      if (value && validDigits[value]) {
        unlock();
        return;
      }
      if (gateError) {
        gateError.textContent = value
          ? "密码不对，再试一次。"
          : "先输入密码吧。";
      }
      gateForm.classList.remove("shake");
      void gateForm.offsetWidth;
      gateForm.classList.add("shake");
      if (birthdayInput) {
        birthdayInput.focus();
        if (birthdayInput.select) birthdayInput.select();
      }
    });
  }

  /* ---------- 蛋糕与留言 ---------- */
  var cake = $("#cake");
  var blowBtn = $("#blowBtn");
  var cakeHint = $("#cakeHint");
  var messageBox = $("#messageBox");
  var messageLines = Array.isArray(cfg.message)
    ? cfg.message
    : (cfg.message ? [cfg.message] : []);
  var blown = false;

  if (messageBox) {
    var sigEl = $(".signature", messageBox);
    var againEl = $("#againBtn", messageBox);
    messageLines.forEach(function (line, i) {
      var p = document.createElement("p");
      p.className = "msg-line";
      p.textContent = text(line);
      p.style.transitionDelay = (0.15 + i * 0.45) + "s";
      messageBox.insertBefore(p, sigEl || againEl || null);
    });
    if (sigEl) sigEl.style.transitionDelay = (0.2 + messageLines.length * 0.45) + "s";
  }

  function revealMessage() {
    if (messageBox) messageBox.classList.add("show");
  }

  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#f7ecd7", "#c96557", "#b7d6bd", "#e3c58f", "#e8b4a0", "#a8c7cf"];
    var holder = document.createElement("div");
    holder.className = "confetti";
    holder.setAttribute("aria-hidden", "true");
    var count = window.innerWidth < 480 ? 46 : 72;
    for (var i = 0; i < count; i++) {
      var piece = document.createElement("i");
      var size = 6 + Math.random() * 7;
      piece.style.left = (Math.random() * 100) + "vw";
      piece.style.width = size + "px";
      piece.style.height = (size * 1.7) + "px";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (3.4 + Math.random() * 2.6) + "s";
      piece.style.animationDelay = (Math.random() * 0.6) + "s";
      piece.style.setProperty("--drift", ((Math.random() * 2 - 1) * 140) + "px");
      piece.style.setProperty("--rot", ((Math.random() * 720) - 360) + "deg");
      holder.appendChild(piece);
    }
    document.body.appendChild(holder);
    window.setTimeout(function () { holder.remove(); }, 7200);
  }

  var HOLD_MS = 1100;
  var holding = false;
  var holdStart = 0;
  var holdFrame = 0;

  function resetHoldVisual() {
    holding = false;
    if (holdFrame) cancelAnimationFrame(holdFrame);
    holdFrame = 0;
    if (blowBtn) {
      blowBtn.classList.remove("holding");
      blowBtn.style.setProperty("--p", "0%");
    }
    if (cake) cake.classList.remove("holding");
  }

  function beginHold(e) {
    if (blown || holding || !cake) return;
    holding = true;
    holdStart = (window.performance && performance.now) ? performance.now() : Date.now();
    if (blowBtn) {
      blowBtn.classList.add("holding");
      blowBtn.style.setProperty("--p", "0%");
    }
    cake.classList.add("holding");
    if (e && e.preventDefault) e.preventDefault();
    holdFrame = requestAnimationFrame(stepHold);
  }

  function stepHold() {
    if (!holding) return;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var p = Math.min(1, (now - holdStart) / HOLD_MS);
    if (blowBtn) blowBtn.style.setProperty("--p", (p * 100).toFixed(1) + "%");
    if (p >= 1) {
      holding = false;
      holdFrame = 0;
      if (blowBtn) {
        blowBtn.classList.remove("holding");
        blowBtn.style.setProperty("--p", "100%");
      }
      if (cake) cake.classList.remove("holding");
      blowCandles();
      return;
    }
    holdFrame = requestAnimationFrame(stepHold);
  }

  function endHold() {
    if (!holding) return;
    resetHoldVisual();
  }

  function blowCandles() {
    if (blown || !cake) return;
    blown = true;
    resetHoldVisual();
    cake.classList.add("blown");
    if (blowBtn) blowBtn.hidden = true;
    if (cakeHint) cakeHint.textContent = "愿望已经系在风里了。";
    playBlowSound();
    window.setTimeout(function () {
      if (messageSection) {
        messageSection.hidden = false;
        showPage(messageSection);
      }
      window.setTimeout(function () {
        revealMessage();
        confetti();
        playFireworksSound();
      }, 260);
    }, 450);
  }

  function bindHold(el) {
    if (!el) return;
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      beginHold(e);
    });
  }

  bindHold(cake);
  bindHold(blowBtn);

  ["pointerup", "pointercancel"].forEach(function (evt) {
    window.addEventListener(evt, endHold);
  });
  window.addEventListener("blur", endHold);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) endHold();
  });

  if (cake) {
    cake.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        blowCandles();
      }
    });
    cake.addEventListener("click", function (e) {
      if (e.detail === 0) blowCandles();
    });
  }
  if (blowBtn) {
    blowBtn.addEventListener("click", function (e) {
      if (e.detail === 0) blowCandles();
    });
  }

  var againBtn = $("#againBtn");
  if (againBtn) {
    againBtn.addEventListener("click", function () {
      showPage($("#music-section"), { skipAutoBgm: true });
      startVoiceAndMusic();
    });
  }

  /* ---------- 预览模式（?preview，仅用于截图测试） ---------- */
  if (PREVIEW) {
    if (cakeSection) cakeSection.hidden = false;
    if (messageSection) messageSection.hidden = false;
    revealMessage();
    updatePager();
    addPolaroid();
    window.setTimeout(addPolaroid, 120);
    window.setTimeout(addPolaroid, 240);
  }
})();
