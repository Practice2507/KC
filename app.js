(() => {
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

  function applyCanvasSize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    // Giới hạn DPR <= 1.75 trên màn nhỏ để animation 60fps mượt trên điện thoại
    dpr = vw < 640 ? Math.min(window.devicePixelRatio || 1, 1.75) : Math.min(window.devicePixelRatio || 1, 2);

    snowCanvas.width = vw * dpr;
    snowCanvas.height = vh * dpr;
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    bloomCanvas.width = vw * dpr;
    bloomCanvas.height = vh * dpr;
    bloomCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  applyCanvasSize();
  window.addEventListener("resize", () => {
    const nw = window.innerWidth;
    const nh = window.innerHeight;
    // Tránh reset canvas khi thanh địa chỉ điện thoại thu gọn/mở rộng lúc cuộn
    if (Math.abs(nw - vw) > 4 || Math.abs(nh - vh) > 75) {
      applyCanvasSize();
    }
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(applyCanvasSize, 180);
  });

  /* =========================================================
     1. TUYẾT RƠI NHẸ TRÊN NỀN TRẮNG - HỒNG
  ========================================================= */
  const SNOW_COUNT = Math.min(125, Math.floor((vw * vh) / 9800) + 45);
  const snowflakes = [];

  function createFlake(randomY = false) {
    const depth = Math.random();
    return {
      x: Math.random() * vw,
      y: randomY ? Math.random() * vh : -15,
      r: 1.4 + depth * 3.2,
      vy: 0.45 + depth * 1.1,
      vx: (Math.random() - 0.5) * 0.4,
      swayAmp: 0.3 + depth * 0.75,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + depth * 0.5,
    };
  }

  for (let i = 0; i < SNOW_COUNT; i++) {
    snowflakes.push(createFlake(true));
  }

  function renderSnow() {
    snowCtx.clearRect(0, 0, vw, vh);

    for (const f of snowflakes) {
      f.phase += f.swayFreq;
      f.x += f.vx + Math.sin(f.phase) * f.swayAmp;
      f.y += f.vy;

      if (f.y > vh + 12) {
        f.y = -12;
        f.x = Math.random() * vw;
      }
      if (f.x > vw + 12) f.x = -12;
      if (f.x < -12) f.x = vw + 12;

      const grad = snowCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
      grad.addColorStop(0.7, `rgba(255, 240, 246, ${f.alpha * 0.75})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");

      snowCtx.fillStyle = grad;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }

    requestAnimationFrame(renderSnow);
  }

  requestAnimationFrame(renderSnow);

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

  function isMobileLike() {
    return window.innerWidth <= 1024 || window.matchMedia("(pointer: coarse)").matches;
  }

  function startFlowerTransition() {
    if (isAnimating) return;
    isAnimating = true;

    // Trên desktop phát nhạc ngay lúc bấm; trên mobile chờ animation xong để video không che mất hoa
    if (!isMobileLike()) {
      startMusicFromUserClick();
    }

    const rect = openBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2 || vw / 2;
    const originY = rect.top + rect.height / 2 || vh / 2;

    openBtn.classList.add("is-opening");
    buildOrganicBlooms(originX, originY);

    let switchedStage = false;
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
        landingStage.classList.remove("stage--active");
        landingStage.setAttribute("aria-hidden", "true");
        letterStage.classList.add("stage--active");
        letterStage.setAttribute("aria-hidden", "false");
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
        if (isMobileLike() || pendingPlay) {
          pendingPlay = false;
          startMusicFromUserClick();
          if (isMobileLike()) {
            setTimeout(() => {
              if (!isPlaying && musicStatusNote.hidden) {
                showMusicNote("Chạm ▶ để bật nhạc từ 1:26");
              }
            }, 900);
          }
        }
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
  let pendingPlay = false;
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
      if (!ytPlayer || !ytReady || typeof ytPlayer.getCurrentTime !== "function") return;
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
          }
          ytPlayer.seekTo(START_AT_SECONDS, true);
          const dur = ytPlayer.getDuration() || DEFAULT_TOTAL_SECONDS;
          seekSlider.max = String(Math.floor(dur));
          timeTotalEl.textContent = formatTime(dur);
          syncPlayerProgress();
          if (pendingPlay && !isMobileLike()) {
            pendingPlay = false;
            ytPlayer.unMute();
            ytPlayer.setVolume(100);
            ytPlayer.seekTo(START_AT_SECONDS, true);
            ytPlayer.playVideo();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            setPlayingUI(true);
            musicStatusNote.hidden = true;
          } else if (event.data === YTState.PAUSED || event.data === YTState.ENDED) {
            setPlayingUI(false);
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

  function startMusicFromUserClick() {
    if (ytPlayer && ytReady) {
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      ytPlayer.seekTo(START_AT_SECONDS, true);
      ytPlayer.playVideo();
    } else {
      pendingPlay = true;
    }
  }

  function togglePlayPause() {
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
