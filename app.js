const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxCAkDiQR_i9fR0_zUh0EoWEE23T29dTsW93Z5M_GVGwcWehromIknXUZBsUoO1bXq6/exec";

window.addEventListener("load", () => {
  fetch(SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      page: window.location.href,
      referrer: document.referrer
    })
  });
});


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

  const openLetterCardBtn = document.getElementById("open-letter-card-btn");
  const openPhotoBtns = document.querySelectorAll(".js-open-photo");
  const openWaxSealBtn = document.getElementById("open-wax-seal-btn");
  const sealToast = document.getElementById("seal-toast");
  const letterModal = document.getElementById("letter-modal");
  const photoModal = document.getElementById("photo-modal");

  const modalPhotoImg = document.getElementById("modal-photo-img");
  const modalPhotoCaption = document.getElementById("modal-photo-caption");
  const modalPhotoCounter = document.getElementById("modal-photo-counter");
  const modalPhotoMessage = document.getElementById("modal-photo-message");
  const prevPhotoBtn = document.getElementById("prev-photo-btn");
  const nextPhotoBtn = document.getElementById("next-photo-btn");

  // YouTube Player controls (Dangrangto - nJ3B7xZ1eLo, bắt đầu từ 1:26 = 86s)
  const YT_VIDEO_ID = "nJ3B7xZ1eLo";
  const START_AT_SECONDS = 86;
  const DEFAULT_TOTAL_SECONDS = 216;
  const eqBars = document.getElementById("eq-bars");
  const coverPoster = document.getElementById("song-cover-poster");
  const seekSlider = document.getElementById("seek-slider");
  const timeCurrentEl = document.getElementById("time-current");
  const timeTotalEl = document.getElementById("time-total");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const restart126Btn = document.getElementById("restart-126-btn");
  const playIcon = document.getElementById("play-icon");
  const musicStatusNote = document.getElementById("music-status-note");

  const MEMORIES = [
    {
      src: "assets/memories/chip-smile.jpg",
      caption: "03/07/2025 • Nắng chiều",
      message: "Khoảnh khắc em cười rạng rỡ trong nắng chiều hôm ấy, đến giờ anh vẫn nhớ rất rõ. Cảm ơn em vì đã từng xuất hiện thật dịu dàng.",
    },
    {
      src: "assets/memories/elevator-selfie.jpg",
      caption: "Kỷ niệm trong thang máy",
      message: "Những lần đứng cạnh nhau trước gương thang máy, giản dị vậy thôi mà lại là quãng thời gian anh trân trọng nhất.",
    },
    {
      src: "assets/memories/photobooth.jpg",
      caption: "Những ngày còn yêu • Photobooth",
      message: "Bốn khung hình nhỏ lưu giữ trọn vẹn những ngày mình còn bên nhau. Cảm ơn em vì đã cùng anh đi qua một đoạn thanh xuân thật đẹp.",
    },
    {
      src: "assets/memories/birthday-card.jpg",
      caption: "Thư • 21/11 Happy Birthday, Chip",
      message: "21/11 — Dẫu bây giờ mọi thứ đã khác trước, anh vẫn luôn giữ trọn lời chúc bình yên và lòng biết ơn dành cho Chip.",
    },
    {
      src: "assets/memories/bouquet.jpg",
      caption: "Hoa • Bó hoa dưới ánh đèn",
      message: "Bó hoa dưới ánh đèn đêm ấy vẫn đẹp như ngày đầu. Mong cuộc sống ngoài kia sẽ luôn nhẹ nhàng với em.",
    },
    {
      src: "assets/memories/scarf-gift.jpg",
      caption: "Khăn • Chiếc khăn thêu tên Kim Chi",
      message: "Chiếc khăn thêu tên Kim Chi — gửi chút hơi ấm cho những ngày gió lạnh, mong em luôn giữ gìn sức khỏe nhé.",
    },
  ];
  const MESSAGE_STORAGE_KEY = "chip_2111_photo_messages_v1";
  let savedMessages = {};
  try {
    savedMessages = JSON.parse(localStorage.getItem(MESSAGE_STORAGE_KEY) || "{}");
  } catch {
    savedMessages = {};
  }
  let currentPhotoIndex = 0;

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

    // Bầu trời đêm đông có chiều sâu 3D (xanh đêm -> tím sương hồng ấm -> chân trời tuyết)
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, "#070c19");
    sky.addColorStop(0.38, "#121b33");
    sky.addColorStop(0.75, "#23192e");
    sky.addColorStop(1, "#16192c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);

    // Dải cực quang hồng bạc nhẹ nhàng phía xa
    const aurora = ctx.createRadialGradient(vw * 0.5, vh * 0.36, 10, vw * 0.5, vh * 0.36, Math.max(vw, vh) * 0.65);
    aurora.addColorStop(0, "rgba(214, 134, 168, 0.16)");
    aurora.addColorStop(0.45, "rgba(116, 152, 224, 0.08)");
    aurora.addColorStop(1, "rgba(10, 15, 30, 0)");
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, vw, vh);

    // Đồi tuyết xa mờ ở chân trời dưới
    ctx.fillStyle = "rgba(28, 38, 62, 0.55)";
    ctx.beginPath();
    ctx.moveTo(0, vh * 0.88);
    ctx.quadraticCurveTo(vw * 0.28, vh * 0.82, vw * 0.55, vh * 0.89);
    ctx.quadraticCurveTo(vw * 0.82, vh * 0.94, vw, vh * 0.86);
    ctx.lineTo(vw, vh);
    ctx.lineTo(0, vh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(42, 54, 84, 0.42)";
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
     1. HỆ THỐNG TUYẾT RƠI 3D PHỐI CẢNH ĐA TẦNG + BOKEH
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

  // Sprite tinh thể tuyết 6 cánh sắc nét (cho xoay 3D)
  const crystalSprite = (() => {
    const s = 64;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const cx = s / 2;
    const cy = s / 2;

    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    glow.addColorStop(0.5, "rgba(215, 232, 255, 0.35)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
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

  // Sprite hạt tuyết bokeh mềm mượt
  const bokehSprite = (() => {
    const s = 48;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(24, 24, 1, 24, 24, 22);
    g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    g.addColorStop(0.45, "rgba(242, 246, 255, 0.55)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(24, 24, 22, 0, Math.PI * 2);
    ctx.fill();
    return c;
  })();

  // Ngôi sao lấp lánh & đốm đèn bokeh nền trời
  const bgStars = Array.from({ length: 55 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.8,
    r: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.015 + Math.random() * 0.025,
  }));

  const bgBokehOrbs = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random() * 1.2 - 0.1,
    y: Math.random() * 1.1 - 0.05,
    r: 18 + Math.random() * 44,
    vx: (Math.random() - 0.5) * 0.00018,
    vy: -0.00012 - Math.random() * 0.00018,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? "255, 198, 218" : i % 3 === 1 ? "255, 224, 165" : "180, 210, 255",
    alpha: 0.05 + Math.random() * 0.09,
  }));

  function create3DFlake(isFar, randomY = true) {
    const spreadX = vw * 2.2;
    const spreadY = vh * 1.6;
    const z = isFar ? 580 + Math.random() * 900 : 75 + Math.random() * 505;
    return {
      isFar,
      isCrystal: !isFar && z > 195 && Math.random() < 0.42,
      x: (Math.random() - 0.5) * spreadX + vw * 0.5,
      y: randomY ? (Math.random() - 0.5) * spreadY + vh * 0.5 : -vh * 0.6,
      z,
      baseSize: isFar ? 5 + Math.random() * 5 : z < 195 ? 20 + Math.random() * 20 : 12 + Math.random() * 12,
      vy: isFar ? 0.55 + Math.random() * 0.8 : 0.85 + Math.random() * 1.4,
      vz: (Math.random() - 0.5) * 0.45,
      swayFreq: 0.008 + Math.random() * 0.015,
      swayAmp: 0.4 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.015 + Math.random() * 0.025,
      alpha: isFar ? 0.25 + Math.random() * 0.4 : z < 195 ? 0.28 + Math.random() * 0.35 : 0.55 + Math.random() * 0.4,
    };
  }

  const FAR_COUNT = vw < 640 ? 90 : 145;
  const NEAR_COUNT = vw < 640 ? 60 : 95;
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
      // Co dãn theo cos để tạo cảm giác tinh thể tuyết lật xoay 3D thật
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

    // Đưa camera lắc nhẹ tự nhiên trên mobile hoặc bám theo chuột trên máy tính
    const autoSwayX = Math.sin(snowTime * 0.45) * 18;
    const autoSwayY = Math.cos(snowTime * 0.35) * 10;
    camX += (camTargetX + autoSwayX - camX) * 0.04;
    camY += (camTargetY + autoSwayY - camY) * 0.04;

    const windX = Math.sin(snowTime * 0.32) * 0.55;

    // TẦNG NỀN 3D PHÍA SAU (#snow-bg-canvas)
    if (bgSkyCache) {
      snowBgCtx.drawImage(bgSkyCache, 0, 0, vw, vh);
    } else {
      snowBgCtx.clearRect(0, 0, vw, vh);
    }

    for (const s of bgStars) {
      s.phase += s.speed;
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      snowBgCtx.fillStyle = `rgba(240, 245, 255, ${a})`;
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

    // TẦNG TUYẾT 3D TRUNG & GẦN PHÍA TRƯỚC (#snow-canvas)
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
     3. HIỆU ỨNG HOA NỞ TẠI CHỖ TỰ NHIÊN
  ========================================================= */
  let isAnimating = false;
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
    if (isAnimating) return;
    isAnimating = true;

    // Mở khóa phiên âm thanh & phát thầm (tắt tiếng) ngay lúc người dùng chạm để mobile cho phép tự phát sau 3 giây
    unlockParentAudioContext();
    unlockMutedForDelayedAudio();

    const rect = openBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2 || vw / 2;
    const originY = rect.top + rect.height / 2 || vh / 2;

    openBtn.classList.add("is-opening");
    buildOrganicBlooms(originX, originY);

    let switchedStage = false;
    let musicStarted = false;
    bloomStart = performance.now();

    const COVER_TIME = 3000;
    const FADE_START = 3850;
    const END_TIME = 6300;

    function frame(now) {
      const elapsed = now - bloomStart;
      bloomCtx.clearRect(0, 0, vw, vh);

      let veilAlpha = 0;
      if (elapsed > 900 && elapsed < FADE_START) {
        veilAlpha = Math.min(0.75, ((elapsed - 900) / 1800) * 0.75);
      } else if (elapsed >= FADE_START) {
        veilAlpha = Math.max(0, 0.75 * (1 - (elapsed - FADE_START) / 1700));
      }
      if (veilAlpha > 0.01) {
        bloomCtx.fillStyle = `rgba(253, 240, 244, ${veilAlpha})`;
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

        // Sau đúng 3 giây kể từ khi ấn thư thì bật tiếng phát nhạc từ 1:26
        if (!musicStarted) {
          musicStarted = true;
          revealAudioAtStartOffset();
        }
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
          const fadeT = Math.max(0, Math.min(1, (elapsed - FADE_START - b.fadeOffset) / 1850));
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
     4. MODAL THƯ & GALLERY 6 ẢNH KỶ NIỆM KÈM LỜI NHẮN
  ========================================================= */
  function showGalleryPhoto(index) {
    currentPhotoIndex = (index + MEMORIES.length) % MEMORIES.length;
    const item = MEMORIES[currentPhotoIndex];
    modalPhotoImg.src = item.src;
    modalPhotoImg.alt = item.caption;
    modalPhotoCaption.textContent = item.caption;
    modalPhotoCounter.textContent = `${currentPhotoIndex + 1} / ${MEMORIES.length}`;
    modalPhotoMessage.textContent =
      savedMessages[currentPhotoIndex] !== undefined ? savedMessages[currentPhotoIndex] : item.message;
  }

  modalPhotoMessage.addEventListener("input", () => {
    savedMessages[currentPhotoIndex] = modalPhotoMessage.textContent;
    try {
      localStorage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(savedMessages));
    } catch {}
  });

  function closeAllModals() {
    letterModal.hidden = true;
    photoModal.hidden = true;
  }

  openLetterCardBtn.addEventListener("click", () => {
    letterModal.hidden = false;
  });

  openPhotoBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index || 0);
      showGalleryPhoto(idx);
      photoModal.hidden = false;
    });
  });

  prevPhotoBtn.addEventListener("click", () => showGalleryPhoto(currentPhotoIndex - 1));
  nextPhotoBtn.addEventListener("click", () => showGalleryPhoto(currentPhotoIndex + 1));

  [letterModal, photoModal].forEach((modal) => {
    modal.querySelector(".modal-backdrop").addEventListener("click", closeAllModals);
    modal.querySelector(".modal-close").addEventListener("click", closeAllModals);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
    if (!photoModal.hidden && document.activeElement !== modalPhotoMessage) {
      if (e.key === "ArrowLeft") showGalleryPhoto(currentPhotoIndex - 1);
      if (e.key === "ArrowRight") showGalleryPhoto(currentPhotoIndex + 1);
    }
  });

  // Hỗ trợ vuốt trái/phải xem ảnh trên điện thoại
  let touchStartX = 0;
  photoModal.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0]?.clientX || 0;
    },
    { passive: true }
  );
  photoModal.addEventListener(
    "touchend",
    (e) => {
      if (e.target === modalPhotoMessage) return;
      const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
      if (Math.abs(dx) > 45) {
        showGalleryPhoto(dx < 0 ? currentPhotoIndex + 1 : currentPhotoIndex - 1);
      }
    },
    { passive: true }
  );

  let toastTimer = null;
  openWaxSealBtn.addEventListener("click", () => {
    sealToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      sealToast.classList.remove("is-visible");
    }, 3000);
  });

  /* =========================================================
     5. YOUTUBE IFRAME PLAYER (DANGRANGTO • TỰ PHÁT TỪ 1:26)
  ========================================================= */
  let ytPlayer = null;
  let ytReady = false;
  let pendingMutedUnlock = false;
  let pendingPlay = false;
  let musicRevealed = false;
  let isPlaying = false;
  let progressTimer = null;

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

  function setPlayingUI(playing) {
    isPlaying = playing;
    eqBars.classList.toggle("is-playing", playing);
    playIcon.textContent = playing ? "❚❚" : "▶";
    coverPoster.parentElement.classList.toggle("is-playing", playing);
  }

  function syncPlayerProgress() {
    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (!musicRevealed || !ytPlayer || !ytReady || typeof ytPlayer.getCurrentTime !== "function") return;
      const cur = ytPlayer.getCurrentTime() || 0;
      const dur = ytPlayer.getDuration() || DEFAULT_TOTAL_SECONDS;
      seekSlider.max = String(Math.floor(dur));
      seekSlider.value = String(Math.floor(cur));
      timeCurrentEl.textContent = formatTime(cur);
      timeTotalEl.textContent = formatTime(dur);
    }, 400);
  }

  window.onYouTubeIframeAPIReady = function () {
    const playerVars = {
      start: START_AT_SECONDS,
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      rel: 0,
      playsinline: 1,
      loop: 1,
      playlist: YT_VIDEO_ID,
    };
    if (window.location.origin && window.location.origin !== "null" && window.location.protocol.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player("yt-player", {
      videoId: YT_VIDEO_ID,
      playerVars,
      events: {
        onReady: () => {
          ytReady = true;
          const iframeEl = typeof ytPlayer.getIframe === "function" ? ytPlayer.getIframe() : null;
          if (iframeEl) {
            iframeEl.setAttribute("playsinline", "1");
            iframeEl.setAttribute("webkit-playsinline", "1");
            iframeEl.removeAttribute("allowfullscreen");
            iframeEl.style.pointerEvents = "none";
          }
          ytPlayer.seekTo(START_AT_SECONDS, true);
          const dur = ytPlayer.getDuration() || DEFAULT_TOTAL_SECONDS;
          seekSlider.max = String(Math.floor(dur));
          timeTotalEl.textContent = formatTime(dur);
          syncPlayerProgress();

          if (pendingPlay && musicRevealed) {
            pendingPlay = false;
            pendingMutedUnlock = false;
            revealAudioAtStartOffset();
          } else if (pendingMutedUnlock && isAnimating && !musicRevealed) {
            pendingMutedUnlock = false;
            ytPlayer.mute();
            ytPlayer.seekTo(START_AT_SECONDS, true);
            ytPlayer.playVideo();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            if (!musicRevealed) {
              // Đang ở 3 giây chờ hiệu ứng: giữ tắt tiếng và chưa hiển thị trạng thái phát
              ytPlayer.mute();
              return;
            }
            if (typeof ytPlayer.isMuted === "function" && ytPlayer.isMuted()) {
              ytPlayer.unMute();
            }
            ytPlayer.setVolume(100);
            setPlayingUI(true);
            musicStatusNote.hidden = true;
          } else if (event.data === YTState.PAUSED || event.data === YTState.ENDED) {
            if (musicRevealed) {
              setPlayingUI(false);
            }
          }
        },
        onError: () => {
          setPlayingUI(false);
          if (window.location.protocol === "file:") {
            showMusicNote(
              "YouTube chặn phát khi mở trực tiếp file://. Hãy mở http://localhost:8765 hoặc bấm đúp Mo-Thiep-Co-Nhac.bat để nghe có tiếng từ 1:26."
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

  function unlockMutedForDelayedAudio() {
    musicRevealed = false;
    pendingPlay = false;
    if (ytPlayer && ytReady) {
      ytPlayer.mute();
      ytPlayer.seekTo(START_AT_SECONDS, true);
      ytPlayer.playVideo();
    } else {
      pendingMutedUnlock = true;
    }
  }

  function revealAudioAtStartOffset() {
    musicRevealed = true;
    pendingMutedUnlock = false;
    if (!ytPlayer || !ytReady) {
      pendingPlay = true;
      return;
    }

    ytPlayer.seekTo(START_AT_SECONDS, true);
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    if (typeof ytPlayer.getPlayerState !== "function" || ytPlayer.getPlayerState() !== window.YT.PlayerState.PLAYING) {
      ytPlayer.playVideo();
    }

    // Kiểm tra lại sau khi bỏ tắt tiếng đề phòng trình duyệt mobile chặn âm thanh nền
    setTimeout(() => {
      if (!ytPlayer || !ytReady) return;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== window.YT.PlayerState.PLAYING) {
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();
      }
    }, 650);

    setTimeout(() => {
      if (!ytPlayer || !ytReady) return;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== window.YT.PlayerState.PLAYING) {
        setPlayingUI(false);
        showMusicNote("Chạm ▶ để bật nhạc từ 1:26");
      }
    }, 1600);
  }

  function togglePlayPause() {
    musicRevealed = true;
    if (!ytPlayer || !ytReady) {
      pendingPlay = true;
      return;
    }
    if (isPlaying) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      ytPlayer.playVideo();
    }
  }

  playPauseBtn.addEventListener("click", togglePlayPause);
  coverPoster.addEventListener("click", togglePlayPause);

  restart126Btn.addEventListener("click", () => {
    musicRevealed = true;
    seekSlider.value = String(START_AT_SECONDS);
    timeCurrentEl.textContent = formatTime(START_AT_SECONDS);
    if (!ytPlayer || !ytReady) {
      pendingPlay = true;
      return;
    }
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.seekTo(START_AT_SECONDS, true);
    ytPlayer.playVideo();
  });

  seekSlider.addEventListener("input", () => {
    const val = Number(seekSlider.value);
    timeCurrentEl.textContent = formatTime(val);
    if (ytPlayer && ytReady) {
      ytPlayer.seekTo(val, true);
    }
  });

  /* =========================================================
     6. LƯU CHỈNH SỬA THƯ CHÍNH & TIÊU ĐỀ CỘT TRÁI
  ========================================================= */
  const LETTER_STORAGE_KEY = "chip_2111_letter_content_v1";
  const letterTitleEl = document.getElementById("letter-modal-title");
  const letterBodyEl = document.getElementById("letter-modal-body");
  const letterSignEl = document.getElementById("letter-modal-sign");
  const leftTitleEl = document.querySelector(".left-custom-title");

  try {
    const savedLetter = JSON.parse(localStorage.getItem(LETTER_STORAGE_KEY) || "null");
    if (savedLetter) {
      if (savedLetter.title) letterTitleEl.textContent = savedLetter.title;
      if (savedLetter.bodyHtml) letterBodyEl.innerHTML = savedLetter.bodyHtml;
      if (savedLetter.sign) letterSignEl.textContent = savedLetter.sign;
      if (savedLetter.leftTitle) leftTitleEl.textContent = savedLetter.leftTitle;
    }
  } catch {}

  function saveLetterEdits() {
    try {
      localStorage.setItem(
        LETTER_STORAGE_KEY,
        JSON.stringify({
          title: letterTitleEl.textContent,
          bodyHtml: letterBodyEl.innerHTML,
          sign: letterSignEl.textContent,
          leftTitle: leftTitleEl.textContent,
        })
      );
    } catch {}
  }

  [letterTitleEl, letterBodyEl, letterSignEl, leftTitleEl].forEach((el) => {
    if (el) el.addEventListener("input", saveLetterEdits);
  });
})();
