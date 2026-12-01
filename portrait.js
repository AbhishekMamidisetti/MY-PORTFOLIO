(() => {
      const FRAME_FILES = [
        "ezgif-frame-001.jpg","ezgif-frame-002.jpg","ezgif-frame-003.jpg","ezgif-frame-004.jpg",
        "ezgif-frame-005.jpg","ezgif-frame-006.jpg","ezgif-frame-007.jpg","ezgif-frame-008.jpg",
        "ezgif-frame-009.jpg","ezgif-frame-010.jpg","ezgif-frame-011.jpg","ezgif-frame-012.jpg",
        "ezgif-frame-014.jpg","ezgif-frame-015.jpg","ezgif-frame-016.jpg","ezgif-frame-017.jpg",
        "ezgif-frame-019.jpg","ezgif-frame-020.jpg","ezgif-frame-021.jpg","ezgif-frame-022.jpg",
        "ezgif-frame-024.jpg","ezgif-frame-025.jpg","ezgif-frame-026.jpg","ezgif-frame-027.jpg",
        "ezgif-frame-029.jpg","ezgif-frame-030.jpg","ezgif-frame-031.jpg","ezgif-frame-032.jpg",
        "ezgif-frame-034.jpg","ezgif-frame-035.jpg","ezgif-frame-036.jpg","ezgif-frame-037.jpg",
        "ezgif-frame-039.jpg","ezgif-frame-040.jpg","ezgif-frame-041.jpg","ezgif-frame-042.jpg",
        "ezgif-frame-044.jpg","ezgif-frame-045.jpg","ezgif-frame-046.jpg","ezgif-frame-047.jpg",
        "ezgif-frame-049.jpg","ezgif-frame-050.jpg","ezgif-frame-051.jpg","ezgif-frame-052.jpg",
        "ezgif-frame-054.jpg","ezgif-frame-055.jpg","ezgif-frame-056.jpg","ezgif-frame-057.jpg",
        "ezgif-frame-059.jpg","ezgif-frame-060.jpg","ezgif-frame-061.jpg","ezgif-frame-062.jpg",
        "ezgif-frame-064.jpg","ezgif-frame-065.jpg","ezgif-frame-066.jpg","ezgif-frame-067.jpg",
        "ezgif-frame-069.jpg","ezgif-frame-070.jpg","ezgif-frame-071.jpg","ezgif-frame-072.jpg",
        "ezgif-frame-074.jpg","ezgif-frame-075.jpg","ezgif-frame-076.jpg","ezgif-frame-077.jpg",
        "ezgif-frame-079.jpg","ezgif-frame-080.jpg","ezgif-frame-081.jpg","ezgif-frame-082.jpg",
        "ezgif-frame-084.jpg","ezgif-frame-085.jpg","ezgif-frame-086.jpg","ezgif-frame-087.jpg",
        "ezgif-frame-089.jpg","ezgif-frame-090.jpg","ezgif-frame-091.jpg","ezgif-frame-092.jpg",
        "ezgif-frame-094.jpg","ezgif-frame-095.jpg","ezgif-frame-096.jpg","ezgif-frame-097.jpg",
        "ezgif-frame-099.jpg","ezgif-frame-100.jpg","ezgif-frame-101.jpg","ezgif-frame-102.jpg",
        "ezgif-frame-104.jpg","ezgif-frame-105.jpg","ezgif-frame-106.jpg","ezgif-frame-107.jpg",
        "ezgif-frame-109.jpg","ezgif-frame-110.jpg","ezgif-frame-111.jpg","ezgif-frame-112.jpg",
        "ezgif-frame-114.jpg","ezgif-frame-115.jpg","ezgif-frame-116.jpg","ezgif-frame-117.jpg"
      ];

      const FRAME_COUNT = FRAME_FILES.length;
      const frames = new Array(FRAME_COUNT).fill(null);

      const canvas = document.getElementById("scene");
      const ctx = canvas.getContext("2d", { alpha: false });

      let canvasWidth = 0;
      let canvasHeight = 0;
      let targetProgress = 0;
      let currentProgress = 0;
      let lastDrawnIndex = -1;
      let lastTime = performance.now();
      let rafId = null;

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(window.innerWidth * dpr);
        const h = Math.round(window.innerHeight * dpr);
        if (w !== canvasWidth || h !== canvasHeight) {
          canvasWidth = canvas.width = w;
          canvasHeight = canvas.height = h;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          lastDrawnIndex = -1;
          scheduleTick();
        }
      }

      function getScrollProgress() {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll <= 0) return 0;
        return Math.min(1, Math.max(0, window.scrollY / maxScroll));
      }

      function findNearestLoadedIndex(desiredIndex) {
        if (frames[desiredIndex]) return desiredIndex;
        for (let offset = 1; offset < FRAME_COUNT; offset++) {
          const prev = desiredIndex - offset;
          if (prev >= 0 && frames[prev]) return prev;
          const next = desiredIndex + offset;
          if (next < FRAME_COUNT && frames[next]) return next;
        }
        return -1;
      }

      function drawFrame(index) {
        const usableIndex = findNearestLoadedIndex(index);
        if (usableIndex === -1 || usableIndex === lastDrawnIndex) return;

        const img = frames[usableIndex];
        const imgW = img.width;
        const imgH = img.height;
        if (!imgW || !imgH || !canvasWidth || !canvasHeight) return;

        const scale = Math.max(canvasWidth / imgW, canvasHeight / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const drawX = (canvasWidth - drawW) * 0.5;
        const drawY = (canvasHeight - drawH) * 0.5;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        lastDrawnIndex = usableIndex;
      }

      function tick(now) {
        rafId = null;
        const dt = Math.max(0.001, Math.min((now - lastTime) / 1000, 0.05));
        lastTime = now;

        const diff = targetProgress - currentProgress;
        if (Math.abs(diff) < 0.0001) {
          currentProgress = targetProgress;
        } else {
          const alpha = 1 - Math.exp(-10 * dt);
          currentProgress += diff * alpha;
        }

        const frameIndex = Math.min(
          FRAME_COUNT - 1,
          Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
        );
        drawFrame(frameIndex);

        if (currentProgress !== targetProgress) {
          rafId = requestAnimationFrame(tick);
        }
      }

      function scheduleTick() {
        if (rafId === null) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      }

      async function loadFrame(index) {
        const url = `./background/${FRAME_FILES[index]}`;
        try {
          if (location.protocol !== "file:" && "createImageBitmap" in window) {
            const res = await fetch(url);
            const blob = await res.blob();
            frames[index] = await createImageBitmap(blob);
          } else {
            throw new Error("no createImageBitmap");
          }
        } catch {
          await new Promise((resolve) => {
            const img = new Image();
            img.decoding = "async";
            img.onload = () => {
              frames[index] = img;
              resolve();
            };
            img.onerror = resolve;
            img.src = url;
          });
        }

        const desired = Math.round(currentProgress * (FRAME_COUNT - 1));
        if (index === 0 || index === desired) {
          lastDrawnIndex = -1;
          scheduleTick();
        }
      }

      async function preloadAll() {
        targetProgress = getScrollProgress();
        currentProgress = targetProgress;
        const initialIndex = Math.round(currentProgress * (FRAME_COUNT - 1));
        await loadFrame(initialIndex);

        const queue = [];
        for (let i = 0; i < FRAME_COUNT; i++) {
          if (i !== initialIndex) queue.push(i);
        }

        const concurrency = 8;
        let cursor = 0;
        async function worker() {
          while (cursor < queue.length) {
            const idx = queue[cursor++];
            await loadFrame(idx);
          }
        }
        await Promise.all(Array.from({ length: concurrency }, worker));
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      window.addEventListener(
        "scroll",
        () => {
          targetProgress = getScrollProgress();
          scheduleTick();
        },
        { passive: true }
      );

      window.addEventListener("resize", resizeCanvas, { passive: true });

      resizeCanvas();
      preloadAll();
    })();
