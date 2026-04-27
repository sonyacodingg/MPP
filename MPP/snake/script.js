// ================= CANVAS =================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// =============== AUDIO ELEMENTS ===============
const bgm = document.getElementById("audioBgm");
const clickSound = document.getElementById("audioClick");
const eatSound = document.getElementById("audioEat");
const hitSound = document.getElementById("audioHit");
const gameoverSound = document.getElementById("audioGameover");

// Fungsi pembantu buat putar suara
function playSound(sound) {
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(e => console.log("Audio diblokir browser"));
    }
}

// ================= KONFIGURASI GAME =================
// Ukuran kotak dinaikin dikit biar detail uler keliatan
const box = 20; 
// Kecepatan dibuat sedang biar estetik (lebih lambat = lebih besar angkanya)
const speed = 180; 
const deadZone = 0.4;

// ================= VARIABEL GAME =================
let snake, direction, food, game, score, playerName;
let changingDirection = false;

// ================= START GAME =================
function startGame() {
    const nameInput = document.getElementById("playerName").value.trim();
    if (!nameInput) {
        alert("Nama wajib diisi ya!");
        return;
    }
    playerName = nameInput;
    playSound(clickSound);
    
    // Setup BGM
    bgm.volume = 0.4;
    bgm.loop = true;
    bgm.play().catch(() => {});

    document.getElementById("playerLabel").innerText = playerName;
    document.getElementById("landing").style.display = "none";
    document.getElementById("gamePage").style.display = "block";
    initGame();
}

function initGame() {
    snake = [{ x: 10 * box, y: 10 * box }];
    direction = "RIGHT";
    score = 0;
    document.getElementById("score").innerText = score;
    food = spawnFood();
    if (game) clearInterval(game);
    game = setInterval(draw, speed);
    requestAnimationFrame(gamepadLoop);
}

function spawnFood() {
    let newFood;
    while (true) {
        newFood = {
            x: Math.floor(Math.random() * (canvas.width / box)) * box,
            y: Math.floor(Math.random() * (canvas.height / box)) * box
        };
        let hitSnake = snake.some(s => s.x === newFood.x && s.y === newFood.y);
        if (!hitSnake) break;
    }
    return newFood;
}

function setDirection(dir) {
    if (changingDirection) return;
    const goingUp = direction === "UP";
    const goingDown = direction === "DOWN";
    const goingRight = direction === "RIGHT";
    const goingLeft = direction === "LEFT";

    if (dir === "LEFT" && !goingRight) { direction = "LEFT"; playSound(clickSound); changingDirection = true; }
    if (dir === "UP" && !goingDown) { direction = "UP"; playSound(clickSound); changingDirection = true; }
    if (dir === "RIGHT" && !goingLeft) { direction = "RIGHT"; playSound(clickSound); changingDirection = true; }
    if (dir === "DOWN" && !goingUp) { direction = "DOWN"; playSound(clickSound); changingDirection = true; }
}

document.addEventListener("keydown", e => {
    if (e.key === "ArrowUp") setDirection("UP");
    if (e.key === "ArrowDown") setDirection("DOWN");
    if (e.key === "ArrowLeft") setDirection("LEFT");
    if (e.key === "ArrowRight") setDirection("RIGHT");
});

function gamepadLoop() {
    const pads = navigator.getGamepads();
    for (let gp of pads) {
        if (!gp) continue;
        const x = gp.axes[0];
        const y = gp.axes[1];
        if (x < -deadZone) setDirection("LEFT");
        else if (x > deadZone) setDirection("RIGHT");
        else if (y < -deadZone) setDirection("UP");
        else if (y > deadZone) setDirection("DOWN");
    }
    requestAnimationFrame(gamepadLoop);
}

