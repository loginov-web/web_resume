const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

const playerWidth = 42;
const playerHeight = 38;
let playerX = canvasWidth / 2 - playerWidth / 2;
const playerY = canvasHeight - 55;
let moveLeft = false;
let moveRight = false;
let playerSpeed = 4.5;

let lasers = [];
let enemies = [];
let stars = [];

let score = 0;
let level = 1;
let nextLevelScore = 30;
let enemyBaseSpeed = 1.1;
let enemySpawnRate = 0.015;
let lastShotTime = 0;
const shootCooldown = 280;

let gameState = 'MENU';
let gameInterval = null;

const startBtn = { x: canvasWidth / 2 - 130, y: canvasHeight / 2 - 25, w: 260, h: 50 };

initStars();
drawMenu();

function initStars() {
    stars = [];
    for (let i = 0; i < 45; i++) {
        stars.push({
            x: Math.random() * canvasWidth,
            y: Math.random() * canvasHeight,
            size: 1 + Math.random() * 2,
            speed: 0.3 + Math.random() * 0.8
        });
    }
}

function initGame() {
    playerX = canvasWidth / 2 - playerWidth / 2;
    lasers = [];
    enemies = [];
    score = 0;
    level = 1;
    nextLevelScore = 30;
    enemyBaseSpeed = 1.1;
    enemySpawnRate = 0.015;
    playerSpeed = 4.5;
    scoreDisplay.textContent = score;

    initStars();
    gameState = 'PLAYING';
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function gameTick() {
    if (gameState !== 'PLAYING') return;

    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvasHeight) {
            star.y = 0;
            star.x = Math.random() * canvasWidth;
        }
    });

    if (moveLeft && playerX > 0) playerX -= playerSpeed;
    if (moveRight && playerX < canvasWidth - playerWidth) playerX += playerSpeed;

    for (let i = lasers.length - 1; i >= 0; i--) {
        lasers[i].y -= 6.5;
        if (lasers[i].y < 0) {
            lasers.splice(i, 1);
        }
    }

    if (Math.random() < enemySpawnRate) {
        let isMeteor = Math.random() < 0.5;
        let size = isMeteor ? 35 + Math.floor(Math.random() * 15) : 36;
        enemies.push({
            x: 30 + Math.random() * (canvasWidth - 70),
            y: -50,
            w: size,
            h: size,
            type: isMeteor ? 'meteor' : 'ship',
            speed: enemyBaseSpeed + Math.random() * 0.6,

            seed: Math.random()
        });
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        let e = enemies[i];
        e.y += e.speed;

        if (e.y > canvasHeight) {
            triggerGameOver(e.type === 'meteor' ? 'Метеорит пробил атмосферу!' : 'Враг прорвал линию обороны!');
            return;
        }

        if (e.x < playerX + playerWidth && e.x + e.w > playerX && e.y < playerY + playerHeight && e.y + e.h > playerY) {
            triggerGameOver(e.type === 'meteor' ? 'Катастрофический удар метеорита!' : 'Ваш корабль превращен в космическую пыль!');
            return;
        }

        for (let j = lasers.length - 1; j >= 0; j--) {
            let l = lasers[j];
            if (l.x > e.x && l.x < e.x + e.w && l.y > e.y && l.y < e.y + e.h) {
                enemies.splice(i, 1);
                lasers.splice(j, 1);
                score++;
                scoreDisplay.textContent = score;

                if (score >= nextLevelScore) {
                    level++;
                    nextLevelScore += 30;
                    enemyBaseSpeed += 0.35;
                    enemySpawnRate += 0.003;
                    playerSpeed += 0.3;
                    showLevelUpNotification();
                }
                break;
            }
        }
    }

    drawScene();
}

function fireLaser() {
    const now = Date.now();
    if (now - lastShotTime >= shootCooldown) {
        lasers.push({ x: playerX + playerWidth / 2, y: playerY });
        lastShotTime = now;
    }
}

function triggerGameOver(reason) {
    gameState = 'GAMEOVER';
    if (gameInterval) clearInterval(gameInterval);
    drawGameOver(reason);
    window.sendGameScore(score);
}

