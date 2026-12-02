if (document.getElementById("scene")) {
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

      const front = document.getElementById("portrait-cutout");
      const foreground = front.getContext("2d");
      const masks = new Array(FRAME_COUNT);
      const runway = document.querySelector(".orbit-runway");
      const intro = runway.querySelector(".orbit-hero");
      let frameDistance = 1;
      let sceneEnd = 1;
      let canvasWidth = 0;
      let canvasHeight = 0;
      let targetProgress = 0;
      let currentProgress = 0;
      let lastDrawnIndex = -1;
      let lastTime = performance.now();
      let rafId = null;

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        // Finish within the pinned opening scene, before About starts moving in.
        const pinnedDistance = runway.offsetHeight - intro.offsetHeight;
        frameDistance = Math.max(1, pinnedDistance * .72);
        sceneEnd = runway.offsetTop + pinnedDistance;
        targetProgress = getScrollProgress();
        scheduleTick();
        const w = Math.round(canvas.clientWidth * dpr);
        const h = Math.round(canvas.clientHeight * dpr);
        if (w !== canvasWidth || h !== canvasHeight) {
          canvasWidth = front.width = canvas.width = w;
          canvasHeight = front.height = canvas.height = h;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          lastDrawnIndex = -1;
          scheduleTick();
        }
      }

      function getScrollProgress() {
        return Math.min(1, Math.max(0, (window.scrollY - runway.offsetTop) / frameDistance));
      }

      function findNearestLoadedIndex(desiredIndex) {
        if (frames[desiredIndex] && masks[desiredIndex]) return desiredIndex;
        for (let offset = 1; offset < FRAME_COUNT; offset++) {
          const prev = desiredIndex - offset;
          if (prev >= 0 && frames[prev] && masks[prev]) return prev;
          const next = desiredIndex + offset;
          if (next < FRAME_COUNT && frames[next] && masks[next]) return next;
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
        foreground.clearRect(0, 0, canvasWidth, canvasHeight);
        if (masks[usableIndex]) {
          foreground.drawImage(img, drawX, drawY, drawW, drawH);
          foreground.globalCompositeOperation = "destination-in";
          foreground.drawImage(masks[usableIndex], drawX, drawY, drawW, drawH);
          foreground.globalCompositeOperation = "source-over";
        }
        lastDrawnIndex = usableIndex;
      }

      function tick(now) {
        rafId = null;
        const dt = Math.max(0.001, Math.min((now - lastTime) / 1000, 0.05));
        lastTime = now;

        const diff = targetProgress - currentProgress;
        if (window.scrollY >= sceneEnd || Math.abs(diff) < 0.0001) {
          currentProgress = targetProgress;
        } else {
          const change = diff * (1 - Math.exp(-16 * dt));
          const maxStep = 4 * dt;
          currentProgress += Math.max(-maxStep, Math.min(maxStep, change));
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
        const mask = new Image();
        mask.src = "./portrait-masks/" + FRAME_FILES[index].replace(".jpg", ".png");
        const readyMask = mask.decode().then(() => { masks[index] = mask; }).catch(() => {});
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

        await readyMask;
        const desired = Math.round(currentProgress * (FRAME_COUNT - 1));
        if (index === 0 || index === desired || lastDrawnIndex !== desired) {
          lastDrawnIndex = -1;
          scheduleTick();
        }
      }

      async function preloadAll() {
        targetProgress = getScrollProgress();
        currentProgress = targetProgress;
        const initialIndex = Math.round(currentProgress * (FRAME_COUNT - 1));
        // Prioritize both ends for fast scrolling, anchor jumps and scroll restoration.
        const endpoints = new Set([initialIndex, FRAME_COUNT - 1, 0]);
        await Promise.all([...endpoints].map(loadFrame));

        const queue = [];
        for (let i = 0; i < FRAME_COUNT; i++) {
          if (!endpoints.has(i)) queue.push(i);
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

      const sizeObserver = new ResizeObserver(resizeCanvas);
      sizeObserver.observe(runway);
      sizeObserver.observe(canvas);
      resizeCanvas();
      preloadAll();
    })();
}

// Edit the project collection here. Empty URLs hide unavailable actions.
const prProjects = [
  {
    "title": "VECTRA-THERM",
    "category": "Disaster response",
    "description": "When floods cut communications or smoke obscures a building, a responder needs to know where to look. I explored how a rescue drone could send live video to a command centre and flag people for a responder to inspect.",
    "summary": "A rescue-drone dashboard brings live video and person detection into one view.",
    "tags": [
      "Python",
      "OpenCV",
      "YOLOv8"
    ],
    "image": "project-images/vectra-therm.jpg",
    "alt": "Rescue dashboard showing aerial video and a thermal view of a flooded street",
    "demo": "",
    "github": "",
    "presentation": "project-docs/vectra-therm-presentation.pdf",
    "featured": true,
    "sections": [
      [
        "Video and detection",
        "The interface displays webcam and drone video, offers six visualization modes and highlights people detected by YOLOv8. The software stack includes Python, OpenCV, FastAPI and React."
      ],
      [
        "Flight architecture",
        "The hardware design pairs thermal sensing and LiDAR with onboard processing for navigation without GPS."
      ]
    ]
  },
  {
    "title": "SafeAir",
    "category": "Disaster response",
    "description": "A low-cost LPG leak detector for kitchens. A sensor circuit triggers an audible alert and ventilation without a microcontroller. The six-person team’s report puts the prototype cost at approximately ₹485.",
    "summary": "A low-cost LPG leak detector for kitchens.",
    "tags": [
      "MQ-2",
      "Comparator circuit"
    ],
    "image": "project-images/safeair.jpg",
    "alt": "Gas detector mounted beside a kitchen ventilation fan",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "NIDAR-X GHOSTGRID",
    "category": "Disaster response",
    "description": "I documented a GPS-independent indoor rescue drone architecture. The design combines a flight controller and onboard computing with LiDAR and depth sensing for room mapping and survivor localization.",
    "summary": "I documented a GPS-independent indoor rescue drone architecture.",
    "tags": [
      "LiDAR",
      "Depth sensing"
    ],
    "image": "project-images/ghostgrid.jpg",
    "alt": "Indoor rescue drone beside a tablet displaying a LiDAR room map",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "LoRa Mesh Network for Disaster Response",
    "category": "Disaster response",
    "description": "I explored a local radio network for rescue teams when cellular service fails. The design considers ground nodes, drone-assisted coverage and a MATLAB simulation.",
    "summary": "I explored a local radio network for rescue teams when cellular service fails.",
    "tags": [
      "LoRa",
      "MATLAB"
    ],
    "image": "project-images/lora.jpg",
    "alt": "Radio relay nodes and a tablet showing local network coverage",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "MovieNight AI",
    "category": "Software and AI",
    "description": "A group movie picker where people suggest films and vote on what to watch together.",
    "summary": "A group movie picker where people suggest films and vote on what to watch together.",
    "tags": [
      "ASP.NET Core",
      "MySQL"
    ],
    "image": "project-images/movienight.jpg",
    "alt": "MovieNight AI preview showing film choices for a group vote",
    "demo": "https://movienight.space/",
    "github": "https://github.com/AbhishekMamidisetti/MOVIENIGHT-AI",
    "presentation": ""
  },
  {
    "title": "Roamly",
    "category": "Software and AI",
    "description": "An AI travel planner that helps turn a destination and trip preferences into an itinerary.",
    "summary": "An AI travel planner that helps turn a destination and trip preferences into an itinerary.",
    "tags": [
      "AI",
      "Itinerary planning"
    ],
    "image": "project-images/roamly.jpg",
    "alt": "Roamly preview showing a travel itinerary",
    "demo": "https://roamly-travel-planner-blond.vercel.app/",
    "github": "",
    "presentation": ""
  },
  {
    "title": "AwaazNyaya",
    "category": "Software and AI",
    "description": "I built a voice-first tool for people who know what they want to report but need help writing a formal complaint. A user speaks in a familiar language, reviews the English draft and files it themselves.",
    "summary": "I built a voice-first tool for people who know what they want to report but need help writing a formal complaint.",
    "tags": [
      "Speech input",
      "Language translation"
    ],
    "image": "project-images/awaaznyaya.jpg",
    "alt": "Phone displaying a spoken complaint and an English petition draft",
    "demo": "https://awaaznyaya.aheadtune8.chatgpt.site/",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Smart Bharat",
    "category": "Software and AI",
    "description": "A civic information companion built with Next.js 14 and a server-side Anthropic integration. The interface supports English, Hindi and Telugu.",
    "summary": "A civic information companion built with Next.js 14 and a server-side Anthropic integration.",
    "tags": [
      "Next.js",
      "Anthropic API"
    ],
    "image": "project-images/smart-bharat.jpg",
    "alt": "Multilingual civic services dashboard on a laptop",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Bone Fracture Detection Using X-ray Images",
    "category": "Software and AI",
    "description": "I explored a MATLAB image-processing workflow for identifying possible fractures in X-rays. The work covers modelling and evaluation planning.",
    "summary": "I explored a MATLAB image-processing workflow for identifying possible fractures in X-rays.",
    "tags": [
      "MATLAB",
      "Image processing"
    ],
    "image": "project-images/xray.jpg",
    "alt": "Paired wrist X-rays with a candidate region highlighted",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Browser Storage Explorer Extension",
    "category": "Software and AI",
    "description": "I built a Chrome extension to search, filter and manage local storage, session storage and cookies, with storage size estimates. It uses JavaScript, HTML, CSS and Chrome Extension APIs.",
    "summary": "I built a Chrome extension to search, filter and manage local storage, session storage and cookies, with storage size estimates.",
    "tags": [
      "JavaScript",
      "Chrome APIs"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Collaborative Whiteboard Application",
    "category": "Software and AI",
    "description": "I built a responsive whiteboard with canvas-based rendering and drawing tools for collaboration.",
    "summary": "I built a responsive whiteboard with canvas-based rendering and drawing tools for collaboration.",
    "tags": [
      "Canvas",
      "Web development"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "AI-Powered Face Emotion Recognition System",
    "category": "Software and AI",
    "description": "I studied image preprocessing and machine learning classification for facial expression analysis and explored how the results could be displayed in an augmented reality interface.",
    "summary": "I studied image preprocessing and machine learning classification for facial expression analysis and explored how the results could be displayed in an augmented reality interface.",
    "tags": [
      "Image processing",
      "Machine learning"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "PRISM AI — Personal Intelligence System",
    "category": "Software and AI",
    "description": "I designed a digital twin and decision-support platform and explored AI agents, failure simulation and workflow automation with large language models.",
    "summary": "I designed a digital twin and decision-support platform and explored AI agents, failure simulation and workflow automation with large language models.",
    "tags": [
      "AI agents",
      "Language models"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Smart Attendance System Using Face Recognition",
    "category": "Software and AI",
    "description": "Studied OpenCV face recognition workflows and secure storage for attendance records.",
    "summary": "Studied OpenCV face recognition workflows and secure storage for attendance records.",
    "tags": [
      "OpenCV",
      "Face recognition"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Satellite Pass and Doppler Simulator",
    "category": "Embedded systems",
    "description": "I worked on the simulation interface for exploring satellite trajectories and Doppler shift. Plots compare signal-to-noise ratios under clear skies and in rain.",
    "summary": "I worked on the simulation interface for exploring satellite trajectories and Doppler shift.",
    "tags": [
      "MATLAB",
      "App Designer"
    ],
    "image": "project-images/satellite.jpg",
    "alt": "Ground track, Doppler curve and signal comparison on a simulator display",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Autonomous Vehicle Simulation",
    "category": "Embedded systems",
    "description": "I worked on requirements for an Indian-road driving environment, including how a simulated vehicle should handle obstacles and adapt its movement.",
    "summary": "I worked on requirements for an Indian-road driving environment, including how a simulated vehicle should handle obstacles and adapt its movement.",
    "tags": [
      "Simulation",
      "Obstacle detection"
    ],
    "image": "project-images/vehicle.jpg",
    "alt": "Simulated Indian road with obstacle markers and a driving path",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "AirMouse",
    "category": "Embedded systems",
    "description": "I outlined how hand movement could control an on-screen cursor and documented the component requirements for the AirMouse.",
    "summary": "I outlined how hand movement could control an on-screen cursor and documented the component requirements for the AirMouse.",
    "tags": [
      "Motion sensing",
      "Cursor control"
    ],
    "image": "project-images/airmouse.jpg",
    "alt": "Handheld motion controller selecting a file on a monitor",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "ESP8266 Wi-Fi Portal",
    "category": "Embedded systems",
    "description": "I explored a browser interface for an ESP8266 device, with the microcontroller serving a lightweight portal over Wi-Fi.",
    "summary": "I explored a browser interface for an ESP8266 device, with the microcontroller serving a lightweight portal over Wi-Fi.",
    "tags": [
      "ESP8266",
      "Wi-Fi"
    ],
    "image": "project-images/esp8266.jpg",
    "alt": "Microcontroller beside a phone displaying its local Wi-Fi portal",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "IoT-Based Smart Home Automation System",
    "category": "Embedded systems",
    "description": "Explored Arduino, sensors and wireless communication for mobile appliance control and energy-efficient automation.",
    "summary": "Explored Arduino, sensors and wireless communication for mobile appliance control and energy-efficient automation.",
    "tags": [
      "Arduino",
      "Wireless sensors"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "FPGA-Based Digital Clock Using Verilog",
    "category": "Embedded systems",
    "description": "Designed digital clock logic in Verilog and studied FPGA implementation, hardware verification and timing analysis.",
    "summary": "Designed digital clock logic in Verilog and studied FPGA implementation, hardware verification and timing analysis.",
    "tags": [
      "Verilog",
      "FPGA"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  },
  {
    "title": "Quantum Circuit Simulator",
    "category": "Embedded systems",
    "description": "Studied qubits, gates and algorithms and investigated simulation environments for quantum circuits.",
    "summary": "Studied qubits, gates and algorithms and investigated simulation environments for quantum circuits.",
    "tags": [
      "Qubits",
      "Quantum gates"
    ],
    "image": "",
    "alt": "",
    "demo": "",
    "github": "",
    "presentation": ""
  }
];

(() => {
  const prRoll = document.querySelector("#pr-roll");
  const prDialog = document.querySelector("#pr-dialog");
  const prReduced = matchMedia("(prefers-reduced-motion: reduce)");
  const prHover = matchMedia("(hover: hover)");
  let prOpener;

  function prElement(prTag, prClass, prText) {
    const prNode = document.createElement(prTag);
    if (prClass) prNode.className = prClass;
    if (prText) prNode.textContent = prText;
    return prNode;
  }

  function prLink(prLabel, prUrl, prClass) {
    const prAnchor = prElement("a", prClass, prLabel);
    prAnchor.href = prUrl;
    return prAnchor;
  }

  function prPicture(prItem) {
    if (!prItem.image) {
      const prTile = prElement("span", "pr-picture pr-monogram",
        prItem.title.split(/\s+/).slice(0, 2).map(prWord => prWord[0]).join(""));
      prTile.setAttribute("aria-hidden", "true");
      return prTile;
    }
    const prImage = prElement("img", "pr-picture");
    prImage.alt = prItem.alt || prItem.title;
    prImage.loading = "lazy";
    prImage.decoding = "async";
    prImage.src = prItem.image;
    return prImage;
  }

  function prTags(prItem) {
    const prList = prElement("div", "pr-tags");
    prItem.tags.forEach(prTag => prList.append(prElement("span", "", prTag)));
    return prList;
  }

  function prResources(prItem) {
    const prLinks = prElement("div", "pr-actions");
    for (const [prUrl, prLabel] of [[prItem.demo, "Live demo ↗"], [prItem.github, "GitHub ↗"], [prItem.presentation, "View project presentation (PDF)"]]) {
      if (!prUrl) continue;
      const prAnchor = prLink(prLabel, prUrl);
      prAnchor.target = "_blank";
      prAnchor.rel = "noopener";
      prLinks.append(prAnchor);
    }
    return prLinks;
  }

  function prOpen(prItem, prTrigger) {
    prOpener = prTrigger;
    const prTitle = prElement("h2", "", prItem.title);
    prTitle.id = "pr-title";
    const prBody = prElement("div", "pr-body");
    prBody.append(prElement("p", "pr-label", prItem.category), prTitle,
      prElement("p", "", prItem.description));
    for (const [prHeading, prText] of prItem.sections || []) {
      prBody.append(prElement("h3", "", prHeading), prElement("p", "", prText));
    }
    prBody.append(prTags(prItem), prResources(prItem));
    const prPictureBox = prItem.image ? prLink("", prItem.image) : prElement("div");
    prPictureBox.append(prPicture(prItem));
    document.querySelector("#pr-details").replaceChildren(prPictureBox, prBody);
    prDialog.showModal();
    prDialog.scrollTop = 0;
    prDialog.querySelector("button").focus({preventScroll:true});
  }

  // Native modal dialogs make the background inert and handle Escape.
  prDialog.querySelector(".pr-close").onclick = () => prDialog.close();
  prDialog.addEventListener("click", prEvent => {
    if (prEvent.target !== prDialog) return;
    const prRect = prDialog.getBoundingClientRect();
    if (prEvent.clientX < prRect.left || prEvent.clientX > prRect.right ||
        prEvent.clientY < prRect.top || prEvent.clientY > prRect.bottom) prDialog.close();
  });
  prDialog.addEventListener("keydown", prEvent => {
    if (prEvent.key !== "Tab") return;
    const prStops = [...prDialog.querySelectorAll("button, a[href]")];
    const prEnd = prEvent.shiftKey ? prStops[0] : prStops.at(-1);
    if (document.activeElement === prEnd) {
      prEvent.preventDefault();
      (prEvent.shiftKey ? prStops.at(-1) : prStops[0]).focus();
    }
  });
  prDialog.addEventListener("close", () => prOpener?.focus({preventScroll:true}));

  function prNumber(prIndex) { return String(prIndex + 1).padStart(2,"0"); }

  const prCategories = {"Disaster response":"rescue","Software and AI":"software","Embedded systems":"systems"};
  if (document.querySelector(".projects-main")) {
    prProjects.forEach((prItem, prIndex) => {
      const prCard = prElement("article", "project-feature");
      const prPhoto = prItem.image ? prLink("", prItem.image, "project-visual") : prElement("div");
      prPhoto.append(prPicture(prItem));
      const prBody = prElement("div", "project-copy");
      const prMeta = prElement("div", "catalog-meta");
      prMeta.append(prElement("b", "", prNumber(prIndex)), prItem.category);
      const prExplore = prLink("Explore project ↗", "#project-"+(prIndex+1), "catalog-link");
      prCard.id = "project-"+(prIndex+1);
      prExplore.setAttribute("aria-haspopup","dialog");
      prExplore.onclick = prEvent => { prEvent.preventDefault(); prOpen(prItem, prExplore); };
      if (prItem.featured) prBody.append(prElement("small","kicker","Featured project"));
      prBody.append(prMeta,prElement("h3","",prItem.title),prElement("p","",prItem.summary || prItem.description),prTags(prItem));
      if (prItem.demo || prItem.presentation) {
        prBody.append(prElement("small","",prItem.demo ? "Live demo available" : "Presentation available"));
      }
      prBody.append(prExplore);
      prCard.append(prPhoto,prBody);
      document.querySelector("#"+prCategories[prItem.category]+" .project-gallery").append(prCard);
    });
  }

  const orbitMap = document.querySelector(".orbit-map");
  if (orbitMap && prProjects.length) {
    const planets = orbitMap.querySelector(".orbit-planets");
    const range = orbitMap.querySelector(".orbit-range");
    const pageSize = 10;
    const pages = Math.ceil(prProjects.length / pageSize);
    let page = 0;

    const revolutionMs = 18000;
    let progress = 0;
    let radiusX = 0, radiusY = 0;
    let visible = false, frame = 0, previous = 0;
    function positionPlanets() {
      const nodes = planets.children;
      for (let i = 0; i < nodes.length; i++) {
        const angle = 2 * Math.PI * (.1 + progress + i / nodes.length);
        nodes[i].style.setProperty("--dx", (radiusX * Math.cos(angle)).toFixed(2) + "px");
        nodes[i].style.setProperty("--dy", (radiusY * Math.sin(angle)).toFixed(2) + "px");
      }
    }
    function revolve(now) {
      progress += Math.min(now - previous, 64) / revolutionMs;
      if (progress >= 1) {
        progress %= 1;
        if (pages > 1) {
          page = (page + 1) % pages;
          renderPlanets();
        }
      }
      previous = now;
      positionPlanets();
      frame = requestAnimationFrame(revolve);
    }
    function syncOrbit() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || prReduced.matches || prDialog.open ||
          (prHover.matches && orbitMap.matches(":hover")) ||
          planets.querySelector(":focus-visible")) return;
      previous = performance.now();
      frame = requestAnimationFrame(revolve);
    }
    new ResizeObserver(([entry]) => {
      radiusX = entry.contentRect.width * .37;
      radiusY = entry.contentRect.height * .36;
      positionPlanets();
    }).observe(planets);
    for (const event of ["pointerenter","pointerleave","focusin","focusout"]) {
      orbitMap.addEventListener(event, () => queueMicrotask(syncOrbit));
    }
    prDialog.addEventListener("close",syncOrbit);
    document.addEventListener("visibilitychange",syncOrbit);
    prReduced.addEventListener("change",syncOrbit);

    function renderPlanets() {
      const start = page * pageSize;
      const count = Math.min(pageSize, prProjects.length);
      const items = Array.from({ length: count }, (_, index) =>
        prProjects[(start + index) % prProjects.length]
      );
      planets.replaceChildren();
      items.forEach(project => {
        const planet = prElement("button", "orbit-planet");
        planet.type = "button";
        planet.title = project.title;
        planet.setAttribute("aria-label", "Explore " + project.title);
        planet.setAttribute("aria-haspopup", "dialog");
        const globe = prElement("span", "orbit-globe");
        globe.append(prPicture(project));
        planet.append(globe, prElement("span", "orbit-name", project.title));
        planet.onclick = () => prOpen(project, planet);
        planets.append(planet);
      });
      positionPlanets();
      const end = (start + count - 1) % prProjects.length;
      range.textContent = prNumber(start) + "–" + prNumber(end) + " / " + prProjects.length;
    }

    orbitMap.querySelectorAll("[data-step]").forEach(control => {
      control.hidden = pages < 2;
      control.onclick = () => {
        page = (page + Number(control.dataset.step) + pages) % pages;
        progress = 0;
        renderPlanets();
      };
    });
    renderPlanets();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncOrbit();
    }).observe(orbitMap);
  }

  if (!prRoll) return;
  const prRows = document.querySelector("#pr-rows");
  const prToggle = document.querySelector("#pr-mode");
  const prTracks = [];
  const prSpeeds = [32, 24]; // CSS pixels per second, first and second strip.
  let prGrid = false;
  let prVisible = false;
  let prFrame = 0;
  let prPrevious = 0;
  let prBoost = 0;
  let prScrollY = scrollY;
  let prScrollTime = performance.now();

  function prCard(prItem, prIndex) {
    const prButton = prElement("button", "pr-card");
    prButton.type = "button";
    prButton.setAttribute("aria-haspopup","dialog");
    prButton.setAttribute("aria-label","Explore "+prItem.title);
    prButton.append(prPicture(prItem), prElement("span","pr-meta",prNumber(prIndex)+" / "+prItem.category),
      prElement("strong","",prItem.title),prElement("span","pr-summary",prItem.summary || prItem.description),prTags(prItem));
    prButton.onclick = () => prOpen(prItem,prButton);
    return prButton;
  }

  for (const prLane of [0,1]) {
    const prRow = prElement("div","pr-row");
    const prTrack = prElement("div","pr-track");
    const prGroup = prElement("div","pr-group");
    prProjects.forEach((prItem,prIndex) => {
      if (prIndex % 2 === prLane) prGroup.append(prCard(prItem,prIndex));
    });
    if (!prGroup.children.length) continue;
    prTrack.append(prGroup);
    prRow.append(prTrack);
    prRows.append(prRow);
    prTracks.push({prLane,prRow,prTrack,prGroup,prWidth:0,prPhase:0,prFactor:1});
  }

  function prMeasure() {
    if (prRoll.classList.contains("pr-grid")) return;
    for (const prState of prTracks) {
      const {prRow,prTrack,prGroup} = prState;
      // Computed width measures the strip before the rotation/perspective transform.
      prState.prWidth = parseFloat(getComputedStyle(prGroup).width);
      if (!prState.prWidth) continue;
      const prCopies = 1 + Math.ceil(prRow.offsetWidth / prState.prWidth);
      while (prTrack.children.length < prCopies) {
        const prCopy = prElement("div","pr-group");
        prCopy.setAttribute("aria-hidden","true");
        prProjects.forEach((prItem,prIndex) => {
          if (prIndex % 2 !== prState.prLane) return;
          const prClone = prCard(prItem,prIndex);
          prClone.tabIndex = -1;
          prCopy.append(prClone);
        });
        prTrack.append(prCopy);
      }
      while (prTrack.children.length > prCopies) prTrack.lastElementChild.remove();
    }
  }

  function prAnimate(prTime) {
    const prDt = Math.min((prTime - prPrevious)/1000,.05);
    prPrevious = prTime;
    prBoost *= Math.exp(-3 * prDt);
    for (const prState of prTracks) {
      const {prLane,prRow,prTrack,prWidth} = prState;
      if (!prWidth) continue;
      const prTarget = prHover.matches && prRow.matches(":hover") ? .05 : 1;
      prState.prFactor += (prTarget-prState.prFactor)*(1-Math.exp(-5*prDt));
      if (!prDialog.open) prState.prPhase = (prState.prPhase + prDt*prSpeeds[prLane]*(1+prBoost)*prState.prFactor) % prWidth;
      const prX = prLane === 0 ? prState.prPhase-prWidth : -prState.prPhase;
      prTrack.style.transform = "translate3d("+prX+"px,0,0)";
    }
    prFrame = requestAnimationFrame(prAnimate);
  }

  function prSync() {
    cancelAnimationFrame(prFrame);
    const prStatic = prGrid || prReduced.matches;
    prRoll.classList.toggle("pr-grid",prStatic);
    prToggle.hidden = prReduced.matches;
    prToggle.textContent = prGrid ? "Resume project roll" : "Browse as grid";
    prToggle.setAttribute("aria-pressed",String(prStatic));
    const prRun = prVisible && !prStatic && !document.hidden;
    prRoll.classList.toggle("pr-active",prRun);
    if (!prRun) return;
    prMeasure();
    prPrevious = performance.now();
    prFrame = requestAnimationFrame(prAnimate);
  }

  prToggle.onclick = () => { prGrid = !prGrid; prSync(); };
  prRows.addEventListener("focusin", prEvent => {
    if (prEvent.target.matches(":focus-visible") && !prDialog.open && !prGrid && !prReduced.matches &&
        !prEvent.target.closest("[aria-hidden]")) {
      prGrid = true;
      prSync();
      prEvent.target.scrollIntoView({block:"nearest"});
    }
  });
  new IntersectionObserver(([prEntry]) => {
    prVisible = prEntry.isIntersecting;
    prSync();
  }).observe(prRoll);
  new ResizeObserver(prMeasure).observe(prRoll);
  prReduced.addEventListener("change",prSync);
  document.addEventListener("visibilitychange",prSync);
  window.addEventListener("scroll", () => {
    const prNow = performance.now();
    if (prVisible && !prReduced.matches && !prGrid) {
      prBoost = Math.min(5, Math.abs(scrollY-prScrollY)/Math.max(12,prNow-prScrollTime));
      prRoll.style.setProperty("--pr-offset",Math.max(-22,Math.min(22,-prRoll.getBoundingClientRect().top*.035))+"px");
    }
    prScrollY = scrollY;
    prScrollTime = prNow;
  }, {passive:true});
  prSync();
})();

(() => {
  const progress = document.querySelector(".reading-progress");
  const bar = document.querySelector(".site-bar");
  function update() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX("+Math.max(0,Math.min(1,scrollY/(distance || 1)))+")";
    bar.classList.toggle("condensed",scrollY > 32);
  }
  update();
  addEventListener("scroll",update,{passive:true});
  new ResizeObserver(update).observe(document.body);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const reveal = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry,i) => {
      entry.target.style.setProperty("--delay",(i%4)*80+"ms");
      entry.target.classList.add("revealed");
      reveal.unobserve(entry.target);
    });
  });
  document.querySelectorAll("article > h2,.project-feature,.strength,.contact-panel,#resume section,.certificate-list li")
    .forEach(item => reveal.observe(item));

  for (const button of document.querySelectorAll(".pill")) {
    button.addEventListener("pointermove", event => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      const rect = button.getBoundingClientRect();
      button.style.transform = "translate("+((event.clientX-rect.left-rect.width/2)*.07)+"px,"+
        ((event.clientY-rect.top-rect.height/2)*.12)+"px)";
    });
    button.addEventListener("pointerleave", () => button.style.removeProperty("transform"));
  }
})();

