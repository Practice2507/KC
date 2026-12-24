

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

  const storyShowcase = document.getElementById("story-showcase");
  const storyCard = storyShowcase.querySelector(".story-card");
  const storyPhotoImg = document.getElementById("story-photo-img");
  const storyKicker = document.getElementById("story-kicker");
  const storyDots = document.getElementById("story-dots");
  const storyCaption = document.getElementById("story-caption");
  const storyLinesEl = document.getElementById("story-lines");
  const storyNextBtn = document.getElementById("story-next-btn");
  const storyNextLabel = document.getElementById("story-next-label");

  const storyLetterView = document.getElementById("story-letter-view");
  const storyLetterTitle = document.getElementById("story-letter-title");
  const storyLetterBody = document.getElementById("story-letter-body");
  const storyLetterSign = document.getElementById("story-letter-sign");
  const openDeskBtn = document.getElementById("open-desk-btn");
  const memoryDesk = document.getElementById("memory-desk");

  const modalPhotoImg = document.getElementById("modal-photo-img");
  const modalPhotoCaption = document.getElementById("modal-photo-caption");
  const modalPhotoCounter = document.getElementById("modal-photo-counter");
  const modalPhotoMessage = document.getElementById("modal-photo-message");
  const prevPhotoBtn = document.getElementById("prev-photo-btn");
  const nextPhotoBtn = document.getElementById("next-photo-btn");

  // Cấu hình 2 bài nhạc:
  // - Mới vào trang & khi xem xong ảnh vào bàn kỷ niệm: Dangrangto & DONAL (nJ3B7xZ1eLo, từ 1:26 = 86s)
  // - Khi hiệu ứng hoa kết thúc & hiện ảnh 1 đến khi xem hết ảnh/thư: NEGAV - Anh Đã Xứng Đáng Với Em Chưa? (VX_6k5Hwu2U, từ 0:24 = 24s)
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
    story: {
      videoId: "VX_6k5Hwu2U",
      startAt: 24,
      defaultTotal: 253,
      title: "Anh Đã Xứng Đáng Với Em Chưa?",
      artist: "NEGAV (prod. by KADO)",
      cover: "assets/song-cover-negav.jpg",
      restartLabel: "↺ 0:24",
      restartTitle: "Phát lại từ 0:24",
    },
  };

  const musicSongTitle = document.getElementById("music-song-title");
  const musicSongArtist = document.getElementById("music-song-artist");
  const eqBars = document.getElementById("eq-bars");
  const coverPoster = document.getElementById("song-cover-poster");
  const seekSlider = document.getElementById("seek-slider");
  const timeCurrentEl = document.getElementById("time-current");
  const timeTotalEl = document.getElementById("time-total");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const restart126Btn = document.getElementById("restart-126-btn");
  const playIcon = document.getElementById("play-icon");
  const musicStatusNote = document.getElementById("music-status-note");

  // Thứ tự 5 ảnh trình chiếu: Chuỗi 10 -> Photobooth -> Cô gái chụp ngoài trời -> Thang máy -> Cô gái chụp cùng hoa
  // Kèm 3 ảnh phụ ở cột trái bàn kỷ niệm (index 5..7)
  const MEMORIES = [
    {
      id: "streak-10",
      src: "assets/memories/streak-10.jpg",
      caption: "Những ngày đầu tiên tớ quen cậu",
      lines: [
        "Trò chuyện cùng cậu cả ig và tik. Thói quen mỗi ngày mà tớ luôn chờ đợi",
        "Tình cờ hơn là tớ được đọc những tâm sự của cậu nữa, tớ cảm thấy mình có thêm cơ hội để hiểu cậu hơn, hiểu những điều đôi khi cậu không dễ dàng nói ra."
        ,
        
      ],
    },
    {
      id: "photobooth",
      src: "assets/memories/photobooth.jpg",
      caption: "Ngày mà tớ muốn khoe cho tất cả mọi người",
      lines: [
        "Nhìn cách cậu trao cho tớ sự dịu dàng ấy, tớ biết tớ là người siêu siêu may mắn",
        "Tớ tự nghĩ trong đầu: Mình sẽ khiến cậu ấy thật hạnh phúc.",
      ],
    },
    {
      id: "chip-smile",
      src: "assets/memories/chip-smile.jpg",
      caption: "Nắng và mưa",
      lines: [
        "Cậu thật sự ăn ảnh lắm đấy, mặc bộ gì cũng đẹp",
        "Tớ muốn cậu cười nhiều hơn nữa, vì lúc cười cậu xinh lắm",
        "Có lúc tớ đã lười chụp ảnh cho cậu, tớ không bao giờ muốn cậu phải buồn vì điều này, tớ đã không nhận ra sớm hơn",
        
      ],
    },
    {
      id: "elevator-selfie",
      src: "assets/memories/elevator-selfie.jpg",
      caption: "Thang máy",
      lines: [
        "Tớ muốn đưa cậu đi thật nhiều nơi, cùng cậu khám phá những địa điểm đẹp và tạo thêm nhiều kỷ niệm",
        "Tớ đã không hiểu ra sớm hơn, tớ trách bản thân vì đã để nhiều ngày tháng trôi qua mà chưa cùng cậu trải nghiệm nhiều hơn.",
      ],
    },
    {
      id: "flower-portrait",
      src: "assets/memories/flower-portrait.jpg",
      caption: "Nụ cười",
      lines: [
        "Cậu biết không, tớ từng nghĩ mua hoa sáp để được lâu hoặc đi ăn sẽ tốt hơn.",
        "Nhưng khi thấy cậu cười lúc nhận bó hoa, tớ mới chợt nhận ra. Bó hoa phát huy giá trị thật sự của nó vào khoảnh khắc người nhận mỉm cười.",
      ],
    },
    {
      id: "birthday-card",
      src: "assets/memories/birthday-card.jpg",
      caption: "Thư • 21/11 Happy Birthday, Chip",
      lines: [
        "Tớ còn muốn tự tổ chức sinh nhật cậu thật hoành tráng nữa",
      ],
    },
    {
      id: "bouquet",
      src: "assets/memories/bouquet.jpg",
      caption: "",
      lines: [
        "Chỗ đầu tiên tớ gặp cậu",
      ],
    },
    {
      id: "scarf-gift",
      src: "assets/memories/scarf-gift.jpg",
      caption: "",
      lines: [
        "Hello kitty",
      ],
    },
  ];
  const STORY_COUNT = 5;

  // Tải trước 5 ảnh trình chiếu để chuyển ảnh mượt mà
  MEMORIES.slice(0, STORY_COUNT).forEach((item) => {
    const preloadImg = new Image();
    preloadImg.src = item.src;
  });

  const MESSAGE_STORAGE_KEY = "chip_2111_photo_messages_v2";
  let savedMessages = {};
  try {
    savedMessages = JSON.parse(localStorage.getItem(MESSAGE_STORAGE_KEY) || "{}");
  } catch {
    savedMessages = {};
  }
  let currentPhotoIndex = 0;
  let currentStoryIndex = 0;
  let isStorySwitching = false;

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

    // Mở khóa phiên âm thanh & phát nhạc mở đầu có tiếng đồng bộ ngay trong cú chạm phong bì
    unlockParentAudioContext();
    ensureAudioActiveOnGesture();

    const rect = openBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2 || vw / 2;
    const originY = rect.top + rect.height / 2 || vh / 2;

    openBtn.classList.add("is-opening");
    buildOrganicBlooms(originX, originY);

    let switchedStage = false;
    let revealedFirstStory = false;
    bloomStart = performance.now();

    const COVER_TIME = 3000;
    const FADE_START = 3650;
    const STORY_REVEAL_TIME = 4350;
    const END_TIME = 5900;

    function frame(now) {
      const elapsed = now - bloomStart;
      bloomCtx.clearRect(0, 0, vw, vh);

      let veilAlpha = 0;
      if (elapsed > 900 && elapsed < FADE_START) {
        veilAlpha = Math.min(0.75, ((elapsed - 900) / 1800) * 0.75);
      } else if (elapsed >= FADE_START) {
        veilAlpha = Math.max(0, 0.75 * (1 - (elapsed - FADE_START) / 1600));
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
      }

      // Trong ngưỡng < 5s để giữ quyền phát tự động trên mobile, hiện ảnh 1 + chữ hiện từng chữ và đổi sang NEGAV 0:24
      if (!revealedFirstStory && elapsed >= STORY_REVEAL_TIME) {
        revealedFirstStory = true;
        openStoryAt(0, { immediate: true });
        switchToTrack("story");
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
     4. TRÌNH CHIẾU 5 ẢNH DẠNG THƯ + CHỮ HIỆN TỪNG CHỮ MỘT & GALLERY
  ========================================================= */
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      supportsDisplayTransition = false;
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  async function hideStagePanel(el) {
    if (!el || el.hidden) return;
    if (canTransitionDisplay()) {
      el.hidden = true;
    } else {
      el.setAttribute("data-closing", "");
    }
    const animations = el.getAnimations();
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 700)),
      ]);
    }
    if (el.hasAttribute("data-closing")) {
      el.removeAttribute("data-closing");
      el.hidden = true;
    }
  }

  function showStagePanel(el) {
    if (!el) return;
    el.removeAttribute("data-closing");
    el.hidden = false;
  }

  function getPhotoLines(item) {
    if (savedMessages[item.id] !== undefined) {
      const split = savedMessages[item.id]
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      return split.length ? split : [savedMessages[item.id]];
    }
    return item.lines;
  }

  function appendTypedWords(targetEl, text, startCharIndex = 0) {
    let charIdx = startCharIndex;
    const parts = text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        targetEl.appendChild(document.createTextNode(" "));
        continue;
      }
      const wordSpan = document.createElement("span");
      wordSpan.className = "tw-word";
      for (const ch of Array.from(part)) {
        const chSpan = document.createElement("span");
        chSpan.className = "tw-char";
        chSpan.style.setProperty("--char-i", String(charIdx++));
        chSpan.textContent = ch;
        wordSpan.appendChild(chSpan);
      }
      targetEl.appendChild(wordSpan);
    }
    return charIdx;
  }

  function buildCharRevealParagraph(text, startCharIndex = 0) {
    const p = document.createElement("p");
    const nextOffset = appendTypedWords(p, text, startCharIndex);
    return { p, nextOffset };
  }

  function collapseEditableToPlainText(containerEl) {
    containerEl.classList.add("is-editing");
    const paragraphs = Array.from(containerEl.querySelectorAll("p"));
    if (paragraphs.length > 0) {
      paragraphs.forEach((p) => {
        p.textContent = p.textContent;
      });
    } else if (containerEl.querySelector(".tw-char, .tw-word")) {
      containerEl.textContent = containerEl.textContent;
    }
  }

  function renderStoryLines(item) {
    storyLinesEl.classList.remove("is-editing");
    storyLinesEl.innerHTML = "";
    const lines = getPhotoLines(item);
    let offset = 0;
    lines.forEach((line) => {
      const { p, nextOffset } = buildCharRevealParagraph(line, offset);
      storyLinesEl.appendChild(p);
      offset = nextOffset + 8;
    });
  }

  function renderStoryContent(index) {
    currentStoryIndex = Math.max(0, Math.min(STORY_COUNT - 1, index));
    const item = MEMORIES[currentStoryIndex];

    storyPhotoImg.src = item.src;
    storyPhotoImg.alt = item.caption;
    storyKicker.textContent = `KỶ NIỆM ${currentStoryIndex + 1} / ${STORY_COUNT}`;
    storyCaption.textContent = item.caption;
    const nextActionLabel =
      currentStoryIndex < STORY_COUNT - 1 ? "Ảnh tiếp theo" : "Đọc lá thư";
    if (storyNextLabel) {
      storyNextLabel.textContent = nextActionLabel;
    } else if (storyNextBtn) {
      storyNextBtn.setAttribute("aria-label", nextActionLabel);
    }

    const dots = storyDots.querySelectorAll("span");
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === currentStoryIndex);
      dot.classList.toggle("is-passed", i < currentStoryIndex);
    });

    renderStoryLines(item);
  }

  async function openStoryAt(index, { immediate = false } = {}) {
    await Promise.all([hideStagePanel(storyLetterView), hideStagePanel(memoryDesk)]);
    renderStoryContent(index);
    if (immediate) {
      storyCard.classList.remove("is-switching");
    }
    showStagePanel(storyShowcase);
  }

  function advanceStory() {
    if (isStorySwitching) return;

    // Trên mobile, tận dụng cú chạm chuyển ảnh để bảo đảm âm thanh đang phát có tiếng
    unlockParentAudioContext();
    ensureAudioActiveOnGesture();

    if (currentStoryIndex < STORY_COUNT - 1) {
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduceMotion) {
        renderStoryContent(currentStoryIndex + 1);
        return;
      }

      isStorySwitching = true;
      storyCard.classList.add("is-switching");
      setTimeout(() => {
        renderStoryContent(currentStoryIndex + 1);
        requestAnimationFrame(() => {
          storyCard.classList.remove("is-switching");
          isStorySwitching = false;
        });
      }, 300);
    } else {
      openProgressiveLetter();
    }
  }

  storyNextBtn.addEventListener("click", advanceStory);

  storyLinesEl.addEventListener("focus", () => {
    collapseEditableToPlainText(storyLinesEl);
  });

  storyLinesEl.addEventListener("blur", () => {
    storyLinesEl.classList.remove("is-editing");
  });

  storyLinesEl.addEventListener("input", () => {
    const item = MEMORIES[currentStoryIndex];
    const paragraphs = Array.from(storyLinesEl.querySelectorAll("p"))
      .map((p) => p.textContent.trim())
      .filter(Boolean);
    const rawText = paragraphs.length ? paragraphs.join("\n") : storyLinesEl.innerText.trim();
    savedMessages[item.id] = rawText;
    try {
      localStorage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(savedMessages));
    } catch {}
  });

  function applyCharRevealToLetter(titleEl, bodyEl, signEl, staticEls = []) {
    staticEls.forEach((el, idx) => {
      if (!el) return;
      el.classList.add("reveal-letter-static");
      el.style.setProperty("--static-i", String(idx));
    });

    let offset = 0;
    if (titleEl) {
      const rawTitle = titleEl.textContent;
      titleEl.textContent = "";
      offset = appendTypedWords(titleEl, rawTitle, offset) + 6;
    }

    const paragraphs = Array.from(bodyEl.querySelectorAll("p"));
    const plainTexts = paragraphs.length
      ? paragraphs.map((p) => p.textContent.trim()).filter(Boolean)
      : [bodyEl.textContent.trim()].filter(Boolean);

    bodyEl.classList.remove("is-editing");
    bodyEl.innerHTML = "";
    plainTexts.forEach((txt) => {
      const { p, nextOffset } = buildCharRevealParagraph(txt, offset);
      bodyEl.appendChild(p);
      offset = nextOffset + 10;
    });

    if (signEl) {
      const rawSign = signEl.textContent;
      signEl.textContent = "";
      appendTypedWords(signEl, rawSign, offset + 6);
    }
  }

  async function openProgressiveLetter() {
    await Promise.all([hideStagePanel(storyShowcase), hideStagePanel(memoryDesk)]);

    storyLetterTitle.textContent = letterTitleEl.textContent;
    storyLetterBody.innerHTML = cleanLetterBodyHtml(letterBodyEl.innerHTML);
    storyLetterSign.textContent = letterSignEl.textContent;

    const kickerEl = document.getElementById("story-letter-kicker");
    const actionsEl = storyLetterView.querySelector(".story-letter-actions");
    applyCharRevealToLetter(storyLetterTitle, storyLetterBody, storyLetterSign, [kickerEl, actionsEl]);

    showStagePanel(storyLetterView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function openMemoryDesk() {
    await Promise.all([hideStagePanel(storyShowcase), hideStagePanel(storyLetterView)]);
    showStagePanel(memoryDesk);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  openDeskBtn.addEventListener("click", () => {
    // Gọi switchToTrack đồng bộ ngay trong click để giữ nguyên user activation trên điện thoại
    unlockParentAudioContext();
    switchToTrack("landing");
    openMemoryDesk();
  });

  function showGalleryPhoto(index) {
    currentPhotoIndex = (index + MEMORIES.length) % MEMORIES.length;
    const item = MEMORIES[currentPhotoIndex];
    modalPhotoImg.src = item.src;
    modalPhotoImg.alt = item.caption;
    modalPhotoCaption.textContent = item.caption;
    modalPhotoCounter.textContent = `${currentPhotoIndex + 1} / ${MEMORIES.length}`;
    modalPhotoMessage.textContent = getPhotoLines(item).join(" ");
  }

  modalPhotoMessage.addEventListener("input", () => {
    const item = MEMORIES[currentPhotoIndex];
    savedMessages[item.id] = modalPhotoMessage.textContent;
    try {
      localStorage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(savedMessages));
    } catch {}
  });

  function closeAllModals() {
    letterModal.hidden = true;
    photoModal.hidden = true;
  }

  openLetterCardBtn.addEventListener("click", () => {
    letterBodyEl.innerHTML = cleanLetterBodyHtml(letterBodyEl.innerHTML);
    applyCharRevealToLetter(letterTitleEl, letterBodyEl, letterSignEl);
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
     5. YOUTUBE IFRAME PLAYER (MỞ TRANG -> NEGAV 0:24 -> DANGRANGTO 1:26)
  ========================================================= */
  let ytPlayer = null;
  let ytReady = false;
  let currentTrackKey = "landing";
  let pendingSwitchKey = null;
  let pendingManualPlay = false;
  let userPausedManually = false;
  let isSwitchingTrack = false;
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

  function updateMusicUI(trackKey) {
    const t = TRACKS[trackKey];
    if (!t) return;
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
  }

  function syncPlayerProgress() {
    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (!ytPlayer || !ytReady || typeof ytPlayer.getCurrentTime !== "function") return;
      const t = TRACKS[currentTrackKey];
      const cur = ytPlayer.getCurrentTime() || t.startAt;
      const dur = ytPlayer.getDuration() || t.defaultTotal;
      seekSlider.max = String(Math.floor(dur));
      seekSlider.value = String(Math.floor(cur));
      timeCurrentEl.textContent = formatTime(cur);
      timeTotalEl.textContent = formatTime(dur);
    }, 400);
  }

  function attemptStartLandingPlayback(retryCount = 0) {
    if (!ytPlayer || !ytReady || currentTrackKey !== "landing") return;
    if (retryCount === 0) {
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      ytPlayer.seekTo(TRACKS.landing.startAt, true);
      ytPlayer.playVideo();
    }

    // Nếu trình duyệt chặn tự phát có tiếng khi mới vào trang -> giữ phát tắt tiếng sẵn, chạm lần đầu sẽ bật tiếng
    setTimeout(() => {
      if (!ytPlayer || !ytReady || currentTrackKey !== "landing" || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state === YTState.BUFFERING && retryCount < 3) {
        attemptStartLandingPlayback(retryCount + 1);
        return;
      }
      if (state !== YTState.PLAYING) {
        ytPlayer.mute();
        ytPlayer.seekTo(TRACKS.landing.startAt, true);
        ytPlayer.playVideo();
        setPlayingUI(false);
      } else if (isPlayerMuted()) {
        setPlayingUI(true);
      }
    }, 700);
  }

  function ensureAudioActiveOnGesture() {
    if (!ytPlayer || !ytReady) {
      pendingManualPlay = true;
      return;
    }
    if (userPausedManually) return;
    const YTState = window.YT.PlayerState;
    const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    if (state !== YTState.PLAYING && state !== YTState.BUFFERING) {
      const startAt = TRACKS[currentTrackKey].startAt;
      const cur = typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
      if (cur < startAt - 2) ytPlayer.seekTo(startAt, true);
      ytPlayer.playVideo();
    }
    setPlayingUI(true);
  }

  function onFirstUserGesture(e) {
    if (userPausedManually) return;
    if (e.target && (playPauseBtn.contains(e.target) || restart126Btn.contains(e.target))) return;
    unlockParentAudioContext();
    if (!ytPlayer || !ytReady) {
      pendingManualPlay = true;
      return;
    }
    const YTState = window.YT.PlayerState;
    const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
    if (state !== YTState.PLAYING || isPlayerMuted()) {
      ensureAudioActiveOnGesture();
    }
  }

  ["pointerdown", "touchstart", "keydown"].forEach((evt) => {
    document.addEventListener(evt, onFirstUserGesture, { passive: true });
  });

  window.onYouTubeIframeAPIReady = function () {
    const landing = TRACKS.landing;
    const playerVars = {
      start: landing.startAt,
      autoplay: 1,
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

          if (pendingSwitchKey) {
            const key = pendingSwitchKey;
            pendingSwitchKey = null;
            switchToTrack(key);
          } else if (pendingManualPlay) {
            pendingManualPlay = false;
            ensureAudioActiveOnGesture();
          } else {
            attemptStartLandingPlayback();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            isSwitchingTrack = false;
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
            const t = TRACKS[currentTrackKey];
            ytPlayer.seekTo(t.startAt, true);
            ytPlayer.playVideo();
          }
        },
        onAutoplayBlocked: () => {
          if (!ytPlayer || !ytReady) return;
          ytPlayer.mute();
          ytPlayer.seekTo(TRACKS[currentTrackKey].startAt, true);
          ytPlayer.playVideo();
          setPlayingUI(false);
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

  function switchToTrack(trackKey) {
    const t = TRACKS[trackKey];
    if (!t) return;
    currentTrackKey = trackKey;
    userPausedManually = false;
    updateMusicUI(trackKey);

    if (!ytPlayer || !ytReady) {
      pendingSwitchKey = trackKey;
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

    // Tự kiểm tra lại khi chuyển bài trên điện thoại để tránh bị dừng giữa chừng
    setTimeout(() => {
      if (!ytPlayer || !ytReady || currentTrackKey !== trackKey || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING) {
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytPlayer.playVideo();
      }
    }, 900);

    setTimeout(() => {
      isSwitchingTrack = false;
      if (!ytPlayer || !ytReady || currentTrackKey !== trackKey || userPausedManually) return;
      const YTState = window.YT.PlayerState;
      const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
      if (state !== YTState.PLAYING && state !== YTState.BUFFERING) {
        setPlayingUI(false);
        showMusicNote(`Chạm ▶ để phát nhạc từ ${formatTime(t.startAt)}`);
      }
    }, 2000);
  }

  function togglePlayPause() {
    unlockParentAudioContext();
    if (!ytPlayer || !ytReady) {
      pendingManualPlay = true;
      return;
    }
    if (isPlaying && !isPlayerMuted()) {
      userPausedManually = true;
      ytPlayer.pauseVideo();
      setPlayingUI(false);
    } else {
      userPausedManually = false;
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      if (typeof ytPlayer.getPlayerState !== "function" || ytPlayer.getPlayerState() !== window.YT.PlayerState.PLAYING) {
        ytPlayer.playVideo();
      }
      setPlayingUI(true);
    }
  }

  playPauseBtn.addEventListener("click", togglePlayPause);

  restart126Btn.addEventListener("click", () => {
    const t = TRACKS[currentTrackKey];
    userPausedManually = false;
    seekSlider.value = String(t.startAt);
    timeCurrentEl.textContent = formatTime(t.startAt);
    if (!ytPlayer || !ytReady) {
      pendingManualPlay = true;
      return;
    }
    ytPlayer.unMute();
    ytPlayer.setVolume(100);
    ytPlayer.seekTo(t.startAt, true);
    ytPlayer.playVideo();
    setPlayingUI(true);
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

  function cleanLetterBodyHtml(rawHtml) {
    const tmp = document.createElement("div");
    tmp.innerHTML = rawHtml;
    const paragraphs = Array.from(tmp.querySelectorAll("p"));
    if (paragraphs.length) {
      return paragraphs
        .map((p) => {
          const cleanP = document.createElement("p");
          cleanP.textContent = p.textContent;
          return cleanP.outerHTML;
        })
        .join("");
    }
    const text = tmp.textContent.trim();
    return text ? `<p>${text}</p>` : "";
  }

  try {
    const savedLetter = JSON.parse(localStorage.getItem(LETTER_STORAGE_KEY) || "null");
    if (savedLetter) {
      if (savedLetter.title) {
        letterTitleEl.textContent = savedLetter.title;
        storyLetterTitle.textContent = savedLetter.title;
      }
      if (savedLetter.bodyHtml) {
        const cleanHtml = cleanLetterBodyHtml(savedLetter.bodyHtml);
        letterBodyEl.innerHTML = cleanHtml;
        storyLetterBody.innerHTML = cleanHtml;
      }
      if (savedLetter.sign) {
        letterSignEl.textContent = savedLetter.sign;
        storyLetterSign.textContent = savedLetter.sign;
      }
      if (savedLetter.leftTitle) leftTitleEl.textContent = savedLetter.leftTitle;
    }
  } catch {}

  function saveLetterEdits(source = "modal") {
    if (source === "story") {
      letterTitleEl.textContent = storyLetterTitle.textContent;
      letterBodyEl.innerHTML = cleanLetterBodyHtml(storyLetterBody.innerHTML);
      letterSignEl.textContent = storyLetterSign.textContent;
    } else if (source === "modal") {
      storyLetterTitle.textContent = letterTitleEl.textContent;
      storyLetterBody.innerHTML = cleanLetterBodyHtml(letterBodyEl.innerHTML);
      storyLetterSign.textContent = letterSignEl.textContent;
    }

    try {
      localStorage.setItem(
        LETTER_STORAGE_KEY,
        JSON.stringify({
          title: letterTitleEl.textContent,
          bodyHtml: cleanLetterBodyHtml(letterBodyEl.innerHTML),
          sign: letterSignEl.textContent,
          leftTitle: leftTitleEl.textContent,
        })
      );
    } catch {}
  }

  [letterTitleEl, letterBodyEl, letterSignEl, leftTitleEl].forEach((el) => {
    if (el) el.addEventListener("input", () => saveLetterEdits("modal"));
  });

  [storyLetterTitle, storyLetterBody, storyLetterSign].forEach((el) => {
    if (el) el.addEventListener("input", () => saveLetterEdits("story"));
  });

  [letterTitleEl, letterBodyEl, letterSignEl, storyLetterTitle, storyLetterBody, storyLetterSign].forEach((el) => {
    if (!el) return;
    el.addEventListener("focus", () => collapseEditableToPlainText(el));
    el.addEventListener("blur", () => el.classList.remove("is-editing"));
  });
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

