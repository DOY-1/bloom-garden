document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // BLOOM — A LITTLE GARDEN
    // Complete JavaScript with Planting Animation
    // ==========================================

    // ---------- ELEMENTS ----------
    const introScreen = document.getElementById("introScreen");
    const gardenScreen = document.getElementById("gardenScreen");
    const enterGarden = document.getElementById("enterGarden");

    const garden = document.getElementById("garden");
    const plantZone = document.getElementById("plantZone");
    const flowerLayer = document.getElementById("flowerLayer");
    const butterflyLayer = document.getElementById("butterflyLayer");
    const weatherLayer = document.getElementById("weatherLayer");

    const countNumber = document.getElementById("countNumber");
    const clearBtn = document.getElementById("clearBtn");
    const undoBtn = document.getElementById("undoBtn");

    const musicBtn = document.getElementById("musicBtn");
    const timeBtn = document.getElementById("timeBtn");
    const weatherBtn = document.getElementById("weatherBtn");

    const tapHint = document.getElementById("tapHint");
    const toast = document.getElementById("toast");

    const milestoneModal = document.getElementById("milestoneModal");
    const milestoneClose = document.getElementById("milestoneClose");
    const milestoneAction = document.getElementById("milestoneAction");

    // ---------- GARDEN SETTINGS ----------
    const STORAGE_KEY = "bloomGardenUpgraded";

    const flowerTypes = {
        tulip: {
            name: "Tulip",
            emoji: "🌷"
        },
        daisy: {
            name: "Daisy",
            emoji: "🌼"
        },
        sunflower: {
            name: "Sunflower",
            emoji: "🌻"
        },
        rose: {
            name: "Rose",
            emoji: "🌹"
        }
    };

    let selectedFlower = "tulip";
    let flowers = [];
    let history = [];

    let isNight = false;
    let weatherMode = "clear";

    let musicPlaying = false;
    let audioContext = null;
    let masterGain = null;
    let melodyTimer = null;
    let melodyIndex = 0;

    let toastTimer = null;

    // ==========================================
    // PLANTING ANIMATION STYLES
    // These styles are added automatically.
    // ==========================================

    const animationStyles = document.createElement("style");

    animationStyles.textContent = `
        .flower {
            position: absolute;
            transform-origin: bottom center;
            cursor: pointer;
            user-select: none;
            -webkit-user-select: none;
            animation: bloomGrow 1.15s cubic-bezier(.2,.8,.3,1) both;
            will-change: transform, opacity;
        }

        @keyframes bloomGrow {
            0% {
                transform: translateY(30px) scale(0);
                opacity: 0;
            }

            45% {
                transform: translateY(8px) scale(.65);
                opacity: 1;
            }

            70% {
                transform: translateY(-4px) scale(1.12);
            }

            85% {
                transform: translateY(2px) scale(.96);
            }

            100% {
                transform: translateY(0) scale(1);
                opacity: 1;
            }
        }

        .flower.bloomed {
            animation: flowerSway 3.5s ease-in-out infinite;
            transform-origin: bottom center;
        }

        @keyframes flowerSway {
            0%, 100% {
                transform: rotate(-3deg);
            }

            50% {
                transform: rotate(3deg);
            }
        }

        .flower:active {
            filter: brightness(1.1);
        }

        .plant-seed {
            position: absolute;
            width: 9px;
            height: 13px;
            border-radius: 50%;
            background: #8b5e3c;
            transform: translate(-50%, -50%) rotate(35deg);
            z-index: 20;
            pointer-events: none;
            animation: seedPop .4s ease-out both;
        }

        @keyframes seedPop {
            0% {
                transform: translate(-50%, -50%) scale(0);
                opacity: 0;
            }

            70% {
                transform: translate(-50%, -50%) scale(1.3);
                opacity: 1;
            }

            100% {
                transform: translate(-50%, -50%) scale(1);
                opacity: 1;
            }
        }

        .plant-sparkle {
            position: absolute;
            z-index: 25;
            pointer-events: none;
            font-size: 17px;
            animation: plantSparkleFloat 1.3s ease-out forwards;
        }

        @keyframes plantSparkleFloat {
            0% {
                transform: translateY(0) scale(0);
                opacity: 0;
            }

            30% {
                transform: translateY(-12px) scale(1.2);
                opacity: 1;
            }

            100% {
                transform: translateY(-45px) scale(.3);
                opacity: 0;
            }
        }

        .flower-pop {
            position: absolute;
            z-index: 30;
            pointer-events: none;
            font-size: 20px;
            animation: flowerPop 1s ease-out forwards;
        }

        @keyframes flowerPop {
            0% {
                transform: translateY(0) scale(.2);
                opacity: 0;
            }

            35% {
                transform: translateY(-15px) scale(1.2);
                opacity: 1;
            }

            100% {
                transform: translateY(-45px) scale(.7);
                opacity: 0;
            }
        }

        .butterfly {
            position: absolute;
            pointer-events: none;
            z-index: 15;
            animation: butterflyFly 12s linear infinite;
        }

        @keyframes butterflyFly {
            0% {
                transform: translate(0, 0) rotate(0deg);
            }

            25% {
                transform: translate(80px, -35px) rotate(12deg);
            }

            50% {
                transform: translate(160px, 10px) rotate(-10deg);
            }

            75% {
                transform: translate(70px, -25px) rotate(8deg);
            }

            100% {
                transform: translate(0, 0) rotate(0deg);
            }
        }

        .raindrop {
            position: absolute;
            top: -30px;
            width: 2px;
            height: 18px;
            background: rgba(190, 220, 255, .8);
            border-radius: 3px;
            animation: rainFall 1s linear infinite;
            pointer-events: none;
        }

        @keyframes rainFall {
            to {
                transform: translateY(110vh);
            }
        }

        .petal-fall {
            position: absolute;
            top: -30px;
            pointer-events: none;
            animation: petalFall 7s linear infinite;
        }

        @keyframes petalFall {
            0% {
                transform: translateY(0) rotate(0deg);
            }

            50% {
                transform: translateY(50vh) translateX(35px) rotate(180deg);
            }

            100% {
                transform: translateY(110vh) translateX(-25px) rotate(360deg);
            }
        }

        .sparkle {
            position: absolute;
            pointer-events: none;
            animation: sparkleTwinkle 1.5s ease-in-out infinite alternate;
        }

        @keyframes sparkleTwinkle {
            from {
                opacity: .3;
                transform: scale(.7);
            }

            to {
                opacity: 1;
                transform: scale(1.2);
            }
        }

        .garden-night {
            filter: brightness(.78) saturate(.85);
        }

        .garden-night .flower {
            filter: brightness(1.1);
        }

        @media (prefers-reduced-motion: reduce) {
            .flower,
            .flower.bloomed,
            .plant-seed,
            .plant-sparkle,
            .flower-pop,
            .butterfly,
            .raindrop,
            .petal-fall,
            .sparkle {
                animation-duration: .01ms !important;
                animation-iteration-count: 1 !important;
            }
        }
    `;

    document.head.appendChild(animationStyles);


    // ==========================================
    // INITIALIZE GARDEN
    // ==========================================

    function initializeGarden() {
        if (flowerLayer && getComputedStyle(flowerLayer).position === "static") {
            flowerLayer.style.position = "absolute";
        }

        if (plantZone && getComputedStyle(plantZone).position === "static") {
            plantZone.style.position = "relative";
        }

        loadGarden();
        updateFlowerCount();
        startButterflies();
        applyTimeMode();
        applyWeather();

        // Default selected flower
        const firstChoice = document.querySelector(".flower-choice");

        if (firstChoice) {
            selectFlower(firstChoice);
        }
    }


    // ==========================================
    // ENTER GARDEN
    // ==========================================

    if (enterGarden) {
        enterGarden.addEventListener("click", () => {
            if (introScreen) {
                introScreen.classList.add("hidden");
                introScreen.style.display = "none";
            }

            if (gardenScreen) {
                gardenScreen.classList.remove("hidden");
                gardenScreen.style.display = "";
            }

            loadGarden();
            showToast("Welcome to your little garden! 🌷");
        });
    }


    // ==========================================
    // SELECT FLOWER
    // ==========================================

    document.querySelectorAll(".flower-choice").forEach(choice => {
        choice.addEventListener("click", () => {
            selectFlower(choice);
        });
    });

    function selectFlower(choice) {
        const type = choice.dataset.flower ||
            choice.dataset.type ||
            choice.dataset.value;

        if (type && flowerTypes[type]) {
            selectedFlower = type;
        }

        document.querySelectorAll(".flower-choice").forEach(item => {
            item.classList.remove("selected", "active");
            item.setAttribute("aria-pressed", "false");
        });

        choice.classList.add("selected");
        choice.setAttribute("aria-pressed", "true");

        showToast(`${flowerTypes[selectedFlower].name} selected 🌱`);
    }


    // ==========================================
    // PLANT FLOWER ON CLICK
    // ==========================================

    if (plantZone) {
        plantZone.addEventListener("click", event => {
            // Don't plant when clicking an existing flower.
            if (event.target.closest(".flower")) {
                return;
            }

            // Don't plant when clicking a button.
            if (event.target.closest("button")) {
                return;
            }

            const rect = plantZone.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            plantFlower(x, y);
        });
    }

    // Also allow planting directly on the garden background.
    // Clicks inside plantZone are handled above and won't duplicate.
    if (garden) {
        garden.addEventListener("click", event => {
            if (event.target !== garden &&
                !event.target.classList.contains("distant-hills")) {
                return;
            }

            if (!plantZone) return;

            // Only plant when the click is within the grass strip.
            const rect = plantZone.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            if (y < 0 || y > rect.height || x < 0 || x > rect.width) {
                return;
            }

            plantFlower(x, y);
        });
    }


    // ==========================================
    // PLANT FLOWER
    // ==========================================

    function plantFlower(x, y) {
    if (!plantZone || !flowerLayer) return;

    // x/y are relative to the grass strip (plantZone).
    const rect = plantZone.getBoundingClientRect();

    // Keep flowers inside the grass strip.
    const cx = Math.max(0, Math.min(x, rect.width));
    const cy = Math.max(0, Math.min(y, rect.height));

    const flower = {
        id: createId(),
        type: selectedFlower,
        x: (cx / rect.width) * 100,
        y: (cy / rect.height) * 100,
        plantedAt: Date.now()
    };

    flowers.push(flower);

    renderFlowers();
    saveGarden();
    updateFlowerCount();

    if (flowers.length === 10 && !milestoneShown) {
        milestoneShown = true;
        showMilestone();
    }

    showSeedAnimation(cx, cy);

    setTimeout(() => {
        showPlantSparkles(cx, cy);
    }, 250);

    createSparkle(cx, cy);

    showToast(`${flowerTypes[flower.type].name} planted! 🌷`);
}
    // ==========================================
    // RENDER FLOWERS
    // ==========================================

    function renderFlowers() {
        if (!flowerLayer || !plantZone) return;

        flowerLayer.innerHTML = "";

        flowers.forEach(flower => {
            const element = document.createElement("div");

            element.className = `flower flower-type-${flower.type}`;
            element.dataset.id = flower.id;

            const flowerInfo = flowerTypes[flower.type] || flowerTypes.tulip;

            element.textContent = flowerInfo.emoji;
            element.setAttribute("role", "button");
            element.setAttribute("tabindex", "0");
            element.setAttribute(
                "aria-label",
                `${flowerInfo.name}. Click to remove.`
            );

            // flower.x/y are relative to the grass strip (plantZone).
            // Map them onto the full garden (flowerLayer) using real geometry.
            const gardenRect = garden.getBoundingClientRect();
            const zoneRect = plantZone.getBoundingClientRect();

            // Fall back to the CSS grass position if the garden isn't laid out yet.
            const gardenWidth = gardenRect.width || 1;
            const gardenHeight = gardenRect.height || 1;
            const grassLeftPct = gardenRect.width
                ? ((zoneRect.left - gardenRect.left) / gardenRect.width) * 100
                : 0;
            const grassTopPct = gardenRect.height
                ? ((zoneRect.top - gardenRect.top) / gardenRect.height) * 100
                : 62;
            const grassWidthPct = gardenRect.width
                ? (zoneRect.width / gardenRect.width) * 100
                : 100;
            const grassHeightPct = gardenRect.height
                ? (zoneRect.height / gardenRect.height) * 100
                : 38;

            const gardenLeftPct =
                grassLeftPct + (flower.x / 100) * grassWidthPct;
            const gardenTopPct =
                grassTopPct + (flower.y / 100) * grassHeightPct;

            element.style.left = `${gardenLeftPct}%`;
            element.style.top = `${gardenTopPct}%`;
            element.style.fontSize = "clamp(25px, 3vw, 43px)";
            element.style.lineHeight = "1";
            element.style.transform = "translate(-50%, -100%)";

            element.addEventListener("click", event => {
                event.stopPropagation();
                removeFlower(flower.id);
            });

            element.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    removeFlower(flower.id);
                }
            });

            flowerLayer.appendChild(element);

            // Begin gentle swaying after blooming.
            setTimeout(() => {
                if (element.isConnected) {
                    element.classList.add("bloomed");
                }
            }, 1200);
        });
    }


    // ==========================================
    // SEED ANIMATION
    // ==========================================

    function showSeedAnimation(x, y) {
        if (!plantZone) return;

        const seed = document.createElement("div");

        seed.className = "plant-seed";
        seed.style.left = `${x}px`;
        seed.style.top = `${y}px`;

        plantZone.appendChild(seed);

        setTimeout(() => {
            seed.remove();
        }, 450);
    }


    // ==========================================
    // SPARKLES WHEN PLANTING
    // ==========================================

    function showPlantSparkles(x, y) {
        if (!plantZone) return;

        const symbols = ["✨", "✦", "✧", "🌟"];

        for (let i = 0; i < 5; i++) {
            const sparkle = document.createElement("span");

            sparkle.className = "plant-sparkle";
            sparkle.textContent =
                symbols[Math.floor(Math.random() * symbols.length)];

            sparkle.style.left =
                `${x + (Math.random() * 50 - 25)}px`;

            sparkle.style.top =
                `${y + (Math.random() * 30 - 15)}px`;

            sparkle.style.animationDelay = `${Math.random() * 0.2}s`;

            plantZone.appendChild(sparkle);

            setTimeout(() => {
                sparkle.remove();
            }, 1600);
        }
    }


    // ==========================================
    // EXTRA SPARKLE EFFECT
    // ==========================================

    function createSparkle(x, y) {
        if (!plantZone) return;

        const sparkle = document.createElement("span");

        sparkle.className = "flower-pop";
        sparkle.textContent = "✨";
        sparkle.style.left = `${x}px`;
        sparkle.style.top = `${y - 15}px`;

        plantZone.appendChild(sparkle);

        setTimeout(() => {
            sparkle.remove();
        }, 1100);
    }


    // ==========================================
    // REMOVE ONE FLOWER
    // ==========================================

    function removeFlower(id) {
        const index = flowers.findIndex(flower => flower.id === id);

        if (index === -1) return;

        history.push(JSON.parse(JSON.stringify(flowers)));

        if (history.length > 20) {
            history.shift();
        }

        flowers.splice(index, 1);

        renderFlowers();
        saveGarden();
        updateFlowerCount();

        showToast("Flower removed 🌿");
    }


    // ==========================================
    // UNDO LAST ACTION
    // ==========================================

    if (undoBtn) {
        undoBtn.addEventListener("click", undoFlower);
    }

    function undoFlower() {
        if (history.length === 0) {
            showToast("Nothing to undo!");
            return;
        }

        flowers = history.pop();

        renderFlowers();
        saveGarden();
        updateFlowerCount();

        showToast("Last action undone ↩️");
    }


    // ==========================================
    // CLEAR THE GARDEN
    // ==========================================

    if (clearBtn) {
        clearBtn.addEventListener("click", clearGarden);
    }

    function clearGarden() {
        if (flowers.length === 0) {
            showToast("Your garden is already empty!");
            return;
        }

        history.push(JSON.parse(JSON.stringify(flowers)));

        if (history.length > 20) {
            history.shift();
        }

        flowers = [];

        milestoneShown = false;

        renderFlowers();
        saveGarden();
        updateFlowerCount();

        showToast("Your garden is ready for new flowers 🌱");
    }


    // ==========================================
    // UPDATE FLOWER COUNTER
    // ==========================================

    function updateFlowerCount() {
        if (countNumber) {
            countNumber.textContent = flowers.length;
        }
    }


    // ==========================================
    // 10-FLOWER MILESTONE
    // ==========================================

    let milestoneShown = false;

    function showMilestone() {
        if (!milestoneModal) return;

        milestoneModal.classList.remove("hidden");

        if (milestoneClose) milestoneClose.focus();
    }

    function hideMilestone() {
        if (!milestoneModal) return;

        milestoneModal.classList.add("hidden");
    }

    if (milestoneClose) {
        milestoneClose.addEventListener("click", hideMilestone);
    }

    if (milestoneAction) {
        milestoneAction.addEventListener("click", hideMilestone);
    }

    if (milestoneModal) {
        milestoneModal.addEventListener("click", event => {
            if (event.target.dataset.close === "milestoneModal") {
                hideMilestone();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" &&
            milestoneModal &&
            !milestoneModal.classList.contains("hidden")) {
            hideMilestone();
        }
    });


    // ==========================================
    // SAVE GARDEN
    // ==========================================

    function saveGarden() {
        try {
            const gardenData = {
                flowers: flowers,
                selectedFlower: selectedFlower,
                isNight: isNight,
                weatherMode: weatherMode
            };

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(gardenData)
            );
        } catch (error) {
            console.error("Could not save garden:", error);
        }
    }


    // ==========================================
    // LOAD SAVED GARDEN
    // ==========================================

    function loadGarden() {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY);

            if (!savedData) {
                flowers = [];
                renderFlowers();
                updateFlowerCount();
                return;
            }

            const data = JSON.parse(savedData);

            flowers = Array.isArray(data.flowers)
                ? data.flowers
                : [];

            if (data.selectedFlower &&
                flowerTypes[data.selectedFlower]) {
                selectedFlower = data.selectedFlower;
            }

            if (typeof data.isNight === "boolean") {
                isNight = data.isNight;
            }

            if (data.weatherMode) {
                weatherMode = data.weatherMode;
            }

            renderFlowers();
            updateFlowerCount();
            updateSelectedFlower();
            applyTimeMode();
            applyWeather();

        } catch (error) {
            console.error("Could not load garden:", error);

            flowers = [];
            renderFlowers();
            updateFlowerCount();
        }
    }


    // ==========================================
    // UPDATE SELECTED FLOWER BUTTON
    // ==========================================

    function updateSelectedFlower() {
        document.querySelectorAll(".flower-choice").forEach(choice => {
            const type = choice.dataset.flower ||
                choice.dataset.type ||
                choice.dataset.value;

            const selected = type === selectedFlower;

            choice.classList.toggle("selected", selected);
            choice.classList.toggle("active", selected);
            choice.setAttribute(
                "aria-pressed",
                selected ? "true" : "false"
            );
        });
    }


    // ==========================================
    // BACKGROUND MUSIC
    // Uses Web Audio API; no music file required.
    // ==========================================

    if (musicBtn) {
        musicBtn.addEventListener("click", toggleMusic);
    }

    async function toggleMusic() {
        try {
            if (musicPlaying) {
                stopMusic();
                return;
            }

            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) {
                showToast("Your browser does not support background music.");
                return;
            }

            if (!audioContext) {
                audioContext = new AudioContextClass();

                masterGain = audioContext.createGain();
                masterGain.gain.value = 0.12;
                masterGain.connect(audioContext.destination);
            }

            if (audioContext.state === "suspended") {
                await audioContext.resume();
            }

            musicPlaying = true;
            melodyIndex = 0;

            updateMusicButton();
            playNextNote();

            showToast("Garden music is playing 🎵");

        } catch (error) {
            console.error("Could not start music:", error);
            showToast("Could not start music. Please try again.");
        }
    }


    function stopMusic() {
        musicPlaying = false;

        if (melodyTimer) {
            clearTimeout(melodyTimer);
            melodyTimer = null;
        }

        if (masterGain && audioContext) {
            try {
                masterGain.gain.cancelScheduledValues(
                    audioContext.currentTime
                );

                masterGain.gain.setTargetAtTime(
                    0.0001,
                    audioContext.currentTime,
                    0.08
                );
            } catch (error) {
                console.warn("Could not fade out music:", error);
            }
        }

        updateMusicButton();
        showToast("Garden music paused 🔇");
    }


    function updateMusicButton() {
        if (!musicBtn) return;

        musicBtn.textContent = musicPlaying
            ? "🔊 Music On"
            : "🎵 Music Off";

        musicBtn.setAttribute(
            "aria-pressed",
            musicPlaying ? "true" : "false"
        );
    }


    // Soft, relaxing melody.
    function playNextNote() {
        if (!musicPlaying || !audioContext || !masterGain) {
            return;
        }

        const melody = [
            523.25, 659.25, 783.99, 659.25,
            587.33, 698.46, 880.00, 698.46,
            523.25, 659.25, 783.99, 1046.50,
            880.00, 783.99, 659.25, 587.33
        ];

        const frequency = melody[melodyIndex % melody.length];

        playNote(frequency, 0.45);

        melodyIndex++;

        melodyTimer = setTimeout(() => {
            playNextNote();
        }, 550);
    }


    function playNote(frequency, duration = 0.4) {
        if (!audioContext || !masterGain) return;

        const oscillator = audioContext.createOscillator();
        const noteGain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        noteGain.gain.setValueAtTime(
            0.0001,
            audioContext.currentTime
        );

        noteGain.gain.exponentialRampToValueAtTime(
            0.35,
            audioContext.currentTime + 0.06
        );

        noteGain.gain.exponentialRampToValueAtTime(
            0.0001,
            audioContext.currentTime + duration
        );

        oscillator.connect(noteGain);
        noteGain.connect(masterGain);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration + 0.05);
    }


    // ==========================================
    // DAY / NIGHT MODE
    // ==========================================

    if (timeBtn) {
        timeBtn.addEventListener("click", toggleTimeMode);
    }

    function toggleTimeMode() {
        isNight = !isNight;

        applyTimeMode();
        saveGarden();

        showToast(
            isNight
                ? "Good evening, little garden 🌙"
                : "Good morning, little garden ☀️"
        );
    }


    function applyTimeMode() {
        if (garden) {
            garden.classList.toggle("garden-night", isNight);
        }

        if (gardenScreen) {
            gardenScreen.classList.toggle("night-mode", isNight);
        }

        document.body.classList.toggle("night-mode", isNight);

        if (timeBtn) {
            timeBtn.textContent = isNight
                ? "🌙 Night"
                : "☀️ Day";

            timeBtn.setAttribute(
                "aria-pressed",
                isNight ? "true" : "false"
            );
        }
    }


    // ==========================================
    // WEATHER EFFECTS
    // Clear -> Rain -> Falling Petals
    // ==========================================

    if (weatherBtn) {
        weatherBtn.addEventListener("click", cycleWeather);
    }


    function cycleWeather() {
        const modes = ["clear", "rain", "petals"];

        const currentIndex = modes.indexOf(weatherMode);

        weatherMode = modes[(currentIndex + 1) % modes.length];

        applyWeather();
        saveGarden();

        const messages = {
            clear: "The sky is clear! ☀️",
            rain: "A little garden rain 🌧️",
            petals: "Petals are falling 🌸"
        };

        showToast(messages[weatherMode]);
    }


    function applyWeather() {
        if (!weatherLayer) return;

        weatherLayer.innerHTML = "";

        if (weatherMode === "clear") {
            weatherLayer.style.pointerEvents = "none";

            if (weatherBtn) {
                weatherBtn.textContent = "☀️ Weather";
            }

            return;
        }

        if (weatherMode === "rain") {
            createRain();

            if (weatherBtn) {
                weatherBtn.textContent = "🌧️ Rain";
            }

            return;
        }

        if (weatherMode === "petals") {
            createFallingPetals();

            if (weatherBtn) {
                weatherBtn.textContent = "🌸 Petals";
            }
        }
    }


    function createRain() {
        if (!weatherLayer) return;

        weatherLayer.style.pointerEvents = "none";

        for (let i = 0; i < 45; i++) {
            const drop = document.createElement("div");

            drop.className = "raindrop";

            drop.style.left = `${Math.random() * 100}%`;
            drop.style.animationDuration =
                `${0.7 + Math.random() * 0.8}s`;

            drop.style.animationDelay =
                `${Math.random() * 2}s`;

            weatherLayer.appendChild(drop);
        }
    }


    function createFallingPetals() {
        if (!weatherLayer) return;

        weatherLayer.style.pointerEvents = "none";

        const petals = ["🌸", "🌷", "🌼", "🍃"];

        for (let i = 0; i < 20; i++) {
            const petal = document.createElement("div");

            petal.className = "petal-fall";

            petal.textContent =
                petals[Math.floor(Math.random() * petals.length)];

            petal.style.left = `${Math.random() * 100}%`;

            petal.style.animationDuration =
                `${5 + Math.random() * 7}s`;

            petal.style.animationDelay =
                `${Math.random() * 6}s`;

            petal.style.fontSize =
                `${12 + Math.random() * 12}px`;

            weatherLayer.appendChild(petal);
        }
    }


    // ==========================================
    // BUTTERFLIES
    // ==========================================

    function startButterflies() {
        if (!butterflyLayer) return;

        butterflyLayer.innerHTML = "";

        for (let i = 0; i < 3; i++) {
            launchButterfly(i);
        }
    }


    function launchButterfly(index = 0) {
        if (!butterflyLayer) return;

        const butterfly = document.createElement("div");

        butterfly.className = "butterfly";
        butterfly.textContent = "🦋";

        butterfly.style.left = `${10 + Math.random() * 65}%`;
        butterfly.style.top = `${10 + Math.random() * 45}%`;

        butterfly.style.fontSize =
            `${18 + Math.random() * 10}px`;

        butterfly.style.animationDuration =
            `${10 + Math.random() * 8}s`;

        butterfly.style.animationDelay =
            `${index * -2}s`;

        butterflyLayer.appendChild(butterfly);
    }


    // ==========================================
    // TOAST MESSAGE
    // ==========================================

    function showToast(message) {
        if (!toast) {
            console.log(message);
            return;
        }

        toast.textContent = message;
        toast.classList.add("show");

        toast.style.opacity = "1";
        toast.style.visibility = "visible";

        if (toastTimer) {
            clearTimeout(toastTimer);
        }

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");

            toast.style.opacity = "";
            toast.style.visibility = "";

        }, 2200);
    }


    // ==========================================
    // CREATE UNIQUE FLOWER ID
    // ==========================================

    function createId() {
        if (window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }

        return (
            Date.now().toString(36) +
            Math.random().toString(36).substring(2, 10)
        );
    }


    // ==========================================
    // INITIALIZE
    // ==========================================

    initializeGarden();

});
