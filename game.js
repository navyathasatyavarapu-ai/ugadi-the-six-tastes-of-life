
// ==========================================
// UGADI - THE SIX TASTES OF LIFE
// Animated Village + Interactive Villagers
// + Pachadi Preparation + Victory
// + PAUSE / RESUME / MAIN MENU
// + FALLING FLOWER PETALS + GLOWING DIYAS
// + MOBILE TOUCH CONTROLS
// ==========================================

// STEP 1: CONNECT HTML ELEMENTS

const startButton = document.getElementById("startButton");
const welcomeScreen = document.getElementById("game-container");
const gameScreen = document.getElementById("game-screen");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const message = document.getElementById("message");
const backgroundMusic = document.getElementById("backgroundMusic");

// Mobile buttons
const moveUpButton = document.getElementById("moveUp");
const moveDownButton = document.getElementById("moveDown");
const moveLeftButton = document.getElementById("moveLeft");
const moveRightButton = document.getElementById("moveRight");

const talkButton = document.getElementById("talkButton");
const mixButton = document.getElementById("mixButton");

// STEP 2: CREATE PLAYER

const player = {
    x: 450,
    y: 260,
    size: 32,
    speed: 3
};

let walkFrame = 0;
let isMoving = false;
let animationTime = 0;

let gamePhase = "village";
let mixingStarted = false;
let mixingProgress = 0;

let score = 0;
let gameRunning = false;
let gamePaused = false;

// STEP 3: FLOWER PETAL SETTINGS

const flowerPetals = [];

const petalColors = [
    "#ff8fab",
    "#ffb3c6",
    "#ffd6e0",
    "#fff0a8",
    "#ffffff",
    "#f4a6c1"
];

for (let i = 0; i < 35; i++) {
    flowerPetals.push({
        x: (i * 137) % canvas.width,
        y: (i * 83) % canvas.height,
        size: 4 + (i % 4),
        speed: 0.7 + (i % 5) * 0.25,
        sway: 0.5 + (i % 4) * 0.3,
        rotation: i * 0.4,
        color: petalColors[i % petalColors.length]
    });
}

