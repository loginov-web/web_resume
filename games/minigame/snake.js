const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const gridSize = 20;
const tileCountX = canvas.width / gridSize;
const tileCountY = canvas.height / gridSize;

let snake = [];
let dx = 1;
let dy = 0;
let foodX = 0;
let foodY = 0;
let score = 0;

let level = 1;
let baseSpeed = 120;
let currentSpeed = baseSpeed;
let nextLevelScore = 5;

let gameState = 'MENU';
let gameTimeout = null;

const startBtn = { x: canvas.width / 2 - 100, y: canvas.height / 2 - 25, w: 200, h: 50 };

drawMenu();

function initGame() {
    snake = [
        { x: 20, y: 12 },
        { x: 19, y: 12 },
        { x: 18, y: 12 }
    ];
    dx = 1;
    dy = 0;
    score = 0;
    level = 1;
    currentSpeed = baseSpeed;
    nextLevelScore = 5;
    scoreDisplay.textContent = score;

    generateFood();
    gameState = 'PLAYING';
    runGameLoop();
}

function runGameLoop() {
    if (gameState !== 'PLAYING') return;

    moveSnake();

    if (checkGameOver()) {
        gameState = 'GAMEOVER';
        drawGameOver();

        window.sendGameScore(score);

        return;
    }

    checkFoodCollision();
    drawGame();

    gameTimeout = setTimeout(runGameLoop, currentSpeed);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);
    snake.pop();
}

function checkGameOver() {
    const head = snake[0];
    if (head.x < 0 || head.x >= tileCountX || head.y < 0 || head.y >= tileCountY) return true;
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) return true;
    }
    return false;
}

function checkFoodCollision() {
    const head = snake[0];
    if (head.x === foodX && head.y === foodY) {
        score++;
        scoreDisplay.textContent = score;

        snake.push({ ...snake[snake.length - 1] });
        generateFood();

        if (score >= nextLevelScore) {
            level++;
            nextLevelScore += 5;

            currentSpeed = Math.max(40, Math.floor(currentSpeed * 0.88));

            showLevelUpNotification();
        }
    }
}

function generateFood() {
    foodX = Math.floor(Math.random() * tileCountX);
    foodY = Math.floor(Math.random() * tileCountY);
    snake.forEach(part => {
        if (part.x === foodX && part.y === foodY) generateFood();
    });
}

function drawGame() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ff4d4d';
    ctx.fillRect(foodX * gridSize, foodY * gridSize, gridSize - 2, gridSize - 2);

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#2ec46f' : '#23a55a';
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Уровень: ${level}`, canvas.width - 20, 30);
}

function drawMenu() {
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('НАЧАТЬ ИГРУ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvas.width / 2, canvas.height / 2 - 10);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#949ba4';
    ctx.fillText('Нажмите Пробел для продолжения', canvas.width / 2, canvas.height / 2 + 25);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ИГРА ОКОНЧЕНА', canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Вы набрали: ${score} очков`, canvas.width / 2, canvas.height / 2);

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y + 60, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ИГРАТЬ СНОВА', startBtn.x + startBtn.w / 2, startBtn.y + 60 + startBtn.h / 2);
}

let notificationTimeout = null;
function showLevelUpNotification() {

    drawGame();
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`УРОВЕНЬ ${level}! СКОРОСТЬ ВЫШЕ!`, canvas.width / 2, canvas.height / 2);

    if (gameTimeout) clearTimeout(gameTimeout);
    gameState = 'PAUSED';

    setTimeout(() => {
        gameState = 'PLAYING';
        runGameLoop();
    }, 500);
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    if (gameState === 'MENU' || gameState === 'GAMEOVER') {
        const btnY = gameState === 'MENU' ? startBtn.y : startBtn.y + 60;
        if (mouseX >= startBtn.x && mouseX <= startBtn.x + startBtn.w &&
            mouseY >= btnY && mouseY <= btnY + startBtn.h) {
            initGame();
        }
    }
});

document.addEventListener('keydown', function(event) {

    const keyCode = event.code.toLowerCase();

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space'].includes(keyCode)) {
        if (gameState === 'PLAYING') {
            event.preventDefault();
        }
    }

    if (keyCode === 'space') {
        event.preventDefault();
        if (gameState === 'PLAYING') {
            gameState = 'PAUSED';
            if (gameTimeout) clearTimeout(gameTimeout);
            drawPause();
        } else if (gameState === 'PAUSED') {
            gameState = 'PLAYING';
            runGameLoop();
        }
        return;
    }

    if (gameState !== 'PLAYING') return;

    if ((keyCode === 'arrowup' || keyCode === 'keyw') && dy === 0) {
        dx = 0;
        dy = -1;
    }

    else if ((keyCode === 'arrowdown' || keyCode === 'keys') && dy === 0) {
        dx = 0;
        dy = 1;
    }

    else if ((keyCode === 'arrowleft' || keyCode === 'keya') && dx === 0) {
        dx = -1;
        dy = 0;
    }

    else if ((keyCode === 'arrowright' || keyCode === 'keyd') && dx === 0) {
        dx = 1;
        dy = 0;
    }
});