// ================= DRAWING (BAGIAN UTAMA) =================
function draw() {
    changingDirection = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // --- MENGGAMBAR ULAR (EFEK BULAT & HALUS) ---
    snake.forEach((s, i) => {
        ctx.beginPath();
        // Kita pake ctx.arc() buat bikin bulatan, bukan kotak kaku
        let centerX = s.x + box / 2;
        let centerY = s.y + box / 2;
        let radius = box / 2 - 1.5; // Radius sedikit lebih kecil biar ada jeda halus
        
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);

        // Tentukan warna: Kepala lebih terang, badan makin redup (gradasi)
        if (i === 0) {
            ctx.fillStyle = "#00ff99"; // Hijau neon terang buat kepala
            // Kasih efek glow di kepala biar makin neon
            ctx.shadowColor = "rgba(0, 255, 153, 0.7)";
            ctx.shadowBlur = 12;
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow biar badan gak ikutan glow
            
            // --- TAMBAHAN DETAIL UNTUK KEPALA (MATA) ---
            ctx.fillStyle = "#0a0e17"; // Warna gelap buat mata
            ctx.beginPath();
            
            // Posisi mata disesuaikan sama arah uler
            let eyeX, eyeY;
            if (direction === "RIGHT") { eyeX = s.x + box * 0.7; eyeY = s.y + box * 0.4; }
            else if (direction === "LEFT") { eyeX = s.x + box * 0.3; eyeY = s.y + box * 0.4; }
            else if (direction === "UP") { eyeX = s.x + box * 0.4; eyeY = s.y + box * 0.3; }
            else if (direction === "DOWN") { eyeX = s.x + box * 0.4; eyeY = s.y + box * 0.7; }
            
            // Mata pertama
            ctx.arc(eyeX, eyeY, 1.8, 0, 2 * Math.PI);
            ctx.fill();
            
            // Mata kedua (geser dikit)
            ctx.beginPath();
            if (direction === "RIGHT" || direction === "LEFT") { eyeY = s.y + box * 0.6; }
            else { eyeX = s.x + box * 0.6; }
            ctx.arc(eyeX, eyeY, 1.8, 0, 2 * Math.PI);
            ctx.fill();
            
        } else {
            // Gradasi badan: Semakin jauh dari kepala, warna makin putih pudar
            let opacity = 1 - (i / (snake.length + 1) * 0.4); 
            ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.fill();
        }
    });

    // --- MENGGAMBAR MAKANAN ---
    ctx.fillStyle = "#ff4d4d"; // Merah Neon
    ctx.beginPath();
    ctx.arc(food.x + box/2, food.y + box/2, box/2 - 2, 0, 2 * Math.PI); // Makanan juga bulat biar senada
    ctx.fill();

    // --- LOGIKA PERGERAKAN ---
    let head = { ...snake[0] };
    if (direction === "LEFT") head.x -= box;
    if (direction === "RIGHT") head.x += box;
    if (direction === "UP") head.y -= box;
    if (direction === "DOWN") head.y += box;

    if (head.x < 0 || head.y < 0 || head.x >= canvas.width || head.y >= canvas.height || snake.some(s => s.x === head.x && s.y === head.y)) {
        gameOver();
        return;
    }

    if (head.x === food.x && head.y === food.y) {
        score++;
        document.getElementById("score").innerText = score;
        playSound(eatSound);
        food = spawnFood();
    } else {
        snake.pop();
    }
    snake.unshift(head);
}

function gameOver() {
    clearInterval(game);
    bgm.pause();
    bgm.currentTime = 0;
    playSound(hitSound);
    setTimeout(() => { playSound(gameoverSound); }, 500);
    const data = JSON.parse(localStorage.getItem("snakeScores")) || [];
    data.push({ name: playerName, score: score });
    localStorage.setItem("snakeScores", JSON.stringify(data));
    setTimeout(() => {
        alert(`GAME OVER!\nSkor ${playerName}: ${score}`);
        location.reload();
    }, 1500);
}

function loadHistory() {
    const data = JSON.parse(localStorage.getItem("snakeScores")) || [];
    const list = document.getElementById("scoreHistory");
    if (!list) return;
    list.innerHTML = "";
    data.slice(-5).reverse().forEach(d => {
        const li = document.createElement("li");
        li.innerHTML = `<b>${d.name}</b> <span>${d.score}</span>`;
        list.appendChild(li);
    });
}

function resetHistory() {
    if (confirm("Hapus semua riwayat skor?")) {
        localStorage.removeItem("snakeScores");
        loadHistory();
    }
}
loadHistory();