function drawFlowerPetals() {

    flowerPetals.forEach(function (petal, index) {

        const swayX = Math.sin(animationTime * 2 + index) * petal.sway;

        ctx.save();

        ctx.translate(petal.x + swayX, petal.y);
        ctx.rotate(petal.rotation + animationTime * 0.5);

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = petal.color;

        ctx.beginPath();
        ctx.ellipse(
            0,
            0,
            petal.size,
            petal.size * 0.55,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();

        petal.y += petal.speed;
        petal.x += Math.sin(animationTime + index) * 0.35;

        if (petal.y > canvas.height + 10) {
            petal.y = -10;
            petal.x = (index * 137 + animationTime * 10) % canvas.width;
        }

        if (petal.x < -10) petal.x = canvas.width + 10;
        if (petal.x > canvas.width + 10) petal.x = -10;

    });

    ctx.globalAlpha = 1;
}

// STEP 4: DRAW GLOWING DIYAS

function drawDiyas() {

    const diyaPositions = [
        { x: 45, y: 170 },
        { x: 855, y: 170 },
        { x: 45, y: 325 },
        { x: 855, y: 325 },
        { x: 270, y: 485 },
        { x: 630, y: 485 }
    ];

    diyaPositions.forEach(function (diya, index) {

        const flicker = Math.sin(animationTime * 5 + index) * 3;
        const glowSize = 18 + Math.sin(animationTime * 4 + index) * 4;

        ctx.save();

        const glow = ctx.createRadialGradient(
            diya.x,
            diya.y - 10,
            2,
            diya.x,
            diya.y - 10,
            glowSize + 12
        );

        glow.addColorStop(0, "rgba(255, 220, 100, 0.55)");
        glow.addColorStop(1, "rgba(255, 180, 40, 0)");

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(diya.x, diya.y - 10, glowSize + 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#b76524";
        ctx.beginPath();
        ctx.ellipse(diya.x, diya.y, 17, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f5b942";
        ctx.beginPath();
        ctx.ellipse(diya.x, diya.y - 2, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ff8c00";
        ctx.beginPath();
        ctx.ellipse(
            diya.x,
            diya.y - 12,
            5 + flicker * 0.2,
            10 + flicker,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#fff5b5";
        ctx.beginPath();
        ctx.ellipse(
            diya.x,
            diya.y - 11,
            2.5,
            6 + flicker * 0.3,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
}

// STEP 5: KEYBOARD CONTROLS

const keys = {};

// STEP 6: MOBILE TOUCH MOVEMENT

function setupDirectionButton(button, direction) {

    if (!button) return;

    function startMoving(event) {
        event.preventDefault();

        if (!gameRunning || gamePaused) return;

        keys[direction] = true;
        button.classList.add("pressed");
    }

    function stopMoving(event) {
        event.preventDefault();

        keys[direction] = false;
        button.classList.remove("pressed");
    }

    button.addEventListener("pointerdown", startMoving);
    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointerleave", stopMoving);
    button.addEventListener("pointercancel", stopMoving);
    button.addEventListener("contextmenu", function (event) {
        event.preventDefault();
    });
}

setupDirectionButton(moveUpButton, "arrowup");
setupDirectionButton(moveDownButton, "arrowdown");
setupDirectionButton(moveLeftButton, "arrowleft");
setupDirectionButton(moveRightButton, "arrowright");

// STEP 7: MOBILE TALK BUTTON

if (talkButton) {

    talkButton.addEventListener("pointerdown", function (event) {
        event.preventDefault();

        if (!gameRunning || gamePaused) return;

        interactWithVillager();
    });

    talkButton.addEventListener("contextmenu", function (event) {
        event.preventDefault();
    });
}

// STEP 8: MOBILE MIX BUTTON

function startMixing() {

    if (!gameRunning || gamePaused) return;

    if (gamePhase === "pachadi" && !mixingStarted) {

        mixingStarted = true;

        message.textContent =
            "🥣 Mixing all six tastes of Ugadi Pachadi...";

        drawGame();
    }
}

if (mixButton) {

    mixButton.addEventListener("pointerdown", function (event) {
        event.preventDefault();
        startMixing();
    });

    mixButton.addEventListener("contextmenu", function (event) {
        event.preventDefault();
    });
}

// STEP 9: CLEAR TOUCH AND KEYBOARD CONTROLS

function clearKeys() {

    Object.keys(keys).forEach(function (key) {
        keys[key] = false;
    });

    [
        moveUpButton,
        moveDownButton,
        moveLeftButton,
        moveRightButton
    ].forEach(function (button) {

        if (button) {
            button.classList.remove("pressed");
        }

    });
}

// Stop movement if the user switches tabs or apps
window.addEventListener("blur", clearKeys);

document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
        clearKeys();
    }
});

// STEP 10: PAUSE SYSTEM

function pauseGame() {

    if (!gameRunning || gamePaused) return;

    gamePaused = true;
    isMoving = false;

    clearKeys();

    if (backgroundMusic) {
        backgroundMusic.pause();
    }

    drawGame();
    drawPauseOverlay();
}

function resumeGame() {

    if (!gameRunning || !gamePaused) return;

    gamePaused = false;

    clearKeys();

    if (backgroundMusic) {
        backgroundMusic.play().catch(function () {});
    }
}

function returnToMainMenu() {

    gameRunning = false;
    gamePaused = false;

    clearKeys();

    if (backgroundMusic) {
        backgroundMusic.pause();
    }

    gameScreen.style.display = "none";
    welcomeScreen.style.display = "block";
}

function resetGame() {

    player.x = 450;
    player.y = 260;

    walkFrame = 0;
    isMoving = false;
    animationTime = 0;

    gamePhase = "village";
    mixingStarted = false;
    mixingProgress = 0;

    score = 0;
    scoreDisplay.textContent = "0";

    ingredients.forEach(function (item) {
        item.collected = false;
    });

    flowerPetals.forEach(function (petal, index) {
        petal.x = (index * 137) % canvas.width;
        petal.y = (index * 83) % canvas.height;
    });

    activeVillager = null;
    dialogueIndex = 0;

    message.textContent =
        "Explore the village and collect all six ingredients!";

    gamePaused = false;
    clearKeys();
}

// STEP 11: KEYBOARD EVENT LISTENERS

document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        event.preventDefault();
    }

    if ((key === "p" || key === "escape") && !event.repeat) {

        if (gamePaused) {
            resumeGame();
        } else {
            pauseGame();
        }

        return;
    }

    if (gamePaused) {

        if ((key === "r" || key === "enter" || key === " ") && !event.repeat) {
            resumeGame();
        }

        if (key === "m" && !event.repeat) {
            returnToMainMenu();
        }

        return;
    }

    if (!gameRunning) return;

    if (key === "e" && !event.repeat) {
        interactWithVillager();
        return;
    }

    keys[key] = true;

    if (
        gamePhase === "pachadi" &&
        !mixingStarted &&
        (key === " " || key === "enter")
    ) {
        startMixing();
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key.toLowerCase()] = false;
});

// STEP 12: SIX UGADI INGREDIENTS

const ingredients = [
    { name: "Neem", emoji: "🌿", x: 130, y: 110, collected: false },
    { name: "Jaggery", emoji: "🍯", x: 350, y: 100, collected: false },
    { name: "Mango", emoji: "🥭", x: 700, y: 120, collected: false },
    { name: "Chilli", emoji: "🌶️", x: 180, y: 400, collected: false },
    { name: "Tamarind", emoji: "🫘", x: 690, y: 390, collected: false },
    { name: "Salt", emoji: "🧂", x: 450, y: 440, collected: false }
];

// STEP 13: INTERACTIVE VILLAGERS

const villagers = [
    {
        name: "Grandmother",
        emoji: "👵",
        x: 560,
        y: 265,
        dialogues: [
            "Happy Ugadi, dear! ❤️",
            "Ugadi Pachadi has six different tastes.",
            "Sweet represents happiness.",
            "Sour represents unexpected experiences.",
            "Bitter represents sadness and challenges.",
            "Spicy represents anger and excitement.",
            "Salty represents fear, and tangy tastes represent surprise.",
            "Life is a beautiful mixture of all these emotions!"
        ]
    },
    {
        name: "Farmer",
        emoji: "👨‍🌾",
        x: 250,
        y: 265,
        dialogues: [
            "Namaskaram! Welcome to our village! 🌾",
            "I need your help collecting six ingredients.",
            "Look around the village carefully.",
            "Find neem, jaggery, mango, chilli, tamarind and salt.",
            "Come back after collecting all six!"
        ]
    },
    {
        name: "Little Girl",
        emoji: "👧",
        x: 450,
        y: 150,
        dialogues: [
            "Hello! Happy Ugadi! 🌸",
            "Ugadi marks the beginning of a new year.",
            "We decorate our homes with mango leaf torans.",
            "We make beautiful rangolis and prepare Ugadi Pachadi.",
            "I hope your new year is full of happiness! 💛"
        ]
    }
];

let activeVillager = null;
let dialogueIndex = 0;

// STEP 14: START GAME

startButton.addEventListener("click", function () {

    resetGame();

    welcomeScreen.style.display = "none";
    gameScreen.style.display = "block";

    gameRunning = true;

    drawGame();
    requestAnimationFrame(gameLoop);
});

// STEP 15: PAUSE BUTTON CLICK CONTROLS

canvas.addEventListener("click", function (event) {

    if (!gameRunning) return;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (event.clientX - rect.left) * scaleX;
    const mouseY = (event.clientY - rect.top) * scaleY;

    if (gamePaused) {

        if (
            mouseX >= 350 && mouseX <= 550 &&
            mouseY >= 265 && mouseY <= 320
        ) {
            resumeGame();
            return;
        }

        if (
            mouseX >= 350 && mouseX <= 550 &&
            mouseY >= 340 && mouseY <= 395
        ) {
            returnToMainMenu();
            return;
        }

    } else {

        if (
            mouseX >= 790 && mouseX <= 885 &&
            mouseY >= 10 && mouseY <= 55
        ) {
            pauseGame();
            return;
        }
    }
});

// STEP 16: DRAW PAUSE BUTTON

function drawPauseButton() {

    ctx.fillStyle = "#8b3a24";
    ctx.fillRect(790, 10, 95, 40);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.strokeRect(790, 10, 95, 40);

    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";

    ctx.fillText("⏸ PAUSE", 837, 36);
}

// STEP 17: DRAW PAUSE SCREEN

function drawPauseOverlay() {

    ctx.fillStyle = "rgba(35, 20, 15, 0.78)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#fff0cf";
    ctx.fillRect(260, 115, 380, 310);

    ctx.strokeStyle = "#d88b36";
    ctx.lineWidth = 7;
    ctx.strokeRect(260, 115, 380, 310);

    ctx.textAlign = "center";
    ctx.fillStyle = "#8b3a24";
    ctx.font = "bold 38px Arial";
    ctx.fillText("⏸ GAME PAUSED", 450, 185);

    ctx.fillStyle = "#654321";
    ctx.font = "18px Arial";
    ctx.fillText("Take a little break!", 450, 225);

    ctx.fillStyle = "#287a3c";
    ctx.fillRect(350, 265, 200, 55);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.strokeRect(350, 265, 200, 55);

    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";
    ctx.fillText("▶ RESUME", 450, 300);

    ctx.fillStyle = "#a94732";
    ctx.fillRect(350, 340, 200, 55);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.strokeRect(350, 340, 200, 55);

    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.fillText("🏠 MAIN MENU", 450, 375);
}

// STEP 18: VILLAGER INTERACTION

function interactWithVillager() {

    if (!gameRunning || gamePaused) return;
    if (gamePhase !== "village") return;

    if (activeVillager !== null) {

        dialogueIndex++;

        if (dialogueIndex >= activeVillager.dialogues.length) {
            activeVillager = null;
            dialogueIndex = 0;
        }

        return;
    }

    let nearestVillager = null;
    let nearestDistance = 70;

    villagers.forEach(function (villager) {

        const dx = player.x - villager.x;
        const dy = player.y - villager.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestVillager = villager;
        }
    });

    if (nearestVillager !== null) {
        activeVillager = nearestVillager;
        dialogueIndex = 0;
    }
}

// STEP 19: MOVE PLAYER

function movePlayer() {

    if (activeVillager !== null) {
        isMoving = false;
        return;
    }

    isMoving = false;

    if (keys["arrowup"] || keys["w"]) {
        player.y -= player.speed;
        isMoving = true;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += player.speed;
        isMoving = true;
    }

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
        isMoving = true;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
        isMoving = true;
    }

    player.x = Math.max(20, Math.min(880, player.x));
    player.y = Math.max(35, Math.min(485, player.y));

    if (isMoving) {
        walkFrame += 0.22;
    } else {
        walkFrame = 0;
    }
}

