
// =========================================================
// JÉSSICA & VINICIUS ❤️ — JOGO COM 3 FASES
// =========================================================

// =========================================================
// 🎵 MÚSICA DE FUNDO — TESTE E REPRODUÇÃO
// =========================================================

const musicaFundo = new Audio();

musicaFundo.src = "./assets/audio/echoes_of_lumen-love-acoustic-584895.mp3";
musicaFundo.loop = true;
musicaFundo.volume = 0.5;
musicaFundo.preload = "auto";

musicaFundo.addEventListener("canplay", () => {
    console.log("❤️ Música carregada e pronta para tocar!");
});

musicaFundo.addEventListener("error", () => {
    console.error("❌ Não foi possível carregar a música.");
    console.error("Código do erro:", musicaFundo.error?.code);
    console.error("Caminho utilizado:", musicaFundo.src);
});

async function iniciarMusica() {
    try {
        await musicaFundo.play();
        console.log("🎵 MÚSICA TOCANDO!");
    } catch (erro) {
        console.error("❌ Erro ao reproduzir:", erro);
    }
}

document.addEventListener("click", iniciarMusica);
document.addEventListener("keydown", iniciarMusica);

// =========================================================
// ELEMENTOS E FASES
// =========================================================

const phase1 = document.getElementById("phase1");
const phase2 = document.getElementById("phase2");
const phase3 = document.getElementById("phase3");
const phaseIndicator = document.getElementById("phaseIndicator");

let currentPhase = 1;

function showPhase(number) {
    currentPhase = number;

    phase1.classList.toggle("hidden", number !== 1);
    phase2.classList.toggle("hidden", number !== 2);
    phase3.classList.toggle("hidden", number !== 3);

    const labels = {
        1: "Fase 1 de 3 — Colete os corações",
        2: "Fase 2 de 3 — Encontre os pares",
        3: "Fase 3 de 3 — Uma carta para você"
    };

    phaseIndicator.textContent = labels[number];
}

// =========================================================
// FASE 1 — JOGO DE PLATAFORMA
// =========================================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = 800;
const HEIGHT = 450;

// PIXEL ART

const jessicaSprite = new Image();
jessicaSprite.src = "assets/jessica.png";
jessicaSprite.onerror = () => {
    console.error("Erro ao carregar assets/jessica.png");
};

const viniciusSprite = new Image();
viniciusSprite.src = "assets/vinicius.png";
viniciusSprite.onerror = () => {
    console.error("Erro ao carregar assets/vinicius.png");
};

// VINICIUS

const player = {
    x: 60,
    y: 330,
    width: 36,
    height: 52,
    speed: 4,
    velocityY: 0,
    jumping: false
};

let facingRight = true;

const gravity = 0.6;
const ground = 400;

// JÉSSICA

const jessica = {
    x: 710,
    width: 75,
    height: 90
};

// PLATAFORMAS

const platforms = [
    { x: 180, y: 340, width: 110, height: 15 },
    { x: 360, y: 290, width: 110, height: 15 },
    { x: 550, y: 340, width: 110, height: 15 }
];

// CORAÇÕES

const hearts = [
    { x: 210, y: 300, collected: false },
    { x: 260, y: 300, collected: false },
    { x: 390, y: 250, collected: false },
    { x: 590, y: 300, collected: false },
    { x: 710, y: 360, collected: false }
];

const keys = {};

let won = false;
let animationFrame = 0;

// CONTROLES DO TECLADO

