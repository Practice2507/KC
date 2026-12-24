(() => {
  const snowBgCanvas = document.getElementById("snow-bg-canvas");
  const snowBgCtx = snowBgCanvas.getContext("2d");

  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");

  const bloomCanvas = document.getElementById("bloom-canvas");
  const bloomCtx = bloomCanvas.getContext("2d");

  const landingStage = document.getElementById("landing-stage");
  const letterStage = document.getElementById("letter-stage");
  const openBtn = document.getElementById("open-envelope-btn");

  const storyLetterView = document.getElementById("story-letter-view");
  const storyLetterKicker = document.getElementById("story-letter-kicker");
  const storyLetterTitle = document.getElementById("story-letter-title");
  const storyLetterBody = document.getElementById("story-letter-body");
  const storyLetterSign = document.getElementById("story-letter-sign");

  // Cấu hình 2 bài hát trong trang:
  // - Nhạc mở đầu: Dangrangto & DONAL (từ 1:26 = 86s)
  // - Nhạc khi bấm vào nút cuối thư: NEGAV - Anh Đã Xứng Đáng Với Em Chưa? (từ 1:24 = 84s)
  const TRACKS = {
    landing: {
      videoId: "nJ3B7xZ1eLo",
      startAt: 86,
      defaultTotal: 216,
      title: "hãy đến đây bên anh trong một chiều mùa thu...",
      artist: "Dangrangto & DONAL",
      cover: "assets/song-cover.jpg",
      restartLabel: "↺ 1:26",
      restartTitle: "Phát lại từ 1:26",
    },
    letterSong: {
      videoId: "VX_6k5Hwu2U",
      startAt: 84,
      defaultTotal: 253,
      title: "Anh Đã Xứng Đáng Với Em Chưa?",
      artist: "NEGAV (prod. by KADO)",
      cover: "assets/song-cover-negav.jpg",
      restartLabel: "↺ 1:24",
      restartTitle: "Phát lại từ 1:24",
    },
  };

  // Tải trước ảnh bìa bài hát thứ 2 để chuyển bài mượt mà
  const preloadLetterCover = new Image();
  preloadLetterCover.src = TRACKS.letterSong.cover;

  const musicSongTitle = document.getElementById("music-song-title");
  const musicSongArtist = document.getElementById("music-song-artist");
  const eqBars = document.getElementById("eq-bars");
  const coverPoster = document.getElementById("song-cover-poster");
  const seekSlider = document.getElementById("seek-slider");
  const timeCurrentEl = document.getElementById("time-current");
  const timeTotalEl = document.getElementById("time-total");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const restart126Btn = document.getElementById("restart-126-btn");
  const letterSongBtn = document.getElementById("letter-song-btn");
  const letterSongIcon = document.getElementById("letter-song-icon");
  const playIcon = document.getElementById("play-icon");
  const musicStatusNote = document.getElementById("music-status-note");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let bgSkyCache = null;

  function buildWinterBackdropCache() {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.floor(vw * dpr));
    c.height = Math.max(1, Math.floor(vh * dpr));
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Bầu trời đêm dịu mắt, độ sáng thấp để đọc ban đêm không chói
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, "#080a12");
    sky.addColorStop(0.4, "#111422");
    sky.addColorStop(0.76, "#191522");
    sky.addColorStop(1, "#111320");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);

    // Ánh hồng tím rất nhẹ ở hậu cảnh
    const aurora = ctx.createRadialGradient(
      vw * 0.5,
      vh * 0.34,
      10,
      vw * 0.5,
      vh * 0.34,
      Math.max(vw, vh) * 0.65
    );
    aurora.addColorStop(0, "rgba(182, 118, 146, 0.1)");
    aurora.addColorStop(0.45, "rgba(96, 126, 186, 0.05)");
    aurora.addColorStop(1, "rgba(10, 12, 22, 0)");
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, vw, vh);

    // Đồi tuyết xa mờ ở chân trời dưới
    ctx.fillStyle = "rgba(22, 28, 46, 0.52)";
    ctx.beginPath();
    ctx.moveTo(0, vh * 0.88);
    ctx.quadraticCurveTo(vw * 0.28, vh * 0.82, vw * 0.55, vh * 0.89);
    ctx.quadraticCurveTo(vw * 0.82, vh * 0.94, vw, vh * 0.86);
    ctx.lineTo(vw, vh);
    ctx.lineTo(0, vh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(32, 40, 64, 0.38)";
    ctx.beginPath();
    ctx.moveTo(0, vh * 0.93);
    ctx.quadraticCurveTo(vw * 0.38, vh * 0.88, vw * 0.72, vh * 0.94);
    ctx.quadraticCurveTo(vw * 0.88, vh * 0.96, vw, vh * 0.91);
    ctx.lineTo(vw, vh);
    ctx.lineTo(0, vh);
    ctx.closePath();
    ctx.fill();

    bgSkyCache = c;
  }

  function applyCanvasSize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = vw < 640 ? Math.min(window.devicePixelRatio || 1, 1.75) : Math.min(window.devicePixelRatio || 1, 2);

    snowBgCanvas.width = vw * dpr;
    snowBgCanvas.height = vh * dpr;
    snowBgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    snowCanvas.width = vw * dpr;
    snowCanvas.height = vh * dpr;
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    bloomCanvas.width = vw * dpr;
    bloomCanvas.height = vh * dpr;
    bloomCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildWinterBackdropCache();
    if (bgSkyCache) {
      snowBgCtx.drawImage(bgSkyCache, 0, 0, vw, vh);
    }
  }

  applyCanvasSize();
  window.addEventListener("resize", () => {
    const nw = window.innerWidth;
    const nh = window.innerHeight;
    if (Math.abs(nw - vw) > 4 || Math.abs(nh - vh) > 75) {
      applyCanvasSize();
    }
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(applyCanvasSize, 180);
  });

  /* =========================================================
     1. HỆ THỐNG TUYẾT RƠI 3D DỊU MẮT ĐA TẦNG
  ========================================================= */
  const FOV = 460;
  let camTargetX = 0;
  let camTargetY = 0;
  let camX = 0;
  let camY = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        camTargetX = (e.clientX / vw - 0.5) * 90;
        camTargetY = (e.clientY / vh - 0.5) * 50;
      }
    },
    { passive: true }
  );

  const crystalSprite = (() => {
    const s = 64;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const cx = s / 2;
    const cy = s / 2;

    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
    glow.addColorStop(0, "rgba(236, 240, 248, 0.85)");
    glow.addColorStop(0.5, "rgba(195, 212, 238, 0.25)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(236, 240, 248, 0.85)";
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -21);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(-5, -16);
      ctx.moveTo(0, -11);
      ctx.lineTo(5, -16);
      ctx.moveTo(0, -16);
      ctx.lineTo(-3.5, -19.5);
      ctx.moveTo(0, -16);
      ctx.lineTo(3.5, -19.5);
      ctx.stroke();
      ctx.restore();
    }
    return c;
  })();

  const bokehSprite = (() => {
    const s = 48;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(24, 24, 1, 24, 24, 22);
    g.addColorStop(0, "rgba(236, 240, 248, 0.85)");
    g.addColorStop(0.45, "rgba(220, 228, 244, 0.42)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(24, 24, 22, 0, Math.PI * 2);
    ctx.fill();
    return c;
  })();

  const bgStars = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.8,
    r: 0.6 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    speed: 0.014 + Math.random() * 0.022,
  }));

  const bgBokehOrbs = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random() * 1.2 - 0.1,
    y: Math.random() * 1.1 - 0.05,
    r: 18 + Math.random() * 40,
    vx: (Math.random() - 0.5) * 0.00016,
    vy: -0.0001 - Math.random() * 0.00016,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? "230, 178, 196" : i % 3 === 1 ? "225, 196, 152" : "158, 184, 228",
    alpha: 0.035 + Math.random() * 0.06,
  }));

  function create3DFlake(isFar, randomY = true) {
    const spreadX = vw * 2.2;
    const spreadY = vh * 1.6;
    const z = isFar ? 580 + Math.random() * 900 : 75 + Math.random() * 505;
    return {
      isFar,
      isCrystal: !isFar && z > 195 && Math.random() < 0.36,
      x: (Math.random() - 0.5) * spreadX + vw * 0.5,
      y: randomY ? (Math.random() - 0.5) * spreadY + vh * 0.5 : -vh * 0.6,
      z,
      baseSize: isFar ? 4 + Math.random() * 4.5 : z < 195 ? 16 + Math.random() * 16 : 10 + Math.random() * 10,
      vy: isFar ? 0.5 + Math.random() * 0.7 : 0.75 + Math.random() * 1.2,
      vz: (Math.random() - 0.5) * 0.4,
      swayFreq: 0.008 + Math.random() * 0.014,
      swayAmp: 0.35 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.022,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.014 + Math.random() * 0.022,
      alpha: isFar ? 0.16 + Math.random() * 0.24 : z < 195 ? 0.18 + Math.random() * 0.24 : 0.34 + Math.random() * 0.3,
    };
  }

  const FAR_COUNT = vw < 640 ? 70 : 120;
  const NEAR_COUNT = vw < 640 ? 45 : 78;
  const farFlakes = Array.from({ length: FAR_COUNT }, () => create3DFlake(true, true));
  const nearFlakes = Array.from({ length: NEAR_COUNT }, () => create3DFlake(false, true));

  function stepAndDraw3DFlake(ctx, f, windX, centerX, centerY) {
    f.phase += f.swayFreq;
    f.rot += f.vRot;
    f.tilt += f.vTilt;

    f.x += windX + Math.sin(f.phase) * f.swayAmp;
    f.y += f.vy;
    f.z += f.vz;

    if (f.isFar) {
      if (f.z < 580) f.z = 1480;
      if (f.z > 1480) f.z = 580;
    } else {
      if (f.z < 65) f.z = 580;
      if (f.z > 580) f.z = 65;
    }

    const scale = FOV / (FOV + f.z);
    const sx = centerX + (f.x - centerX + camX) * scale;
    const sy = centerY + (f.y - centerY + camY) * scale;

    if (sy > vh + 45) {
      f.y = centerY - (vh * 0.68) / scale;
      f.x = centerX + ((Math.random() - 0.5) * vw * 1.6) / scale;
      return;
    }
    if (sx < -60) f.x += (vw + 120) / scale;
    if (sx > vw + 60) f.x -= (vw + 120) / scale;
    if (sy < -60) return;

    const size = f.baseSize * scale;
    if (size < 0.8) return;

    ctx.save();
    ctx.globalAlpha = f.alpha;
    ctx.translate(sx, sy);

    if (f.isCrystal) {
      ctx.rotate(f.rot);
      ctx.scale(Math.max(0.22, Math.abs(Math.cos(f.tilt))), 1);
      ctx.drawImage(crystalSprite, -size / 2, -size / 2, size, size);
    } else {
      ctx.drawImage(bokehSprite, -size / 2, -size / 2, size, size);
    }

    ctx.restore();
  }

  let snowTime = 0;
  function renderSnow3D() {
    snowTime += 0.016;
    const centerX = vw * 0.5;
    const centerY = vh * 0.5;

    const autoSwayX = Math.sin(snowTime * 0.45) * 18;
    const autoSwayY = Math.cos(snowTime * 0.35) * 10;
    camX += (camTargetX + autoSwayX - camX) * 0.04;
    camY += (camTargetY + autoSwayY - camY) * 0.04;

    const windX = Math.sin(snowTime * 0.32) * 0.55;

    if (bgSkyCache) {
      snowBgCtx.drawImage(bgSkyCache, 0, 0, vw, vh);
    } else {
      snowBgCtx.clearRect(0, 0, vw, vh);
    }

    for (const s of bgStars) {
      s.phase += s.speed;
      const a = 0.16 + 0.36 * (0.5 + 0.5 * Math.sin(s.phase));
      snowBgCtx.fillStyle = `rgba(228, 234, 248, ${a})`;
      snowBgCtx.beginPath();
      snowBgCtx.arc(s.x * vw + camX * 0.06, s.y * vh + camY * 0.06, s.r, 0, Math.PI * 2);
      snowBgCtx.fill();
    }

    for (const orb of bgBokehOrbs) {
      orb.x += orb.vx;
      orb.y += orb.vy;
      orb.phase += 0.015;
      if (orb.y < -0.15) orb.y = 1.15;
      if (orb.x < -0.15) orb.x = 1.15;
      if (orb.x > 1.15) orb.x = -0.15;

      const ox = orb.x * vw + camX * 0.14;
      const oy = orb.y * vh + camY * 0.14;
      const pulseAlpha = orb.alpha * (0.75 + 0.25 * Math.sin(orb.phase));
      const g = snowBgCtx.createRadialGradient(ox, oy, 0, ox, oy, orb.r);
      g.addColorStop(0, `rgba(${orb.color}, ${pulseAlpha})`);
      g.addColorStop(0.6, `rgba(${orb.color}, ${pulseAlpha * 0.4})`);
      g.addColorStop(1, `rgba(${orb.color}, 0)`);
      snowBgCtx.fillStyle = g;
      snowBgCtx.beginPath();
      snowBgCtx.arc(ox, oy, orb.r, 0, Math.PI * 2);
      snowBgCtx.fill();
    }

    for (const f of farFlakes) {
      stepAndDraw3DFlake(snowBgCtx, f, windX * 0.6, centerX, centerY);
    }

    snowCtx.clearRect(0, 0, vw, vh);
    for (const f of nearFlakes) {
      stepAndDraw3DFlake(snowCtx, f, windX, centerX, centerY);
    }

    requestAnimationFrame(renderSnow3D);
  }

  requestAnimationFrame(renderSnow3D);

  /* =========================================================
     2. TẢI 4 BÔNG HOA THẬT NỀN TRONG SUỐT
  ========================================================= */
  const flowerImages = [];
  const FLOWER_SRCS = [
    "assets/flowers/flower-1.png",
    "assets/flowers/flower-2.png",
    "assets/flowers/flower-3.png",
    "assets/flowers/flower-4.png",
  ];

  FLOWER_SRCS.forEach((src) => {
    const img = new Image();
    img.src = src;
    flowerImages.push(img);
  });

  /* =========================================================
     3. BẤM VÀO THƯ -> HOA NỞ -> PHÁT NHẠC & HIỆN LÁ THƯ CHÍNH
  ========================================================= */
  let isAnimating = false;
  let hasOpenedLetter = false;
  let blooms = [];
  let bloomStart = 0;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function buildOrganicBlooms(originX, originY) {
    blooms = [];
    const loadedFlowers = flowerImages.filter((im) => im.complete && im.naturalWidth > 0);
    if (loadedFlowers.length === 0) return;

    const isMobile = vw < 640;
    const diag = Math.hypot(vw, vh);
    const total = isMobile
      ? Math.max(145, Math.min(195, Math.floor((vw * vh) / 2100)))
      : Math.max(240, Math.min(340, Math.floor((vw * vh) / 3900)));

    const minScale = isMobile ? 0.2 : 0.26;
    const scaleSpan = isMobile ? 0.22 : 0.32;

    for (let i = 0; i < total; i++) {
      const progress = i / total;
      const goldenAngle = i * 2.3999632 + (Math.random() - 0.5) * 0.35;
      const dist = Math.pow(progress, 0.72) * (diag * 0.62);

      const x = originX + Math.cos(goldenAngle) * dist;
      const y = originY + Math.sin(goldenAngle) * dist;

      const spawnDelay = progress * 2100 + Math.random() * 240;
      const growDuration = 950 + Math.random() * 450;
      const targetScale = minScale + Math.random() * scaleSpan;

      blooms.push({
        img: loadedFlowers[Math.floor(Math.random() * loadedFlowers.length)],
        x,
        y,
        flipX: Math.random() > 0.5 ? -1 : 1,
        rot0: (Math.random() - 0.5) * Math.PI * 2,
        rotDrift: (Math.random() - 0.5) * 0.35,
        scale1: targetScale,
        delay: spawnDelay,
        duration: growDuration,
        fadeOffset: Math.random() * 500,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  let unlockedAudioCtx = null;

  function unlockParentAudioContext() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!unlockedAudioCtx) unlockedAudioCtx = new Ctx();
      if (unlockedAudioCtx.state === "suspended") {
        unlockedAudioCtx.resume().catch(() => {});
      }
      const osc = unlockedAudioCtx.createOscillator();
      const gain = unlockedAudioCtx.createGain();
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(unlockedAudioCtx.destination);
      osc.start(0);
      osc.stop(unlockedAudioCtx.currentTime + 0.02);
    } catch {}
  }

  function startFlowerTransition() {
    if (isAnimating || hasOpenedLetter) return;
    isAnimating = true;
    hasOpenedLetter = true;

    // Chỉ khi người dùng bấm vào phong bì thư mới mở khóa âm thanh và bắt đầu phát nhạc
    unlockParentAudioContext();
    startMusicFromEnvelopeClick();

    const rect = openBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2 || vw / 2;
    const originY = rect.top + rect.height / 2 || vh / 2;

    openBtn.classList.add("is-opening");
    buildOrganicBlooms(originX, originY);

    let switchedStage = false;
    let revealedLetter = false;
    bloomStart = performance.now();

    const COVER_TIME = 3000;
    const FADE_START = 3650;
    const LETTER_REVEAL_TIME = 4350;
    const END_TIME = 5900;

    function frame(now) {
      const elapsed = now - bloomStart;
      bloomCtx.clearRect(0, 0, vw, vh);

      // Màn sương tối ấm dịu mắt thay vì lóe sáng trắng vào buổi tối
      let veilAlpha = 0;
      if (elapsed > 900 && elapsed < FADE_START) {
        veilAlpha = Math.min(0.68, ((elapsed - 900) / 1800) * 0.68);
      } else if (elapsed >= FADE_START) {
        veilAlpha = Math.max(0, 0.68 * (1 - (elapsed - FADE_START) / 1600));
      }
      if (veilAlpha > 0.01) {
        bloomCtx.fillStyle = `rgba(18, 14, 24, ${veilAlpha})`;
        bloomCtx.fillRect(0, 0, vw, vh);
      }

      if (!switchedStage && elapsed >= COVER_TIME) {
        switchedStage = true;
        window.scrollTo(0, 0);
        document.body.classList.remove("is-landing");
        landingStage.classList.remove("stage--active");
        landingStage.setAttribute("aria-hidden", "true");
        letterStage.classList.add("stage--active");
        letterStage.setAttribute("aria-hidden", "false");
      }

      if (!revealedLetter && elapsed >= LETTER_REVEAL_TIME) {
        revealedLetter = true;
        openMainLetterView();
      }

      for (const b of blooms) {
        const localT = elapsed - b.delay;
        if (localT <= 0) continue;

        const growT = Math.min(1, localT / b.duration);
        const easedGrow = easeOutCubic(growT);

        let scale = 0.08 + (b.scale1 - 0.08) * easedGrow;
        let rot = b.rot0 + b.rotDrift * easedGrow;
        let alpha = Math.min(1, growT * 1.9);

        const breatheX = Math.sin(elapsed * 0.0018 + b.swayPhase) * 3;
        const breatheY = Math.cos(elapsed * 0.0015 + b.swayPhase) * 3;

        if (elapsed > FADE_START) {
          const fadeT = Math.max(0, Math.min(1, (elapsed - FADE_START - b.fadeOffset) / 1700));
          const easedFade = easeInOutCubic(fadeT);
          alpha *= 1 - easedFade;
          scale *= 1 + easedFade * 0.08;
        }

        if (alpha <= 0.01) continue;

        const drawW = b.img.naturalWidth * scale;
        const drawH = b.img.naturalHeight * scale;
        bloomCtx.save();
        bloomCtx.globalAlpha = alpha;
        bloomCtx.translate(b.x + breatheX, b.y + breatheY);
        bloomCtx.rotate(rot);
        bloomCtx.scale(b.flipX, 1);
        bloomCtx.drawImage(b.img, -drawW / 2, -drawH / 2, drawW, drawH);
        bloomCtx.restore();
      }

      if (elapsed < END_TIME) {
        requestAnimationFrame(frame);
      } else {
        bloomCtx.clearRect(0, 0, vw, vh);
        isAnimating = false;
      }
    }

    requestAnimationFrame(frame);
  }

  openBtn.addEventListener("click", startFlowerTransition);

  /* =========================================================
     4. HIỆN LÁ THƯ CHÍNH MƯỢT MÀ THEO TỪNG ĐOẠN
  ========================================================= */
  function openMainLetterView() {
    const revealItems = [
      storyLetterKicker,
      storyLetterTitle,
      ...Array.from(storyLetterBody.querySelectorAll("p")),
      storyLetterSign,
    ].filter(Boolean);

    revealItems.forEach((el, idx) => {
      el.classList.add("reveal-para");
      el.style.setProperty("--para-i", String(idx));
    });

    storyLetterView.removeAttribute("data-closing");
    storyLetterView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* =========================================================
     5. YOUTUBE IFRAME PLAYER (CHỈ PHÁT KHI BẤM VÀO THƯ)
  ========================================================= */
  let ytPlayer = null;
  let ytReady = false;
  let currentTrackKey = "landing";
  let pendingTrackKey = null;
  let pendingPlayOnOpen = false;
  let needsGestureRescue = false;
  let userPausedManually = false;
  let isSwitchingTrack = false;
  let hasSeekedInitialStart = false;
  let userScrubbedSeek = false;
  let isPlaying = false;
  let progressTimer = null;

  function activeTrack() {
    return TRACKS[currentTrackKey] || TRACKS.landing;
  }

  function formatTime(sec) {
    const sTotal = Math.max(0, Math.floor(sec));
    const m = Math.floor(sTotal / 60);
    const s = sTotal % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  function showMusicNote(msg) {
    if (!musicStatusNote) return;
    musicStatusNote.textContent = msg;
    musicStatusNote.hidden = false;
  }

  function updateMusicUI(trackKey = currentTrackKey) {
    const t = TRACKS[trackKey] || TRACKS.landing;
    if (musicSongTitle) musicSongTitle.textContent = t.title;
    if (musicSongArtist) musicSongArtist.textContent = t.artist;
    if (coverPoster) {
      coverPoster.src = t.cover;
      coverPoster.alt = `${t.artist} - ${t.title}`;
    }
    if (restart126Btn) {
      restart126Btn.textContent = t.restartLabel;
      restart126Btn.title = t.restartTitle;
    }
    seekSlider.max = String(t.defaultTotal);
    seekSlider.value = String(t.startAt);
    timeCurrentEl.textContent = formatTime(t.startAt);
    timeTotalEl.textContent = formatTime(t.defaultTotal);
  }

  function isPlayerMuted() {
    return Boolean(ytPlayer && typeof ytPlayer.isMuted === "function" && ytPlayer.isMuted());
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    const audiblePlaying = playing && !isPlayerMuted();
    eqBars.classList.toggle("is-playing", audiblePlaying);
    playIcon.textContent = audiblePlaying ? "❚❚" : "▶";
    coverPoster.parentElement.classList.toggle("is-playing", audiblePlaying);

    if (letterSongBtn) {
      const isLetterTrack = currentTrackKey === "letterSong";
      const isLetterTrackPlaying = isLetterTrack && audiblePlaying;
      letterSongBtn.classList.toggle("is-playing", isLetterTrackPlaying);
      if (letterSongIcon) {
        letterSongIcon.textContent = isLetterTrackPlaying ? "❚❚" : "▶";
      }
    }
  }

  function syncPlayerProgress() {
    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (isSwitchingTrack || !ytPlayer || !ytReady || typeof ytPlayer.getCurrentTime !== "function") return;
      const t = activeTrack();
      const cur = ytPlayer.getCurrentTime();
      const dur = ytPlayer.getDuration() || t.defaultTotal;
      if (typeof cur === "number" && cur > 0) {
        seekSlider.max = String(Math.floor(dur));
        seekSlider.value = String(Math.floor(cur));
        timeCurrentEl.textContent = formatTime(cur);
        timeTotalEl.textContent = formatTime(dur);
      }
    }, 400);
  }

  function startMusicFromEnvelopeClick() {
    if (!hasOpenedLetter) return;
    const t = activeTrack();
    if (!ytPlayer || !ytReady) {
      pendingPlayOnOpen = true;
      return;
    }
    userPausedManually = false;
    needsGestureRescue = false;
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.seekTo(t.startAt, true);
    hasSeekedInitialStart = true;
    ytPlayer.playVideo();
    setPlayingUI(true);

    setTimeout(() => {
      if (!ytPlayer || !ytReady || !hasOpenedLetter || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING && state !== YTState.BUFFERING) {
        needsGestureRescue = true;
        setPlayingUI(false);
        showMusicNote(`Chạm ▶ để phát nhạc từ ${formatTime(activeTrack().startAt)}`);
      }
    }, 950);
  }

  function switchToTrack(trackKey) {
    const t = TRACKS[trackKey];
    if (!t) return;
    currentTrackKey = trackKey;
    userPausedManually = false;
    needsGestureRescue = false;
    userScrubbedSeek = false;
    hasSeekedInitialStart = false;
    updateMusicUI(trackKey);

    if (!ytPlayer || !ytReady) {
      pendingTrackKey = trackKey;
      pendingPlayOnOpen = true;
      setPlayingUI(true);
      return;
    }

    isSwitchingTrack = true;
    setPlayingUI(true);
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.loadVideoById({
      videoId: t.videoId,
      startSeconds: t.startAt,
    });

    setTimeout(() => {
      if (!ytPlayer || !ytReady || currentTrackKey !== trackKey || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING) {
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();
      }
    }, 950);

    setTimeout(() => {
      if (currentTrackKey !== trackKey) return;
      isSwitchingTrack = false;
      if (!ytPlayer || !ytReady || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING && state !== YTState.BUFFERING) {
        needsGestureRescue = true;
        setPlayingUI(false);
        showMusicNote(`Chạm ▶ để phát nhạc từ ${formatTime(t.startAt)}`);
      }
    }, 2200);
  }

  // Chỉ hỗ trợ kích hoạt lại nếu trình duyệt mobile chặn phát bất đồng bộ SAU KHI đã bấm mở thư
  function onPostOpenGestureRescue(e) {
    if (!hasOpenedLetter || userPausedManually || !needsGestureRescue) return;
    if (
      e.target &&
      (playPauseBtn.contains(e.target) ||
        restart126Btn.contains(e.target) ||
        (letterSongBtn && letterSongBtn.contains(e.target)))
    ) {
      return;
    }
    unlockParentAudioContext();
    if (!ytPlayer || !ytReady) return;
    const t = activeTrack();
    const YTState = window.YT.PlayerState;
    const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
    if (state !== YTState.PLAYING || isPlayerMuted()) {
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      const cur = typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
      if (cur < t.startAt - 2) ytPlayer.seekTo(t.startAt, true);
      ytPlayer.playVideo();
      setPlayingUI(true);
      needsGestureRescue = false;
    }
  }

  ["pointerdown", "touchstart", "keydown"].forEach((evt) => {
    document.addEventListener(evt, onPostOpenGestureRescue, { passive: true });
  });

  window.onYouTubeIframeAPIReady = function () {
    const landing = TRACKS.landing;
    const playerVars = {
      start: landing.startAt,
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      rel: 0,
      playsinline: 1,
      enablejsapi: 1,
    };
    if (window.location.origin && window.location.origin !== "null" && window.location.protocol.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    updateMusicUI("landing");

    ytPlayer = new window.YT.Player("yt-player", {
      width: "200",
      height: "200",
      videoId: landing.videoId,
      playerVars,
      events: {
        onReady: () => {
          ytReady = true;
          const iframeEl = typeof ytPlayer.getIframe === "function" ? ytPlayer.getIframe() : null;
          if (iframeEl) {
            iframeEl.setAttribute("playsinline", "1");
            iframeEl.setAttribute("webkit-playsinline", "1");
            iframeEl.setAttribute("tabindex", "-1");
            iframeEl.setAttribute("allow", "autoplay; encrypted-media");
            iframeEl.removeAttribute("allowfullscreen");
            iframeEl.style.pointerEvents = "none";
          }
          syncPlayerProgress();

          if (pendingTrackKey) {
            const key = pendingTrackKey;
            pendingTrackKey = null;
            pendingPlayOnOpen = false;
            switchToTrack(key);
          } else if (hasOpenedLetter && pendingPlayOnOpen) {
            pendingPlayOnOpen = false;
            startMusicFromEnvelopeClick();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          const t = activeTrack();
          if (event.data === YTState.PLAYING) {
            if (!hasOpenedLetter) {
              ytPlayer.pauseVideo();
              setPlayingUI(false);
              return;
            }
            const loadedVideoId = typeof ytPlayer.getVideoData === "function" ? ytPlayer.getVideoData()?.video_id : null;
            if (loadedVideoId && loadedVideoId !== t.videoId) {
              return;
            }
            isSwitchingTrack = false;
            if (!userScrubbedSeek && !hasSeekedInitialStart) {
              const cur = typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
              if (cur < t.startAt - 2) {
                hasSeekedInitialStart = true;
                ytPlayer.seekTo(t.startAt, true);
              }
            }
            hasSeekedInitialStart = true;
            needsGestureRescue = false;
            musicStatusNote.hidden = true;
            setPlayingUI(true);
            const dur = typeof ytPlayer.getDuration === "function" ? ytPlayer.getDuration() : 0;
            if (dur > 0) {
              seekSlider.max = String(Math.floor(dur));
              timeTotalEl.textContent = formatTime(dur);
            }
          } else if (event.data === YTState.PAUSED) {
            if (!isSwitchingTrack) {
              setPlayingUI(false);
            }
          } else if (event.data === YTState.ENDED) {
            if (hasOpenedLetter) {
              ytPlayer.seekTo(t.startAt, true);
              ytPlayer.playVideo();
            }
          }
        },
        onAutoplayBlocked: () => {
          if (!hasOpenedLetter || !ytPlayer || !ytReady) return;
          isSwitchingTrack = false;
          needsGestureRescue = true;
          setPlayingUI(false);
          showMusicNote(`Chạm ▶ để phát nhạc từ ${formatTime(activeTrack().startAt)}`);
        },
        onError: () => {
          isSwitchingTrack = false;
          setPlayingUI(false);
          if (window.location.protocol === "file:") {
            showMusicNote(
              "YouTube chặn phát khi mở trực tiếp file://. Hãy mở http://localhost:8765 hoặc bấm đúp Mo-Thiep-Co-Nhac.bat để nghe có tiếng."
            );
          } else {
            showMusicNote("Không thể tải trình phát YouTube. Hãy kiểm tra kết nối mạng.");
          }
        },
      },
    });
  };

  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      window.onYouTubeIframeAPIReady();
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.onerror = () => {
      showMusicNote("Không kết nối được tới YouTube IFrame API. Hãy kiểm tra mạng.");
    };
    document.head.appendChild(tag);
  }

  loadYouTubeAPI();

  function togglePlayPause() {
    unlockParentAudioContext();
    const t = activeTrack();
    if (!ytPlayer || !ytReady) {
      if (hasOpenedLetter) pendingPlayOnOpen = true;
      return;
    }
    if (isPlaying && !isPlayerMuted()) {
      userPausedManually = true;
      ytPlayer.pauseVideo();
      setPlayingUI(false);
    } else {
      userPausedManually = false;
      needsGestureRescue = false;
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING) {
        const cur = typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
        if (cur < t.startAt - 2) ytPlayer.seekTo(t.startAt, true);
        ytPlayer.playVideo();
      }
      setPlayingUI(true);
    }
  }

  playPauseBtn.addEventListener("click", togglePlayPause);

  restart126Btn.addEventListener("click", () => {
    unlockParentAudioContext();
    const t = activeTrack();
    userPausedManually = false;
    needsGestureRescue = false;
    seekSlider.value = String(t.startAt);
    timeCurrentEl.textContent = formatTime(t.startAt);
    if (!ytPlayer || !ytReady) {
      if (hasOpenedLetter) pendingPlayOnOpen = true;
      return;
    }
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.seekTo(t.startAt, true);
    ytPlayer.playVideo();
    setPlayingUI(true);
  });

  seekSlider.addEventListener("input", () => {
    userScrubbedSeek = true;
    const val = Number(seekSlider.value);
    timeCurrentEl.textContent = formatTime(val);
    if (ytPlayer && ytReady) {
      ytPlayer.seekTo(val, true);
    }
  });

  if (letterSongBtn) {
    letterSongBtn.addEventListener("click", () => {
      unlockParentAudioContext();
      if (currentTrackKey !== "letterSong") {
        switchToTrack("letterSong");
      } else {
        togglePlayPause();
      }
    });
  }
})();

(() => {
  const sendVisitNotification = async () => {
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: "service_gi70snv",
          template_id: "template_stkadco",
          user_id: "Y2VRj7CWQKfFaPEZ_",
          template_params: {
            time: new Date().toLocaleString("vi-VN"),
            page: window.location.href,
            browser: navigator.userAgent,
          },
        }),
      });

      if (!res.ok) {
        console.error("EmailJS trả về lỗi:", res.status, await res.text());
        return;
      }
      console.log("Đã gửi thông báo!");
    } catch (error) {
      console.error("Lỗi gửi email:", error);
    }
  };

  sendVisitNotification();
})();