// STEP 20: DRAW BEAUTIFUL VILLAGE

function drawVillage() {

    ctx.fillStyle = "#a8d878";
    ctx.fillRect(0, 0, 900, 520);

    for (let i = 0; i < 100; i++) {
        let x = (i * 83) % 900;
        let y = (i * 47) % 520;

        ctx.fillStyle = "#80bd60";
        ctx.fillRect(x, y, 3, 7);
    }

    ctx.fillStyle = "#e8c99b";
    ctx.fillRect(0, 220, 900, 90);
    ctx.fillRect(390, 0, 120, 520);

    ctx.strokeStyle = "#c49b70";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 220, 900, 90);
    ctx.strokeRect(390, 0, 120, 520);

    drawHouse(35, 35);
    drawHouse(750, 35);
    drawHouse(35, 340);
    drawHouse(750, 340);

    drawTree(300, 180);
    drawTree(610, 180);
    drawTree(300, 350);
    drawTree(610, 350);

    drawPond(120, 465);
    drawGarden(780, 250);

    drawToran();
    drawRangoli(450, 365);

    ctx.font = "28px Arial";
    ctx.textAlign = "center";

    drawSwayingFlower(170, 190, "🌺", 0, 28);
    drawSwayingFlower(720, 190, "🌼", 1, 28);
    drawSwayingFlower(170, 330, "🌸", 2, 28);
    drawSwayingFlower(720, 330, "🌻", 3, 28);

    ctx.fillStyle = "#8b3a24";
    ctx.fillRect(340, 15, 220, 45);

    ctx.fillStyle = "#fff4c2";
    ctx.font = "bold 23px Arial";
    ctx.fillText("HAPPY UGADI", 450, 45);
}