document.addEventListener("keydown", event => {
    if (currentPhase !== 1) return;

    const key = event.key.toLowerCase();

    if (
        [" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)
    ) {
        event.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// LIBERAR TECLAS AO SAIR DA JANELA

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

// CONTROLES PARA CELULAR

function bindButton(id, key) {
    const button = document.getElementById(id);

    if (!button) return;

    button.addEventListener("pointerdown", event => {
        event.preventDefault();

        if (currentPhase !== 1) return;

        button.setPointerCapture(event.pointerId);
        keys[key] = true;
    });

    function release() {
        keys[key] = false;
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
}

bindButton("left", "a");
bindButton("right", "d");
bindButton("jump", " ");

// =========================================================
// CENÁRIO
// =========================================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, "#29234d");
    gradient.addColorStop(1, "#51316f");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // ESTRELAS

    for (let i = 0; i < 55; i++) {
        const x = (i * 137) % WIDTH;
        const y = (i * 67) % 280;

        ctx.fillStyle = i % 4 === 0 ? "#ffb4db" : "#fff0c9";
        ctx.fillRect(x, y, 3, 3);
    }

    // LUA

    ctx.fillStyle = "#ffe6a7";
    ctx.beginPath();
    ctx.arc(680, 75, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f5d18d";
    ctx.fillRect(665, 65, 7, 7);
    ctx.fillRect(690, 85, 6, 6);
    ctx.fillRect(675, 95, 5, 5);

    // ESTRELAS MAIORES

    ctx.fillStyle = "#ffb7dd";
    ctx.fillRect(120, 80, 5, 5);
    ctx.fillRect(350, 55, 5, 5);
    ctx.fillRect(500, 110, 5, 5);
    ctx.fillRect(750, 180, 5, 5);
}

// =========================================================
// PLATAFORMAS
// =========================================================

function drawPlatforms() {
    ctx.fillStyle = "#77538c";
    ctx.fillRect(0, ground, WIDTH, 50);

    ctx.fillStyle = "#8cae70";
    ctx.fillRect(0, ground, WIDTH, 8);

    platforms.forEach(platform => {
        ctx.fillStyle = "#77538c";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#8cae70";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );

        ctx.fillStyle = "#c5d994";

        ctx.fillRect(
            platform.x + 5,
            platform.y + 1,
            platform.width - 15,
            2
        );
    });
}

// =========================================================
// DESENHAR JÉSSICA
// =========================================================

function drawJessica() {
    if (
        jessicaSprite.complete &&
        jessicaSprite.naturalWidth > 0
    ) {
        ctx.drawImage(
            jessicaSprite,
            jessica.x,
            ground - jessica.height,
            jessica.width,
            jessica.height
        );
    }
}

// =========================================================
// DESENHAR VINICIUS
// =========================================================

function drawPlayer() {
    if (
        viniciusSprite.complete &&
        viniciusSprite.naturalWidth > 0
    ) {
        const spriteWidth = 76;
        const spriteHeight = 90;

        const bounce = player.jumping
            ? 0
            : Math.sin(animationFrame * 0.12) * 1.5;

        const drawX = player.x - 20;
        const drawY = player.y + player.height - spriteHeight + bounce;

        ctx.save();

        if (facingRight) {
            ctx.drawImage(
                viniciusSprite,
                drawX,
                drawY,
                spriteWidth,
                spriteHeight
            );
        } else {
            ctx.translate(drawX + spriteWidth, 0);
            ctx.scale(-1, 1);

            ctx.drawImage(
                viniciusSprite,
                0,
                drawY,
                spriteWidth,
                spriteHeight
            );
        }

        ctx.restore();
    } else {
        ctx.fillStyle = "#173f38";

        ctx.fillRect(
            player.x,
            player.y,
            player.width,
            player.height
        );
    }
}

// =========================================================
// CORAÇÕES
// =========================================================

function drawHeart(x, y) {
    ctx.fillStyle = "#ff5d9e";

    ctx.fillRect(x + 4, y, 8, 8);
    ctx.fillRect(x + 20, y, 8, 8);
    ctx.fillRect(x, y + 8, 32, 8);
    ctx.fillRect(x + 4, y + 16, 24, 8);
    ctx.fillRect(x + 10, y + 24, 12, 8);

    ctx.fillStyle = "#ffc5df";
    ctx.fillRect(x + 6, y + 3, 5, 3);
}

// =========================================================
// MOVIMENTAÇÃO E FÍSICA
// =========================================================

function update() {
    if (won || currentPhase !== 1) return;

    animationFrame++;

    // MOVIMENTAÇÃO

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
        facingRight = true;
    }

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
        facingRight = false;
    }

    // LIMITES DA TELA

    player.x = Math.max(
        0,
        Math.min(WIDTH - player.width, player.x)
    );

    // PULO

    if (
        (keys[" "] || keys["arrowup"] || keys["w"]) &&
        !player.jumping
    ) {
        player.velocityY = -12;
        player.jumping = true;
    }

    const previousBottom = player.y + player.height;

    // GRAVIDADE

    player.velocityY += gravity;
    player.y += player.velocityY;

    // COLISÃO COM O CHÃO

    if (player.y + player.height >= ground) {
        player.y = ground - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }

    // COLISÃO COM PLATAFORMAS

    platforms.forEach(platform => {
        const bottom = player.y + player.height;

        if (
            player.velocityY >= 0 &&
            previousBottom <= platform.y &&
            bottom >= platform.y &&
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.jumping = false;
        }
    });

    // COLETAR CORAÇÕES

    hearts.forEach(heart => {
        if (
            !heart.collected &&
            player.x < heart.x + 32 &&
            player.x + player.width > heart.x &&
            player.y < heart.y + 32 &&
            player.y + player.height > heart.y
        ) {
            heart.collected = true;

            document.getElementById("message").textContent =
                "Você encontrou um pedacinho da nossa história! ❤️";
        }
    });

    // VITÓRIA

    const collected = hearts.filter(
        heart => heart.collected
    ).length;

    if (collected === hearts.length) {
        won = true;

        document.getElementById("message").textContent =
            "Você encontrou todos os corações! Nossa história está só começando! ❤️";

        document.getElementById("toMemory").classList.remove("hidden");

        keys["a"] = false;
        keys["d"] = false;
        keys[" "] = false;
    }
}

// =========================================================
// DESENHO NA TELA
// =========================================================

function draw() {
    drawBackground();
    drawPlatforms();
    drawJessica();

    hearts.forEach(heart => {
        if (!heart.collected) {
            drawHeart(heart.x, heart.y);
        }
    });

    drawPlayer();

    // CONTADOR DE CORAÇÕES

    const collected = hearts.filter(
        heart => heart.collected
    ).length;

    ctx.fillStyle = "white";
    ctx.font = "bold 20px monospace";
    ctx.fillText("♥ " + collected + "/5", 20, 35);

    // TELA DE VITÓRIA

    if (won) {
        ctx.fillStyle = "rgba(35, 20, 60, 0.85)";
        ctx.fillRect(100, 150, 600, 130);

        ctx.fillStyle = "#ffb5d9";
        ctx.font = "bold 25px monospace";
        ctx.textAlign = "center";

        ctx.fillText(
            "FELIZ NOSSO PRIMEIRO MÊS! ❤️",
            WIDTH / 2,
            205
        );

        ctx.fillStyle = "white";
        ctx.font = "18px monospace";

        ctx.fillText(
            "Eu te amo! - Jéssica",
            WIDTH / 2,
            245
        );

        ctx.textAlign = "left";
    }
}

// =========================================================
// LOOP PRINCIPAL
// =========================================================

function gameLoop() {
    if (currentPhase === 1) {
        update();
        draw();
    }

    requestAnimationFrame(gameLoop);
}

// PASSAGEM DA FASE 1 PARA A FASE 2

document.getElementById("toMemory").addEventListener("click", () => {
    showPhase(2);
    startMemoryGame();
});

// =========================================================
// FASE 2 — JOGO DA MEMÓRIA
// =========================================================

// FOTOS: assets/fotos/foto1.jpg até foto6.jpg

const photoPaths = [
    "assets/fotos/foto1.jpg",
    "assets/fotos/foto2.jpg",
    "assets/fotos/foto3.jpg",
    "assets/fotos/foto4.jpg",
    "assets/fotos/foto5.jpg",
    "assets/fotos/foto6.jpg"
];

const memoryBoard = document.getElementById("memoryBoard");
const attemptsElement = document.getElementById("attempts");
const pairsElement = document.getElementById("pairs");
const memoryMessage = document.getElementById("memoryMessage");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let attempts = 0;
let matchedPairs = 0;

// EMBARALHAR

function shuffle(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i]
        ];
    }

    return shuffled;
}

