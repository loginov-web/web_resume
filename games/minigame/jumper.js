const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;
const horizonY = 400;

const ufoX = 100;
let ufoY = horizonY - 45;
let ufoVelocity = 0;
let isGrounded = true;
const gravity = 0.6;
const jumpForce = -14;

let obstacles = [];
let grassBlades = [];
let score = 0;

let level = 1;
let currentSpeed = 6;
let spawnRate = 0.015;
let nextLevelScore = 25;

let gameState = 'MENU';
let gameInterval = null;

const startBtn = { x: canvasWidth / 2 - 100, y: canvasHeight / 2 + 50, w: 200, h: 50 };

initGrass();
drawMenu();

function initGrass() {
    grassBlades = [];
    for (let i = 0; i < 25; i++) {
        grassBlades.push({
            x: Math.random() * canvasWidth,
            y: horizonY + 5 + Math.random() * 80,
            w: 2 + Math.random() * 3,
            h: 6 + Math.random() * 8
        });
    }
}

function initGame() {
    ufoY = horizonY - 45;
    ufoVelocity = 0;
    isGrounded = true;
    obstacles = [];
    score = 0;
    level = 1;
    currentSpeed = 6;
    spawnRate = 0.015;
    nextLevelScore = 25;
    scoreDisplay.textContent = score;

    initGrass();
    gameState = 'PLAYING';

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function gameTick() {
    if (gameState !== 'PLAYING') return;

    ufoVelocity += gravity;
    ufoY += ufoVelocity;

    if (ufoY >= horizonY - 45) {
        ufoY = horizonY - 45;
        ufoVelocity = 0;
        isGrounded = true;
    }

    grassBlades.forEach(blade => {
        blade.x -= currentSpeed;
        if (blade.x + blade.w < 0) {
            blade.x = canvasWidth;
            blade.y = horizonY + 5 + Math.random() * 80;
        }
    });

    if (Math.random() < spawnRate && (obstacles.length === 0 || obstacles[obstacles.length - 1].x < canvasWidth - 250)) {
        const isCow = Math.random() < 0.3;
        if (isCow) {
            obstacles.push({ x: canvasWidth, w: 34, h: 25, type: 'cow', collected: false });
        } else {
            obstacles.push({ x: canvasWidth, w: 24, h: 50 + Math.random() * 30, type: 'tree', collected: false });
        }
    }

    let drawingBeam = false;
    let beamTargetX = 0;

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obj = obstacles[i];
        obj.x -= currentSpeed;

        if (obj.type === 'cow' && !obj.collected && obj.x < ufoX + 34 && obj.x + obj.w > ufoX && !isGrounded) {
            drawingBeam = true;
            beamTargetX = obj.x + (obj.w / 2);
            obj.collected = true;
            score += 3;
            scoreDisplay.textContent = score;
            checkLevelUp();
        }

        if (!obj.collected) {
            if (obj.x < ufoX + 34 && obj.x + obj.w > ufoX && ufoY + 24 > horizonY - obj.h) {
                gameState = 'GAMEOVER';
                clearInterval(gameInterval);
                drawGameOver();
                window.sendGameScore(score);
                return;
            }
        }

        if (obj.x + obj.w < 0) {
            obstacles.splice(i, 1);
            if (obj.type === 'tree') {
                score++;
                scoreDisplay.textContent = score;
                checkLevelUp();
            }
        }
    }

    drawScene(drawingBeam, beamTargetX);
}

function checkLevelUp() {
    if (score >= nextLevelScore) {
        level++;
        nextLevelScore += 25;
        currentSpeed += 0.7;
        spawnRate += 0.002;
    }
}
function drawScene(drawingBeam, beamX) {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#388e3c';
    grassBlades.forEach(blade => {
        ctx.fillRect(blade.x, blade.y, blade.w, blade.h);
    });

    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(canvasWidth, horizonY);
    ctx.stroke();

    obstacles.forEach(obj => {
        ctx.save();
        ctx.translate(obj.x, horizonY - obj.h);

        if (obj.type === 'tree') {
            ctx.fillStyle = '#8d6e63';
            ctx.fillRect(obj.w / 2 - 4, obj.h - 22, 8, 22);
            ctx.fillStyle = '#2e7d32';
            ctx.beginPath();
            ctx.moveTo(0, obj.h - 18);
            ctx.lineTo(obj.w, obj.h - 18);
            ctx.lineTo(obj.w / 2, 0);
            ctx.fill();
        } else if (!obj.collected) {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(6, 4, 22, 14);
            ctx.fillStyle = '#000000'; ctx.fillRect(10, 6, 5, 5); ctx.fillRect(18, 10, 6, 4);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(8, 18, 3, 7); ctx.fillRect(13, 18, 3, 7); ctx.fillRect(19, 18, 3, 7); ctx.fillRect(24, 18, 3, 7);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(24, 0, 8, 8);
            ctx.fillStyle = '#ff8a80'; ctx.fillRect(28, 4, 4, 4);
            ctx.fillStyle = '#000000'; ctx.fillRect(26, 2, 2, 2);
        }
        ctx.restore();
    });

    if (drawingBeam) {
        ctx.fillStyle = 'rgba(0, 230, 118, 0.35)';
        ctx.beginPath();
        ctx.moveTo(ufoX + 17, ufoY + 20);
        ctx.lineTo(beamX - 25, horizonY);
        ctx.lineTo(beamX + 25, horizonY);
        ctx.fill();
    }

    ctx.save();
    ctx.translate(ufoX, ufoY);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.7)';
    ctx.beginPath(); ctx.arc(17, 12, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#00e676';
    ctx.beginPath(); ctx.arc(17, 10, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b0bec5';
    ctx.beginPath(); ctx.ellipse(17, 18, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = drawingBeam ? '#00e676' : '#ffeb3b';
    ctx.beginPath(); ctx.arc(6, 18, 1.5, 0, Math.PI * 2); ctx.arc(17, 19, 1.5, 0, Math.PI * 2); ctx.arc(28, 18, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Уровень: ${level}`, canvasWidth - 20, 35);
}

function drawMenu() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ВЗЛЕТЕТЬ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(11, 12, 14, 0.65)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvasWidth / 2, canvasHeight / 2 - 10);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(11, 12, 14, 0.85)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('КРУШЕНИЕ ТАРЕЛКИ', canvasWidth / 2, canvasHeight / 2 - 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Счёт: ${score}`, canvasWidth / 2, canvasHeight / 2);
    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('НОВАЯ ПОПЫТКА', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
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
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space'].includes(keyCode)) {
        if (gameState === 'PLAYING') event.preventDefault();
    }
    if (keyCode === 'space') {
        event.preventDefault();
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
    if ((keyCode === 'arrowup' || keyCode === 'keyw') && isGrounded) {
        ufoVelocity = jumpForce;
        isGrounded = false;
    }
});