(() => {
  const sections = [...document.querySelectorAll("#about, #resume, #skills, #awards")];
  if (!sections.length) return;

  const rail = document.createElement("nav");
  rail.className = "section-rail";
  rail.setAttribute("aria-label", "Section index");
  const entries = sections.map(section => {
    const title = section.querySelector("h2");
    const link = document.createElement("a");
    link.href = "#" + section.id;
    link.textContent = title.textContent;
    rail.append(link);
    section.classList.add("scroll-section");
    return {section, title, link};
  });
  document.body.append(rail);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = value => Math.max(0, Math.min(1, value));
  let pending = false;

  function updateSections() {
    pending = false;
    const height = innerHeight;
    const layouts = entries.map(entry => {
      const {top, bottom} = entry.section.getBoundingClientRect();
      return {...entry, top, bottom, titleLeft: entry.title.offsetLeft,
        linkLeft: entry.link.getBoundingClientRect().left};
    });
    const current = layouts.find(entry => entry.top <= height * .48 && entry.bottom > height * .48);
    for (const entry of layouts) {
      const {section, top, bottom, titleLeft, linkLeft, link} = entry;
      const enter = clamp((height * .91 - top) / (height * .53));
      const exit = clamp((bottom - height * .15) / (height * .37));
      const eased = enter * enter * (3 - 2 * enter);
      section.style.setProperty("--section-travel", Math.max(0, linkLeft - titleLeft) * (1 - eased) + "px");
      section.style.setProperty("--section-title-opacity", eased);
      section.style.setProperty("--section-content-opacity", Math.max(.12, Math.min(enter, exit)));
      section.style.setProperty("--section-lift", (1 - enter) * 26 - (1 - exit) * 18 + "px");
      if (entry === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateSections);
  }

  addEventListener("scroll", schedule, {passive:true});
  addEventListener("resize", schedule, {passive:true});
  reduced.addEventListener("change", schedule);
  schedule();
})();