function drawScene() {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    lasers.forEach(l => {
        ctx.fillStyle = 'rgba(0, 229, 255, 0.4)';
        ctx.fillRect(l.x - 4, l.y, 8, 15);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(l.x - 1, l.y + 2, 2, 11);
    });

    enemies.forEach(e => {
        ctx.save();
        ctx.translate(e.x, e.y);

        if (e.type === 'meteor') {

            let r = e.w / 2;
            ctx.fillStyle = '#5d4037';
            ctx.beginPath();
            ctx.arc(r, r, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#8d6e63';
            ctx.beginPath();
            ctx.arc(r - 3, r - 3, r - 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#4e342e';
            ctx.fillRect(r - 6, r - 4, 6, 5);
            ctx.fillRect(r + 4, r + 4, 5, 5);
            ctx.fillRect(r - 2, r + 6, 4, 4);

            ctx.fillStyle = '#a1887f';
            ctx.fillRect(r - 6, r + 1, 6, 1);
            ctx.fillRect(r + 4, r + 9, 5, 1);
        } else {

            ctx.fillStyle = '#b71c1c';
            ctx.fillRect(0, 4, e.w, 8);
            ctx.fillRect(4, 12, e.w - 8, 6);

            ctx.fillStyle = '#ff1744';
            ctx.beginPath();
            ctx.moveTo(e.w / 2, e.h);
            ctx.lineTo(8, 0);
            ctx.lineTo(e.w - 8, 0);
            ctx.fill();

            ctx.fillStyle = '#00e5ff';
            ctx.fillRect(e.w / 2 - 3, 6, 6, 6);

            ctx.fillStyle = '#90a4ae';
            ctx.fillRect(2, 12, 3, 8);
            ctx.fillRect(e.w - 5, 12, 3, 8);

            ctx.fillStyle = '#ffea00';
            ctx.fillRect(e.w / 2 - 5, -2, 3, 2);
            ctx.fillRect(e.w / 2 + 2, -2, 3, 2);
        }
        ctx.restore();
    });

    ctx.save();
    ctx.translate(playerX, playerY);

    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(0, playerHeight - 12, playerWidth, 12);

    ctx.fillStyle = '#00e676';
    ctx.beginPath();
    ctx.moveTo(playerWidth / 2, 0);
    ctx.lineTo(6, playerHeight);
    ctx.lineTo(playerWidth - 6, playerHeight);
    ctx.fill();

    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(playerWidth / 2 - 4, playerHeight / 2 - 4, 8, 10);

    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(2, playerHeight - 20, 4, 10);
    ctx.fillRect(playerWidth - 6, playerHeight - 20, 4, 10);

    ctx.fillStyle = Math.random() > 0.5 ? '#ff3d00' : '#ffea00';
    ctx.fillRect(playerWidth / 2 - 6, playerHeight, 3, 5);
    ctx.fillRect(playerWidth / 2 + 3, playerHeight, 3, 5);

    ctx.restore();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Сектор (Уровень): ${level}`, canvasWidth - 20, 30);
}

function drawMenu() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('ЗАПУСТИТЬ ДВИГАТЕЛИ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(11, 12, 16, 0.65)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvasWidth / 2, canvasHeight / 2 - 10);
}

function drawGameOver(reason) {
    ctx.fillStyle = 'rgba(11, 12, 16, 0.9)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
ctx.fillText(reason, canvasWidth / 2, canvasHeight / 2 - 60);
ctx.fillStyle = '#ffffff';
ctx.font = '20px sans-serif';
if (score === 0) {
ctx.fillText('Вы не набрали очков. Попробовать снова?', canvasWidth / 2, canvasHeight / 2 + 10);
} else {
ctx.fillText(`Уничтожено врагов: ${score}`, canvasWidth / 2, canvasHeight / 2 + 15);

}
ctx.fillStyle = '#23a55a';
ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 16px sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('СЫГРАТЬ СНОВА', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}
function showLevelUpNotification() {
drawScene();
ctx.fillStyle = '#f1c40f';
ctx.font = 'bold 28px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(`ГИПЕРПРЫЖОК В СЕКТОР ${level}!`, canvasWidth / 2, canvasHeight / 2);

if (gameInterval) clearInterval(gameInterval);
gameState = 'PAUSED';
setTimeout(() => {
gameState = 'PLAYING';
gameInterval = setInterval(gameTick, 1000 / 60);
}, 600);
}

canvas.addEventListener('click', (e) => {
const rect = canvas.getBoundingClientRect();
const mouseX = (e.clientX - rect.left) * (canvasWidth / rect.width);
const mouseY = (e.clientY - rect.top) * (canvasHeight / rect.height);
if (gameState === 'MENU' || gameState === 'GAMEOVER') {
if (mouseX >= startBtn.x && mouseX <= startBtn.x + startBtn.w &&
mouseY >= startBtn.y && mouseY <= startBtn.y + startBtn.h) {
initGame();
}
}
});
document.addEventListener('keydown', function(event) {
    const keyCode = event.code.toLowerCase();

    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'space'].includes(keyCode)) {
        if (gameState === 'PLAYING') {
            event.preventDefault();
        }
    }

    if (keyCode === 'keyp') {
        if (gameState === 'PLAYING') {
            gameState = 'PAUSED';
            clearInterval(gameInterval);
            drawPause();
        } else if (gameState === 'PAUSED') {
            gameState = 'PLAYING';
            gameInterval = setInterval(gameTick, 1000 / 60);
        }
        return;
    }

    if (gameState !== 'PLAYING') return;

    if (keyCode === 'arrowleft' || keyCode === 'keya') moveLeft = true;
    if (keyCode === 'arrowright' || keyCode === 'keyd') moveRight = true;
    if (keyCode === 'space') fireLaser();
});

document.addEventListener('keyup', function(event) {
const keyCode = event.code.toLowerCase();
if (keyCode === 'arrowleft' || keyCode === 'keya') moveLeft = false;
if (keyCode === 'arrowright' || keyCode === 'keyd') moveRight = false;
});
