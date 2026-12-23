const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

const paddleWidth = 12;
const paddleHeight = 90;
const ballRadius = 8;

let pY = canvasHeight / 2 - paddleHeight / 2;
let pUp = false;
let pDown = false;
const playerSpeed = 8;

let aiY = canvasHeight / 2 - paddleHeight / 2;
let baseAiSkill = 4.5;
let aiSkill = baseAiSkill;

let bX = canvasWidth / 2;
let bY = canvasHeight / 2;
let baseBallSpeed = 5.5;
let bVx = baseBallSpeed;
let bVy = 5;

let pScore = 0;
let aiScore = 0;
let maxScoreAchieved = 0;

let gameState = 'MENU';
let gameInterval = null;

const startBtn = { x: canvasWidth / 2 - 100, y: canvasHeight / 2 + 50, w: 200, h: 50 };

drawMenu();

function initGame() {
    pY = canvasHeight / 2 - paddleHeight / 2;
    aiY = canvasHeight / 2 - paddleHeight / 2;

    pScore = 0;
    aiScore = 0;
    maxScoreAchieved = 0;
    aiSkill = baseAiSkill;

    resetBall(1);
    scoreDisplay.textContent = pScore;

    gameState = 'PLAYING';

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function gameTick() {
    if (gameState !== 'PLAYING') return;

    if (pUp && pY > 0) pY -= playerSpeed;
    if (pDown && pY < canvasHeight - paddleHeight) pY += playerSpeed;

    const aiTarget = bY - paddleHeight / 2;
    if (aiY < aiTarget) {
        aiY = Math.min(canvasHeight - paddleHeight, aiY + aiSkill);
    } else if (aiY > aiTarget) {
        aiY = Math.max(0, aiY - aiSkill);
    }

    bX += bVx;
    bY += bVy;

    if (bY <= ballRadius || bY >= canvasHeight - ballRadius) {
        bVy = -bVy;
    }

    if (bX - ballRadius <= 20 + paddleWidth && bX > 20) {
        if (bY > pY && bY < pY + paddleHeight) {
            bVx = Math.abs(bVx);
            bX = 20 + paddleWidth + ballRadius;

            const relativeIntersectY = (pY + (paddleHeight / 2)) - bY;
            const normalizedIntersectY = relativeIntersectY / (paddleHeight / 2);
            bVy = -normalizedIntersectY * 6;
        }
    }

    if (bX + ballRadius >= canvasWidth - 20 - paddleWidth && bX < canvasWidth - 20) {
        if (bY > aiY && bY < aiY + paddleHeight) {
            bVx = -Math.abs(bVx);
            bX = canvasWidth - 20 - paddleWidth - ballRadius;

            const relativeIntersectY = (aiY + (paddleHeight / 2)) - bY;
            const normalizedIntersectY = relativeIntersectY / (paddleHeight / 2);
            bVy = -normalizedIntersectY * 6;
        }
    }

    if (bX < 0) {
        aiScore++;
        checkMatchOver();
    } else if (bX > canvasWidth) {
        pScore++;
        if (pScore > maxScoreAchieved) maxScoreAchieved = pScore;
        scoreDisplay.textContent = pScore;

        checkMatchOver();
        if (gameState === 'PLAYING') {
            showLevelUpNotification();
        }
    }

    if (gameState === 'PLAYING') {
        drawScene();
    }
}

function resetBall(direction) {
    bX = canvasWidth / 2;
    bY = canvasHeight / 2;

    const currentBallSpeed = baseBallSpeed + (pScore * 1.3);
    aiSkill = baseAiSkill + (pScore * 0.9);

    bVx = direction * currentBallSpeed;
    bVy = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 3);
}

function checkMatchOver() {
    const scoreDifference = Math.abs(pScore - aiScore);

    if (scoreDifference >= 5) {
        gameState = 'GAMEOVER';
        clearInterval(gameInterval);
        drawGameOver();
        window.sendGameScore(maxScoreAchieved);
    } else {
        resetBall(bX < 0 ? 1 : -1);
    }
}
function drawScene() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(canvasWidth / 2, 0);
    ctx.lineTo(canvasWidth / 2, canvasHeight);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.font = 'bold 90px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${pScore} : ${aiScore}`, canvasWidth / 2, canvasHeight / 2);

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(20, pY, paddleWidth, paddleHeight);

    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(canvasWidth - 20 - paddleWidth, aiY, paddleWidth, paddleHeight);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bX, bY, ballRadius, 0, Math.PI * 2);
    ctx.fill();

    const diff = Math.abs(pScore - aiScore);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Разница в счёте: ${diff} из 5`, 20, 35);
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
    ctx.fillText('НАЧАТЬ МАТЧ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.65)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvasWidth / 2, canvasHeight / 2 - 10);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.9)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const userWon = pScore > aiScore;

    if (maxScoreAchieved === 0) {
        ctx.fillStyle = '#ff4d4d';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ВЫ НЕ НАБРАЛИ ОЧКОВ', canvasWidth / 2, canvasHeight / 2 - 60);

        ctx.fillStyle = '#ffffff';
        ctx.font = '20px sans-serif';
        ctx.fillText('Попробовать снова?', canvasWidth / 2, canvasHeight / 2 - 10);
    } else {
        ctx.fillStyle = userWon ? '#23a55a' : '#ff4d4d';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(userWon ? 'МАТЧ ВЫИГРАН!' : 'МАТЧ ПРОИГРАН!', canvasWidth / 2, canvasHeight / 2 - 60);

        ctx.fillStyle = '#ffffff';
        ctx.font = '20px sans-serif';
        ctx.fillText(`Итоговый счёт матча: ${pScore} — ${aiScore}`, canvasWidth / 2, canvasHeight / 2 - 15);
        ctx.fillStyle = '#f1c40f';
        ctx.fillText(`Ваш рекорд (макс. счёт): ${maxScoreAchieved}`, canvasWidth / 2, canvasHeight / 2 + 15);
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
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ГОЛ! СКОРОСТЬ ВЫШЕ!', canvasWidth / 2, canvasHeight / 2);

    if (gameInterval) clearInterval(gameInterval);
    gameState = 'PAUSED';

    setTimeout(() => {
        if (gameState !== 'PAUSED') return;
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

    if (['arrowup', 'arrowdown', 'space'].includes(keyCode)) {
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

    if (keyCode === 'arrowup' || keyCode === 'keyw') pUp = true;
    if (keyCode === 'arrowdown' || keyCode === 'keys') pDown = true;
});

document.addEventListener('keyup', function(event) {
    const keyCode = event.code.toLowerCase();
    if (keyCode === 'arrowup' || keyCode === 'keyw') pUp = false;
    if (keyCode === 'arrowdown' || keyCode === 'keys') pDown = false;
});
