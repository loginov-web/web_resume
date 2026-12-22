const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

let paddleWidth = 90;
const paddleHeight = 12;
let padX = canvasWidth / 2 - paddleWidth / 2;
let padLeft = false;
let padRight = false;
let playerSpeed = 8;

const ballRadius = 8;
let ballX = canvasWidth / 2;
let ballY = canvasHeight - 50;
let baseBallSpeed = 4.5;
let ballVx = baseBallSpeed;
let ballVy = -baseBallSpeed;

let bricks = [];
const brickWidth = 80;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetTop = 40;
const brickOffsetLeft = 45;
const brickCols = 8;
const brickRows = 4;

let brickOffsetY = 0;
let baseBrickDropSpeed = 0.05;
let brickDropSpeed = baseBrickDropSpeed;

let score = 0;
let lives = 3;

let gameState = 'MENU';
let gameInterval = null;

const startBtn = { x: canvasWidth / 2 - 100, y: canvasHeight / 2 + 50, w: 200, h: 50 };

drawMenu();

function initGame() {
    padX = canvasWidth / 2 - paddleWidth / 2;
    resetBallAndPaddle();

    score = 0;
    lives = 3;
    brickOffsetY = 0;
    brickDropSpeed = baseBrickDropSpeed;
    playerSpeed = 8;
    scoreDisplay.textContent = score;

    generateBricks();

    gameState = 'PLAYING';
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function generateBricks() {
    bricks = [];
    for (let c = 0; c < brickCols; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRows; r++) {

            let colors = ['#ff4d4d', '#23a55a', '#00e5ff', '#ffeb3b'];
            let randomColor = colors[Math.floor(Math.random() * colors.length)];
            bricks[c][r] = { x: 0, y: 0, show: 1, color: randomColor };
        }
    }
}

function checkAndRegenerateBricks() {
    let anyBrickLeft = false;
    for (let c = 0; c < brickCols; c++) {
        for (let r = 0; r < brickRows; r++) {
            if (bricks[c][r].show === 1) anyBrickLeft = true;
        }
    }

    if (!anyBrickLeft) {
        brickOffsetY = 0;
        generateBricks();
        showNotification("ВОЛНА ЗАЧИЩЕНА! ОЧЕНЬ СКОРО...");
    }
}

function resetBallAndPaddle() {
    ballX = canvasWidth / 2;
    ballY = canvasHeight - 40;

    let currentSpeed = baseBallSpeed + (score * 0.15);
    ballVx = (Math.random() > 0.5 ? 1 : -1) * (currentSpeed * 0.7);
    ballVy = -currentSpeed;
    padX = canvasWidth / 2 - paddleWidth / 2;
}

function gameTick() {
    if (gameState !== 'PLAYING') return;

    if (padRight && padX < canvasWidth - paddleWidth) padX += playerSpeed;
    if (padLeft && padX > 0) padX -= playerSpeed;

    brickOffsetY += brickDropSpeed;

    ballX += ballVx;
    ballY += ballVy;

    if (ballX <= ballRadius || ballX >= canvasWidth - ballRadius) {
        ballVx = -ballVx;
    }

    if (ballY <= ballRadius) {
        ballVy = -ballVy;
    }

    if (ballY + ballRadius >= canvasHeight - 25 && ballY < canvasHeight - 25 + paddleHeight) {
        if (ballX > padX && ballX < padX + paddleWidth) {
            ballVy = -Math.abs(ballVy);
            ballY = canvasHeight - 25 - ballRadius;

            let hitPoint = ballX - (padX + paddleWidth / 2);
            ballVx = hitPoint * 0.15;
        }
    }

    if (ballY > canvasHeight) {
        lives--;
        if (lives <= 0) {
            triggerGameOver("ЖИЗНИ ЗАКОНЧИЛИСЬ");
            return;
        } else {
            resetBallAndPaddle();
        }
    }

    for (let c = 0; c < brickCols; c++) {
        for (let r = 0; r < brickRows; r++) {
            let b = bricks[c][r];
            if (b.show === 1) {

                let bx = c * (brickWidth + brickPadding) + brickOffsetLeft;
                let by = r * (brickHeight + brickPadding) + brickOffsetTop + brickOffsetY;
                b.x = bx;
                b.y = by;

                if (by + brickHeight >= canvasHeight - 35) {
                    triggerGameOver("БЛОКИ РАЗДАВИЛИ ВАС");
                    return;
                }

                if (ballX > bx && ballX < bx + brickWidth && ballY > by && ballY < by + brickHeight) {
                    ballVy = -ballVy;
                    b.show = 0;
                    score++;
                    scoreDisplay.textContent = score;

                    brickDropSpeed += 0.005;
                    playerSpeed += 0.2;

                    checkAndRegenerateBricks();
                }
            }
        }
    }

    drawScene();
}

function triggerGameOver(reason) {
    gameState = 'GAMEOVER';
    if (gameInterval) clearInterval(gameInterval);
    drawGameOver(reason);
    window.sendGameScore(score);
}

function drawScene() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    for (let c = 0; c < brickCols; c++) {
        for (let r = 0; r < brickRows; r++) {
            let b = bricks[c][r];
            if (b.show === 1) {
                let bx = c * (brickWidth + brickPadding) + brickOffsetLeft;
                let by = r * (brickHeight + brickPadding) + brickOffsetTop + brickOffsetY;

                ctx.fillStyle = b.color;
                ctx.fillRect(bx, by, brickWidth, brickHeight);

                ctx.strokeStyle = '#111214';
                ctx.lineWidth = 2;
                ctx.strokeRect(bx, by, brickWidth, brickHeight);
            }
        }
    }

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(padX, canvasHeight - 25, paddleWidth, paddleHeight);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`❤️ Сердца: ${lives}`, 20, 30);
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
    ctx.fillText('ЗАПУСТИТЬ ШАР', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.65)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvasWidth / 2, canvasHeight / 2 - 10);
}

function drawGameOver(reason) {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.9)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ИГРА ОКОНЧЕНА', canvasWidth / 2, canvasHeight / 2 - 60);

    ctx.fillStyle = '#949ba4';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Причина: ${reason}`, canvasWidth / 2, canvasHeight / 2 - 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    if (score === 0) {
        ctx.fillText('Вы не набрали очков. Попробовать снова?', canvasWidth / 2, canvasHeight / 2 + 15);
    } else {
        ctx.fillText(`Уничтожено блоков: ${score}`, canvasWidth / 2, canvasHeight / 2 + 15);
    }

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СЫГРАТЬ СНОВА', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function showNotification(text) {
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);
}

canvas.addEventListener('mousemove', (e) => {
    if (gameState !== 'PLAYING') return;
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) * (canvasWidth / rect.width);

if (relX > paddleWidth / 2 && relX < canvasWidth - paddleWidth / 2) {
padX = relX - paddleWidth / 2;
}
});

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
if (['arrowleft', 'arrowright', 'space'].includes(keyCode)) {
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
if (keyCode === 'arrowleft' || keyCode === 'keya') padLeft = true;
if (keyCode === 'arrowright' || keyCode === 'keyd') padRight = true;
});
document.addEventListener('keyup', function(event) {
const keyCode = event.code.toLowerCase();
if (keyCode === 'arrowleft' || keyCode === 'keya') padLeft = false;
if (keyCode === 'arrowright' || keyCode === 'keyd') padRight = false;
});