// INICIAR JOGO DA MEMÓRIA

function startMemoryGame() {
    memoryBoard.innerHTML = "";

    firstCard = null;
    secondCard = null;
    lockBoard = false;

    attempts = 0;
    matchedPairs = 0;

    attemptsElement.textContent = "0";
    pairsElement.textContent = "0";

    memoryMessage.textContent =
        "Encontre os 6 pares para abrir a última surpresa!";

    document.getElementById("toLetter").classList.add("hidden");

    const deck = shuffle([...photoPaths, ...photoPaths]);

    deck.forEach((photo, index) => {
        const card = document.createElement("button");

        card.type = "button";
        card.className = "memory-card";
        card.dataset.photo = photo;
        card.dataset.index = String(index);

        card.setAttribute("aria-label", "Carta fechada");

        const back = document.createElement("span");

        back.className = "card-back";
        back.textContent = "♥";

        card.appendChild(back);

        card.addEventListener("click", () => {
            flipCard(card, photo);
        });

        memoryBoard.appendChild(card);
    });
}

// VIRAR CARTA

function flipCard(card, photo) {
    if (
        lockBoard ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    card.classList.add("flipped");
    card.innerHTML = "";

    const image = document.createElement("img");

    image.src = photo;
    image.alt = "Foto de uma lembrança do casal";

    image.onerror = () => {
        image.remove();

        const fallback = document.createElement("span");

        fallback.className = "card-back";
        fallback.textContent = "📷";

        card.appendChild(fallback);

        console.warn("Não foi possível carregar a foto: " + photo);
    };

    card.appendChild(image);
    card.setAttribute("aria-label", "Carta revelada");

    if (!firstCard) {
        firstCard = {
            card,
            photo
        };

        return;
    }

    secondCard = {
        card,
        photo
    };

    attempts++;

    attemptsElement.textContent = String(attempts);

    // ACERTOU O PAR

    if (firstCard.photo === secondCard.photo) {
        firstCard.card.classList.add("matched");
        secondCard.card.classList.add("matched");

        firstCard.card.disabled = true;
        secondCard.card.disabled = true;

        matchedPairs++;

        pairsElement.textContent = String(matchedPairs);

        resetTurn();

        if (matchedPairs === photoPaths.length) {
            memoryMessage.textContent =
                "Você encontrou todas as nossas lembranças! Agora tem uma cartinha esperando por você. 💗";

            document.getElementById("toLetter").classList.remove("hidden");
        } else {
            memoryMessage.textContent =
                "Esse par combina! Encontre o próximo. ❤️";
        }

    } else {
        // ERROU O PAR

        lockBoard = true;

        memoryMessage.textContent =
            "Quase! Essas fotos não formam um par. Tente novamente.";

        setTimeout(() => {
            firstCard.card.classList.remove("flipped");
            secondCard.card.classList.remove("flipped");

            firstCard.card.innerHTML =
                '<span class="card-back">♥</span>';

            secondCard.card.innerHTML =
                '<span class="card-back">♥</span>';

            firstCard.card.setAttribute(
                "aria-label",
                "Carta fechada"
            );

            secondCard.card.setAttribute(
                "aria-label",
                "Carta fechada"
            );

            resetTurn();
        }, 850);
    }
}

// REINICIAR JOGADA

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

// PASSAGEM DA FASE 2 PARA A FASE 3

document.getElementById("toLetter").addEventListener("click", () => {
    showPhase(3);
});

// =========================================================
// FASE 3 — CARTA COM EFEITO DE DIGITAÇÃO
// =========================================================

const letterParagraphs = [
    "Meu amor,\n\n",

    "Quero escrever para te dizer que te amo muito, de uma forma pura e genuína.\n\n",

    "Sou muito grata por ter te conhecido e por termos chegado até aqui. Obrigada por ser esse rapaz tão amoroso, gentil e paciente, que sempre busca dialogar e resolver as coisas com inteligência e justiça.\n\n",

    "Minha vida se tornou ainda mais colorida com a sua chegada. Às vezes, nem me lembro direito dos meus dias ruins e escuros do passado. Você chegou trazendo esperança e me deu coragem para tentar de novo. E, por isso, sou muito feliz.\n\n",

    "Esse é apenas o nosso primeiro mês, e sei que virão muitos e muitos outros. É o que planejo e desejo de todo o coração.\n\n",

    "Para mim, você é o cara certo que eu nunca imaginei que realmente pudesse existir. Quero me casar com você, criar gatinhos e cachorrinhos, se você também quiser, viajar e conhecer lugares novos, experimentar mais comidinhas gostosas e colecionar momentos ao seu lado.\n\n",

    "É com você que quero dividir a vida inteira. É ao seu lado que quero dar meu último suspiro.\n\n",

    "Desejo tudo de melhor para você: muita saúde, paz e sucesso, tanto na vida pessoal quanto na profissional. Acredito que você é capaz de conquistar tudo aquilo que quiser, e quero que saiba que estarei sempre aqui, torcendo por você e acreditando nos seus sonhos.\n\n",

    "Eu te amo, meu amor. Que esse seja apenas o primeiro de muitos meses e de uma vida inteira juntos."
];

const letterText = document.getElementById("letterText");
const letterSignature = document.getElementById("letterSignature");
const letterElement = document.getElementById("letter");
const openLetterButton = document.getElementById("openLetter");
const envelope = document.getElementById("envelope");
const finalMessage = document.getElementById("finalMessage");

let typingTimer = null;

// ABRIR CARTA

function openLetter() {
    if (typingTimer !== null) return;

    openLetterButton.disabled = true;
    openLetterButton.classList.add("hidden");

    envelope.classList.add("open");
    letterElement.classList.remove("hidden");

    const fullText = letterParagraphs.join("");

    let index = 0;

    letterText.textContent = "";
    letterSignature.textContent = "";

    // DIGITAÇÃO CARACTERE POR CARACTERE

    typingTimer = setInterval(() => {
        letterText.textContent += fullText.charAt(index);

        index++;

        if (index >= fullText.length) {
            clearInterval(typingTimer);
            typingTimer = null;

            letterSignature.textContent =
                "Com todo o meu amor,\nJéssica ❤️";

            finalMessage.classList.remove("hidden");
        }
    }, 28);
}

openLetterButton.addEventListener("click", openLetter);

// =========================================================
// INICIAR O JOGO
// =========================================================

showPhase(1);
gameLoop();