// STEP 21: DRAW TRADITIONAL HOUSES

function drawHouse(x, y) {

    ctx.fillStyle = "#78945a";
    ctx.fillRect(x + 5, y + 75, 115, 8);

    ctx.fillStyle = "#ffe0a3";
    ctx.fillRect(x, y, 110, 75);

    ctx.fillStyle = "#a94732";

    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.lineTo(x + 55, y - 42);
    ctx.lineTo(x + 122, y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#f6c453";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(x - 5, y - 3);
    ctx.lineTo(x + 55, y - 38);
    ctx.lineTo(x + 115, y - 3);
    ctx.stroke();

    ctx.fillStyle = "#70452b";
    ctx.fillRect(x + 42, y + 34, 28, 41);

    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(x + 64, y + 55, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#82d4e8";
    ctx.fillRect(x + 9, y + 22, 23, 22);

    ctx.strokeStyle = "#70452b";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 9, y + 22, 23, 22);

    ctx.beginPath();
    ctx.moveTo(x + 20, y + 22);
    ctx.lineTo(x + 20, y + 44);
    ctx.moveTo(x + 9, y + 33);
    ctx.lineTo(x + 32, y + 33);
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#ff9f1c";
        ctx.beginPath();
        ctx.arc(x + 43 + i * 7, y + 20, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.font = "16px Arial";
    ctx.fillText("🌼", x + 5, y + 15);
    ctx.fillText("🌺", x + 92, y + 18);

    ctx.fillStyle = "#e84a5f";
    ctx.beginPath();
    ctx.arc(x + 56, y + 85, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffcc33";
    ctx.beginPath();
    ctx.arc(x + 56, y + 85, 4, 0, Math.PI * 2);
    ctx.fill();
}

// STEP 22: DRAW TREES

function drawTree(x, y) {

    ctx.fillStyle = "#80512d";
    ctx.fillRect(x - 8, y, 16, 45);

    ctx.fillStyle = "#287a3c";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#52a64b";
    ctx.beginPath();
    ctx.arc(x - 15, y - 10, 18, 0, Math.PI * 2);
    ctx.fill();
}

// STEP 23: DRAW MANGO LEAF TORAN

function drawToran() {

    ctx.strokeStyle = "#9b572d";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(180, 100);
    ctx.quadraticCurveTo(450, 155, 720, 100);
    ctx.stroke();

    for (let x = 200; x <= 700; x += 45) {

        ctx.fillStyle = "#287a3c";

        ctx.beginPath();
        ctx.ellipse(x, 115 + Math.sin(x) * 8, 9, 20, 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffb52e";
        ctx.beginPath();
        ctx.arc(x + 12, 100 + Math.sin(x) * 8, 6, 0, Math.PI * 2);
        ctx.fill();
    }
}

// STEP 24: DRAW RANGOLI

function drawRangoli(x, y) {

    const colors = [
        "#e84a5f", "#ffb703", "#ffffff",
        "#8ac926", "#8338ec", "#ff6b35"
    ];

    ctx.beginPath();
    ctx.arc(x, y, 45, 0, Math.PI * 2);
    ctx.fillStyle = "#fff2bd";
    ctx.fill();

    for (let i = 0; i < 6; i++) {

        let angle = (Math.PI * 2 / 6) * i;
        let px = x + Math.cos(angle) * 25;
        let py = y + Math.sin(angle) * 25;

        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fillStyle = colors[i];
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#e76f51";
    ctx.fill();
}

// STEP 25: DRAW POND

function drawPond(x, y) {

    ctx.fillStyle = "#719b55";
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 85, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#54b9d8";
    ctx.beginPath();
    ctx.ellipse(x, y, 80, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#287b9b";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();

    ctx.beginPath();
    ctx.ellipse(x, y, 78, 28, 0, 0, Math.PI * 2);
    ctx.clip();

    for (let i = 0; i < 3; i++) {

        const rippleX = x - 35 + i * 32;
        const rippleY = y + Math.sin(animationTime + i * 1.4) * 5;
        const rippleWidth = 9 + (Math.sin(animationTime * 1.5 + i) + 1) * 4;

        ctx.strokeStyle = "rgba(230, 250, 255, 0.85)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.ellipse(rippleX, rippleY, rippleWidth, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();

    const lotusFloat = Math.sin(animationTime * 1.5) * 2;

    ctx.font = "23px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🪷", x - 35, y + 5 + lotusFloat);
    ctx.fillText("🪷", x + 35, y - 5 - lotusFloat);
}

// STEP 26: DRAW SWAYING FLOWERS AND GARDEN

function drawSwayingFlower(x, y, emoji, phase, size) {

    const sway = Math.sin(animationTime * 1.8 + phase) * 0.12;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);

    ctx.font = size + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 0, 0);

    ctx.restore();
}

function drawGarden(x, y) {

    ctx.fillStyle = "#83bc5d";
    ctx.beginPath();
    ctx.ellipse(x, y, 70, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    const flowers = ["🌼", "🌺", "🌸", "🌻", "🌷"];

    for (let i = 0; i < flowers.length; i++) {

        let flowerX = x - 45 + i * 22;
        let flowerY = y + (i % 2) * 18;

        drawSwayingFlower(flowerX, flowerY, flowers[i], i, 24);
    }
}

// STEP 27: DRAW INGREDIENTS

function drawIngredients() {

    ingredients.forEach(function (item) {

        if (!item.collected) {
            ctx.font = "32px Arial";
            ctx.textAlign = "center";
            ctx.fillText(item.emoji, item.x, item.y);
        }
    });
}

// STEP 28: DRAW INTERACTIVE VILLAGERS

function drawVillagers() {

    villagers.forEach(function (villager) {

        ctx.fillStyle = "rgba(55, 75, 35, 0.25)";
        ctx.beginPath();
        ctx.ellipse(villager.x, villager.y + 3, 17, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "38px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(villager.emoji, villager.x, villager.y);

        ctx.fillStyle = "#59351e";
        ctx.font = "bold 13px Arial";
        ctx.fillText(villager.name, villager.x, villager.y + 18);

        const dx = player.x - villager.x;
        const dy = player.y - villager.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 70 && activeVillager === null) {

            ctx.fillStyle = "#fff8dc";
            ctx.fillRect(villager.x - 34, villager.y - 65, 68, 25);

            ctx.strokeStyle = "#8b3a24";
            ctx.lineWidth = 2;
            ctx.strokeRect(villager.x - 34, villager.y - 65, 68, 25);

            ctx.fillStyle = "#8b3a24";
            ctx.font = "bold 14px Arial";
            ctx.fillText("TALK", villager.x, villager.y - 48);
        }
    });
}

// STEP 29: DRAW DIALOGUE BOX

function drawDialogue() {

    if (activeVillager === null) return;

    ctx.fillStyle = "rgba(65, 35, 20, 0.94)";
    ctx.fillRect(65, 365, 770, 125);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.strokeRect(65, 365, 770, 125);

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 21px Arial";

    ctx.fillText(
        activeVillager.emoji + " " + activeVillager.name,
        90,
        398
    );

    ctx.fillStyle = "#fff8dc";
    ctx.font = "19px Arial";

    ctx.fillText(
        activeVillager.dialogues[dialogueIndex],
        90,
        438
    );

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "right";

    ctx.fillText("TAP TALK or press E", 810, 470);
}

// STEP 30: DRAW ANIMATED VILLAGE BOY

function drawPlayer() {

    const x = player.x;
    const y = player.y;

    const step = isMoving ? Math.sin(walkFrame) * 5 : 0;
    const armSwing = isMoving ? Math.sin(walkFrame) * 5 : 0;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.fillStyle = "rgba(55, 75, 35, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff8df";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(x - 5, y - 17);
    ctx.lineTo(x - 7 + step, y - 3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 5, y - 17);
    ctx.lineTo(x + 7 - step, y - 3);
    ctx.stroke();

    ctx.strokeStyle = "#754326";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(x - 8 + step, y - 3);
    ctx.lineTo(x - 3 + step, y - 3);
    ctx.moveTo(x + 6 - step, y - 3);
    ctx.lineTo(x + 11 - step, y - 3);
    ctx.stroke();

    ctx.strokeStyle = "#b96f42";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(x - 10, y - 39);
    ctx.lineTo(x - 15 - armSwing * 0.45, y - 23);
    ctx.moveTo(x + 10, y - 39);
    ctx.lineTo(x + 15 + armSwing * 0.45, y - 23);
    ctx.stroke();

    ctx.fillStyle = "#b96f42";
    ctx.beginPath();
    ctx.arc(x - 15 - armSwing * 0.45, y - 22, 4, 0, Math.PI * 2);
    ctx.arc(x + 15 + armSwing * 0.45, y - 22, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e84a5f";
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 43);
    ctx.lineTo(x + 9, y - 43);
    ctx.lineTo(x + 13, y - 19);
    ctx.lineTo(x - 13, y - 19);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 42);
    ctx.lineTo(x, y - 20);
    ctx.stroke();

    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.arc(x + 3, y - 36, 1.5, 0, Math.PI * 2);
    ctx.arc(x + 3, y - 30, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#b96f42";
    ctx.fillRect(x - 4, y - 48, 8, 7);

    ctx.fillStyle = "#c98554";
    ctx.beginPath();
    ctx.arc(x, y - 57, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x - 12, y - 57, 3, 0, Math.PI * 2);
    ctx.arc(x + 12, y - 57, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#29201d";
    ctx.beginPath();
    ctx.arc(x, y - 63, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x - 6, y - 66, 5, 0, Math.PI * 2);
    ctx.arc(x + 2, y - 68, 6, 0, Math.PI * 2);
    ctx.arc(x + 8, y - 64, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#241b18";
    ctx.beginPath();
    ctx.arc(x - 4, y - 57, 1.5, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 57, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#713c32";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y - 54, 4, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.fillStyle = "#e84a5f";
    ctx.beginPath();
    ctx.arc(x, y - 61, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// STEP 31: COLLECT INGREDIENTS

function collectIngredients() {

    ingredients.forEach(function (item) {

        if (!item.collected) {

            const dx = player.x - item.x;
            const dy = player.y - item.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 35) {

                item.collected = true;
                score++;

                scoreDisplay.textContent = score;
                message.textContent = "You collected " + item.name + "!";

                if (score === 6) {

                    message.textContent =
                        "🎉 Amazing! You collected all six ingredients!";

                    gamePhase = "pachadi";
                    activeVillager = null;
                    mixingStarted = false;
                    mixingProgress = 0;

                    player.x = 450;
                    player.y = 260;
                }
            }
        }
    });
}

// STEP 32: PACHADI PREPARATION SCENE

function drawPachadiScene() {

    ctx.fillStyle = "#fff0cf";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#d88b36";
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    ctx.textAlign = "center";
    ctx.fillStyle = "#8b3a24";
    ctx.font = "bold 34px Arial";
    ctx.fillText("🥣 LET'S PREPARE UGADI PACHADI!", 450, 65);

    ctx.fillStyle = "#654321";
    ctx.font = "20px Arial";
    ctx.fillText("The six tastes make life complete.", 450, 103);

    const ingredientLabels = [
        { emoji: "🌿", name: "Neem", x: 170, y: 175 },
        { emoji: "🍯", name: "Jaggery", x: 350, y: 175 },
        { emoji: "🥭", name: "Mango", x: 530, y: 175 },
        { emoji: "🌶️", name: "Chilli", x: 710, y: 175 },
        { emoji: "🫘", name: "Tamarind", x: 350, y: 270 },
        { emoji: "🧂", name: "Salt", x: 530, y: 270 }
    ];

    ingredientLabels.forEach(function (item) {

        ctx.font = "34px Arial";
        ctx.fillText(item.emoji, item.x, item.y);

        ctx.font = "16px Arial";
        ctx.fillStyle = "#654321";
        ctx.fillText(item.name, item.x, item.y + 25);
        ctx.fillStyle = "#8b3a24";
    });

    ctx.fillStyle = "#c98735";
    ctx.beginPath();
    ctx.ellipse(450, 390, 145, 72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4c56a";
    ctx.beginPath();
    ctx.ellipse(450, 375, 132, 55, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8b4a20";
    ctx.beginPath();
    ctx.ellipse(450, 375, 112, 39, 0, 0, Math.PI * 2);
    ctx.fill();

    if (mixingStarted) {

        const mixture = ["🌿", "🥭", "🌶️", "🍯", "🫘", "🧂"];

        mixture.forEach(function (emoji, index) {

            const angle = animationTime * 2 + index * (Math.PI * 2 / 6);
            const x = 450 + Math.cos(angle) * 65;
            const y = 375 + Math.sin(angle) * 22;

            ctx.font = "27px Arial";
            ctx.fillText(emoji, x, y);
        });

        ctx.save();
        ctx.translate(450, 375);
        ctx.rotate(animationTime * 2.5);

        ctx.strokeStyle = "#f5d28a";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(75, -15);
        ctx.stroke();

        ctx.restore();

    } else {

        ctx.font = "30px Arial";
        ctx.fillText("🥣", 450, 388);
    }

    ctx.fillStyle = "#654321";
    ctx.font = "bold 21px Arial";

    if (!mixingStarted) {
        ctx.fillText("Tap MIX or press SPACE / ENTER!", 450, 490);
    } else {
        ctx.fillText("Mixing the six tastes... ✨", 450, 490);
    }
}

// STEP 33: VICTORY CELEBRATION SCENE

function drawVictoryScene() {

    ctx.fillStyle = "#fff0cf";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    const confettiColors = [
        "#e84a5f", "#ffb703", "#52a64b",
        "#8338ec", "#219ebc", "#ff7b00"
    ];

    for (let i = 0; i < 45; i++) {

        const x = (i * 97 + animationTime * 35) % canvas.width;
        const y = (i * 53 + animationTime * 55) % canvas.height;

        ctx.fillStyle = confettiColors[i % confettiColors.length];
        ctx.fillRect(x, y, 7, 12);
    }

    ctx.fillStyle = "#8b3a24";
    ctx.font = "bold 48px Arial";
    ctx.fillText("🎉 HAPPY UGADI! 🎉", 450, 150);

    ctx.fillStyle = "#654321";
    ctx.font = "bold 29px Arial";
    ctx.fillText("You prepared the six tastes of life!", 450, 215);

    ctx.font = "85px Arial";
    ctx.fillText("🥣", 450, 335);

    ctx.fillStyle = "#287a3c";
    ctx.font = "bold 24px Arial";
    ctx.fillText("May your year be filled with happiness!", 450, 415);

    ctx.fillStyle = "#8b3a24";
    ctx.font = "20px Arial";
    ctx.fillText("Thank you for celebrating Ugadi with us ❤️", 450, 465);
}

// STEP 34: DRAW COMPLETE GAME

function drawGame() {

    if (gamePhase === "village") {

        drawVillage();
        drawIngredients();
        drawVillagers();
        drawPlayer();
        drawDialogue();

    } else if (gamePhase === "pachadi") {

        drawPachadiScene();

    } else if (gamePhase === "victory") {

        drawVictoryScene();
    }

    if (gamePhase === "village" || gamePhase === "victory") {
        drawDiyas();
        drawFlowerPetals();
    }

    drawPauseButton();
}

// STEP 35: MAIN GAME LOOP

function gameLoop() {

    if (!gameRunning) return;

    if (!gamePaused) {

        animationTime += 0.05;

        if (gamePhase === "village") {
            movePlayer();
            collectIngredients();
        }

        if (gamePhase === "pachadi" && mixingStarted) {

            mixingProgress++;

            if (mixingProgress >= 180) {

                gamePhase = "victory";

                message.textContent =
                    "🎉 Happy Ugadi! You completed the festival adventure!";
            }
        }

        drawGame();

    } else {

        drawGame();
        drawPauseOverlay();
    }

    requestAnimationFrame(gameLoop);
}
