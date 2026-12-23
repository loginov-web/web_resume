const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('currentScore');

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;
const groundY = 432;
const TOTAL_LEVELS = 4;

let gameState = 'MENU';
let gameInterval = null;
let score = 0;
let nutsCount = 0;
let level = 1;
let cameraX = 0;
let levelWidth = 2800;
let walkFrame = 0;
let animTime = 0;
let isWinter = false;
let bonusToastTimer = 0;
let bonusToastText = '';

const startBtn = { x: canvasWidth / 2 - 115, y: canvasHeight / 2 + 45, w: 230, h: 50 };

const player = {
    x: 80, y: groundY - 56, w: 36, h: 56,
    vx: 0, vy: 0, speed: 4.6, jumpForce: -13,
    grounded: false, facing: 1, hp: 3, maxHp: 5, invuln: 0,
    shovelTimer: 0, shovelCooldown: 0
};

const keys = { left: false, right: false };
let wrenches = [];
let nuts = [];
let snowflakes = [];
let platforms = [];
let pits = [];
let furnaces = [];
let bubblingTanks = [];
let cranes = [];
let helperWorker = null;
let sweepers = [];
let mutterWorkers = [];
let enemies = [];
let boss = null;
let lastThrow = 0;

drawMenu();

function initGame() {
    score = 0;
    nutsCount = 0;
    level = 1;
    player.hp = 3;
    bonusToastTimer = 0;
    scoreDisplay.textContent = score;
    loadLevel(level);
    gameState = 'PLAYING';
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function initSnow() {
    snowflakes = [];
    for (let i = 0; i < 75; i++) {
        snowflakes.push({
            x: Math.random() * canvasWidth,
            y: Math.random() * canvasHeight,
            r: 1.5 + Math.random() * 2.5,
            vy: 0.9 + Math.random() * 1.4,
            vx: -0.4 + Math.random() * 0.8
        });
    }
}

function createNuts(list) {
    return list.map(pt => ({ x: pt.x, y: pt.y, collected: false, phase: Math.random() * 6 }));
}
function loadLevel(lvl) {
    cameraX = 0;
    wrenches = [];
    isWinter = (lvl === 3);
    if (isWinter) initSnow();

    player.x = 80;
    player.y = groundY - player.h;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.invuln = 0;
    player.shovelTimer = 0;
    player.shovelCooldown = 0;

    if (lvl === 1) {
        levelWidth = 2750;
        pits = [{ x: 520, w: 125 }, { x: 1260, w: 140 }, { x: 1980, w: 135 }];
        furnaces = [{ x: 140 }, { x: 960 }, { x: 1760 }];
        bubblingTanks = [{ x: 710 }, { x: 1470 }, { x: 2180 }];
        cranes = [
            { x: 230, w: 480, trolleyX: 140, dir: 1, cableLen: 155, hasLadle: true, dx: 0 },
            { x: 1180, w: 540, trolleyX: 260, dir: -1, cableLen: 75, hasLadle: false, dx: 0 },
            { x: 1880, w: 480, trolleyX: 160, dir: 1, cableLen: 155, hasLadle: true, dx: 0 }
        ];
        helperWorker = { x: 665, y: groundY - 42, timer: 140, coughTimer: 0 };
        sweepers = [
            { x: 870, phase: 0 },
            { x: 1620, phase: 1.5 },
            { x: 1665, phase: 3.1 }
        ];
        mutterWorkers = [
            { x: 1080, minX: 1030, maxX: 1220, vx: 0.75, step: 0, buff: false },
            { x: 1740, minX: 1700, maxX: 1940, vx: -0.65, step: 2, buff: true }
        ];
        platforms = [
            { x: 260, y: 335, w: 145, h: 18 },
            { x: 490, y: 280, w: 155, h: 18 },
            { x: 820, y: 325, w: 150, h: 18 },
            { x: 1240, y: 295, w: 165, h: 18 },
            { x: 1580, y: 260, w: 150, h: 18 },
            { x: 1960, y: 300, w: 160, h: 18 },
            { x: 2240, y: 265, w: 145, h: 18 }
        ];
        nuts = createNuts([
            { x: 305, y: 305 }, { x: 355, y: 305 }, { x: 540, y: 245 }, { x: 595, y: 245 },
            { x: 865, y: 290 }, { x: 920, y: 290 }, { x: 1290, y: 260 }, { x: 1350, y: 260 },
            { x: 1630, y: 225 }, { x: 1680, y: 225 }, { x: 2010, y: 265 }, { x: 2285, y: 230 },
            { x: 2335, y: 230 }
        ]);
        enemies = [
            createRobot(380, groundY - 54, 290, 490, 1.4),
            createRobot(870, 325 - 54, 825, 955, 1.3),
            createRobot(1100, groundY - 54, 1020, 1230, 1.6),
            createRobot(1680, groundY - 54, 1540, 1940, 1.7),
            createRobot(2260, groundY - 54, 2140, 2380, 1.8)
        ];
        boss = createBoss(2540, groundY - 102, 82, 102, 5, 'shovel', false);
    } else if (lvl === 2) {
        levelWidth = 3050;
        pits = [{ x: 450, w: 135 }, { x: 1040, w: 145 }, { x: 1680, w: 145 }, { x: 2320, w: 140 }];
        furnaces = [{ x: 130 }, { x: 820 }, { x: 1480 }, { x: 2120 }];
        bubblingTanks = [{ x: 640 }, { x: 1250 }, { x: 1890 }, { x: 2520 }];
        cranes = [
            { x: 210, w: 500, trolleyX: 180, dir: 1, cableLen: 65, hasLadle: false, dx: 0 },
            { x: 960, w: 560, trolleyX: 280, dir: -1, cableLen: 155, hasLadle: true, dx: 0 },
            { x: 1620, w: 520, trolleyX: 140, dir: 1, cableLen: 75, hasLadle: false, dx: 0 },
            { x: 2240, w: 480, trolleyX: 210, dir: -1, cableLen: 155, hasLadle: true, dx: 0 }
        ];
        helperWorker = { x: 605, y: groundY - 42, timer: 180, coughTimer: 0 };
        sweepers = [
            { x: 760, phase: 0.5 },
            { x: 805, phase: 2.2 },
            { x: 1410, phase: 1.1 },
            { x: 2050, phase: 2.7 }
        ];
        mutterWorkers = [
            { x: 900, minX: 850, maxX: 1010, vx: 0.8, step: 1, buff: true },
            { x: 1940, minX: 1860, maxX: 2260, vx: -0.75, step: 3, buff: false }
        ];
        platforms = [
            { x: 240, y: 335, w: 135, h: 18 },
            { x: 430, y: 275, w: 155, h: 18 },
            { x: 740, y: 315, w: 145, h: 18 },
            { x: 1020, y: 280, w: 165, h: 18 },
            { x: 1340, y: 245, w: 150, h: 18 },
            { x: 1660, y: 295, w: 165, h: 18 },
            { x: 1980, y: 255, w: 150, h: 18 },
            { x: 2300, y: 295, w: 165, h: 18 }
        ];
        nuts = createNuts([
            { x: 285, y: 300 }, { x: 330, y: 300 }, { x: 480, y: 240 }, { x: 535, y: 240 },
            { x: 790, y: 280 }, { x: 1070, y: 245 }, { x: 1130, y: 245 }, { x: 1390, y: 210 },
            { x: 1710, y: 260 }, { x: 1765, y: 260 }, { x: 2030, y: 220 }, { x: 2355, y: 260 },
            { x: 2410, y: 260 }
        ]);
        enemies = [
            createRobot(330, groundY - 54, 240, 420, 1.8),
            createRobot(790, 315 - 54, 745, 875, 1.7),
            createRobot(910, groundY - 54, 780, 1010, 2.0),
            createRobot(1380, 245 - 54, 1345, 1475, 1.8),
            createRobot(1520, groundY - 54, 1360, 1650, 2.1),
            createRobot(2020, groundY - 54, 1860, 2280, 2.1),
            createRobot(2560, groundY - 54, 2490, 2690, 2.2)
        ];
        boss = createBoss(2820, groundY - 110, 88, 110, 7, 'broom', false);
    }
    else if (lvl === 3) {
        levelWidth = 3300;
        pits = [{ x: 470, w: 140 }, { x: 1120, w: 150 }, { x: 1780, w: 150 }, { x: 2460, w: 145 }];
        furnaces = [{ x: 140 }, { x: 860 }, { x: 1540 }, { x: 2220 }, { x: 2740 }];
        bubblingTanks = [{ x: 670 }, { x: 1330 }, { x: 1990 }, { x: 2650 }];
        cranes = [
            { x: 220, w: 520, trolleyX: 200, dir: 1, cableLen: 155, hasLadle: true, dx: 0 },
            { x: 1040, w: 560, trolleyX: 290, dir: -1, cableLen: 70, hasLadle: false, dx: 0 },
            { x: 1700, w: 540, trolleyX: 160, dir: 1, cableLen: 155, hasLadle: true, dx: 0 },
            { x: 2380, w: 520, trolleyX: 240, dir: -1, cableLen: 75, hasLadle: false, dx: 0 }
        ];
        helperWorker = { x: 1290, y: groundY - 42, timer: 120, coughTimer: 0 };
        sweepers = [
            { x: 630, phase: 0.2 },
            { x: 1480, phase: 1.4 },
            { x: 1525, phase: 2.9 },
            { x: 2340, phase: 0.9 }
        ];
        mutterWorkers = [
            { x: 760, minX: 680, maxX: 980, vx: 0.85, step: 0, buff: false },
            { x: 2060, minX: 1960, maxX: 2400, vx: -0.7, step: 2, buff: true }
        ];
        platforms = [
            { x: 250, y: 335, w: 135, h: 18 },
            { x: 455, y: 280, w: 160, h: 18 },
            { x: 780, y: 320, w: 145, h: 18 },
            { x: 1105, y: 280, w: 170, h: 18 },
            { x: 1420, y: 240, w: 150, h: 18 },
            { x: 1765, y: 290, w: 170, h: 18 },
            { x: 2080, y: 250, w: 150, h: 18 },
            { x: 2445, y: 295, w: 170, h: 18 },
            { x: 2740, y: 325, w: 150, h: 18 }
        ];
        nuts = createNuts([
            { x: 295, y: 300 }, { x: 345, y: 300 }, { x: 505, y: 245 }, { x: 565, y: 245 },
            { x: 830, y: 285 }, { x: 1160, y: 245 }, { x: 1220, y: 245 }, { x: 1470, y: 205 },
            { x: 1820, y: 255 }, { x: 1880, y: 255 }, { x: 2130, y: 215 }, { x: 2500, y: 260 },
            { x: 2790, y: 290 }
        ]);
        enemies = [
            createRobot(350, groundY - 54, 240, 440, 2.1),
            createRobot(830, 320 - 54, 785, 915, 2.0),
            createRobot(970, groundY - 54, 820, 1090, 2.3),
            createRobot(1460, 240 - 54, 1425, 1555, 2.1),
            createRobot(1600, groundY - 54, 1440, 1750, 2.4),
            createRobot(2140, groundY - 54, 1960, 2420, 2.3),
            createRobot(2780, 325 - 54, 2745, 2875, 2.2)
        ];
        boss = createBoss(3060, groundY - 122, 96, 122, 10, 'crowbar', false);
    } else {
        levelWidth = 3500;
        pits = [{ x: 480, w: 140 }, { x: 1140, w: 150 }, { x: 1820, w: 150 }];
        furnaces = [{ x: 140 }, { x: 880 }, { x: 1580 }, { x: 2240 }];
        bubblingTanks = [{ x: 680 }, { x: 1360 }, { x: 2020 }, { x: 2520 }];
        cranes = [
            { x: 220, w: 520, trolleyX: 200, dir: 1, cableLen: 155, hasLadle: true, dx: 0 },
            { x: 1060, w: 560, trolleyX: 290, dir: -1, cableLen: 75, hasLadle: false, dx: 0 },
            { x: 2680, w: 720, trolleyX: 260, dir: 1, cableLen: 150, hasLadle: true, dx: 0 }
        ];
        helperWorker = { x: 1310, y: groundY - 42, timer: 130, coughTimer: 0 };
        sweepers = [
            { x: 635, phase: 0.4 },
            { x: 1510, phase: 1.7 },
            { x: 2380, phase: 0.8 },
            { x: 2425, phase: 2.5 }
        ];
        mutterWorkers = [
            { x: 780, minX: 680, maxX: 1020, vx: 0.85, step: 0, buff: true },
            { x: 2140, minX: 2000, maxX: 2360, vx: -0.75, step: 2, buff: false }
        ];
        platforms = [
            { x: 250, y: 335, w: 135, h: 18 },
            { x: 465, y: 280, w: 160, h: 18 },
            { x: 800, y: 320, w: 145, h: 18 },
            { x: 1125, y: 280, w: 170, h: 18 },
            { x: 1450, y: 240, w: 150, h: 18 },
            { x: 1805, y: 290, w: 170, h: 18 },
            { x: 2160, y: 255, w: 155, h: 18 },
            { x: 2660, y: 310, w: 165, h: 18 },
            { x: 2960, y: 265, w: 165, h: 18 },
            { x: 3250, y: 310, w: 165, h: 18 }
        ];
        nuts = createNuts([
            { x: 295, y: 300 }, { x: 345, y: 300 }, { x: 515, y: 245 }, { x: 575, y: 245 },
            { x: 850, y: 285 }, { x: 1180, y: 245 }, { x: 1240, y: 245 }, { x: 1500, y: 205 },
            { x: 1860, y: 255 }, { x: 2210, y: 220 }, { x: 2720, y: 275 }, { x: 3020, y: 230 },
            { x: 3310, y: 275 }
        ]);
        enemies = [
            createRobot(350, groundY - 54, 240, 440, 2.2),
            createRobot(850, 320 - 54, 805, 935, 2.1),
            createRobot(1000, groundY - 54, 840, 1110, 2.4),
            createRobot(1490, 240 - 54, 1455, 1585, 2.2),
            createRobot(1640, groundY - 54, 1480, 1790, 2.5),
            createRobot(2220, groundY - 54, 2020, 2500, 2.4)
        ];
        boss = createBoss(3180, groundY - 118, 128, 118, 14, 'none', true);
    }
}

function createRobot(x, y, minX, maxX, speed) {
    return { x, y, w: 38, h: 54, minX, maxX, vx: speed, alive: true, step: Math.random() * 6 };
}

function createBoss(x, y, w, h, maxHp, toolType, isForklift) {
    return {
        x, y, w, h, maxHp, hp: maxHp, toolType, isForklift,
        minX: isForklift ? x - 560 : x - 250,
        maxX: isForklift ? x + 260 : x + 90,
        vx: isForklift ? -3.1 : -1.8,
        vy: 0, jumpTimer: 0, step: 0, alive: true
    };
}
function getLadleRect(c) {
    const tx = c.x + c.trolleyX;
    const ladleW = 68;
    const ladleH = 38;
    const ladleY = 72 + c.cableLen + 8;
    return {
        x: tx - ladleW / 2,
        y: ladleY,
        w: ladleW,
        h: ladleH,
        floorY: ladleY + 14
    };
}

function throwWrench() {
    if (player.shovelTimer > 0) return;
    const now = Date.now();
    if (now - lastThrow < 260) return;
    lastThrow = now;
    wrenches.push({
        x: player.x + (player.facing === 1 ? player.w : -12),
        y: player.y + 24,
        vx: player.facing * 8.8,
        vy: -1.6,
        angle: 0
    });
}

function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function damagePlayer() {
    if (player.invuln > 0) return false;
    player.hp--;
    player.invuln = 75;
    if (player.hp <= 0) {
        triggerEnd('GAMEOVER');
        return true;
    }
    return false;
}

function triggerEnd(state) {
    gameState = state;
    keys.left = false;
    keys.right = false;
    if (gameInterval) clearInterval(gameInterval);
    if (state === 'VICTORY') drawVictory();
    else if (state === 'LEVEL_CLEAR') drawLevelClear();
    else drawGameOver();
    if (state === 'GAMEOVER' || state === 'VICTORY') {
        window.sendGameScore(score);
    }
}

function continueNextLevel() {
    level++;
    loadLevel(level);
    gameState = 'PLAYING';
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameTick, 1000 / 60);
}

function gameTick() {
    if (gameState !== 'PLAYING') return;

    animTime += 0.08;
    if (player.invuln > 0) player.invuln--;
    if (player.shovelCooldown > 0) player.shovelCooldown--;
    if (bonusToastTimer > 0) bonusToastTimer--;

    if (isWinter) {
        for (const s of snowflakes) {
            s.x += s.vx;
            s.y += s.vy;
            if (s.y > canvasHeight) {
                s.y = -5;
                s.x = Math.random() * canvasWidth;
            }
            if (s.x < 0) s.x = canvasWidth;
            if (s.x > canvasWidth) s.x = 0;
        }
    }

    if (helperWorker) {
        if (helperWorker.coughTimer > 0) {
            helperWorker.coughTimer--;
        } else {
            helperWorker.timer--;
            if (helperWorker.timer <= 0) {
                helperWorker.coughTimer = 95;
                helperWorker.timer = 320 + Math.floor(Math.random() * 180);
            }
        }
    }

    for (const mw of mutterWorkers) {
        mw.x += mw.vx;
        mw.step += 0.14;
        if (mw.x <= mw.minX || mw.x >= mw.maxX) {
            mw.vx = -mw.vx;
        }

        const mwBox = { x: mw.x + 2, y: groundY - 42, w: mw.buff ? 40 : 30, h: 42 };
        if (player.shovelTimer <= 0 && player.shovelCooldown <= 0 && rectsOverlap(player, mwBox)) {
            player.shovelTimer = 120;
            player.shovelCooldown = 270;
            player.vx = 0;
        }
    }

    for (const c of cranes) {
        const oldX = c.trolleyX;
        c.trolleyX += c.dir * 1.1;
        if (c.trolleyX <= 40 || c.trolleyX >= c.w - 40) {
            c.dir = -c.dir;
        }
        c.dx = c.trolleyX - oldX;
    }

    if (player.shovelTimer > 0) {
        player.shovelTimer--;
        player.vx = 0;
        walkFrame += 0.25;
    } else if (keys.left) {
        player.vx = -player.speed;
        player.facing = -1;
        walkFrame += 0.22;
    } else if (keys.right) {
        player.vx = player.speed;
        player.facing = 1;
        walkFrame += 0.22;
    } else {
        player.vx = 0;
        walkFrame = 0;
    }

    player.x = Math.max(0, Math.min(levelWidth - player.w, player.x + player.vx));

    const prevBottom = player.y + player.h;
    player.vy += 0.58;
    player.y += player.vy;
    player.grounded = false;

    if (player.vy >= 0) {
        for (const p of platforms) {
            if (player.x + player.w > p.x && player.x < p.x + p.w &&
                prevBottom <= p.y + 6 && player.y + player.h >= p.y) {
                player.y = p.y - player.h;
                player.vy = 0;
                player.grounded = true;
            }
        }

        for (const c of cranes) {
            if (!c.hasLadle) continue;
            const ladle = getLadleRect(c);
            const pCenter = player.x + player.w / 2;
            if (pCenter > ladle.x + 6 && pCenter < ladle.x + ladle.w - 6 &&
                prevBottom <= ladle.floorY + 8 && player.y + player.h >= ladle.floorY) {
                player.y = ladle.floorY - player.h;
                player.vy = 0;
                player.grounded = true;
                player.x = Math.max(0, Math.min(levelWidth - player.w, player.x + c.dx));
            }
        }
    }

    const centerX = player.x + player.w / 2;
    const overPit = pits.some(pit => centerX > pit.x + 8 && centerX < pit.x + pit.w - 8);

    if (!overPit && player.y + player.h >= groundY && prevBottom <= groundY + 14) {
        player.y = groundY - player.h;
        player.vy = 0;
        player.grounded = true;
    }

    if (player.y > canvasHeight + 20) {
        player.hp--;
        if (player.hp <= 0) {
            triggerEnd('GAMEOVER');
            return;
        }
        player.x = Math.max(60, player.x - 160);
        player.y = groundY - player.h - 60;
        player.vy = 0;
        player.invuln = 75;
    }

    for (const n of nuts) {
        if (n.collected) continue;
        n.phase += 0.08;
        const nBox = { x: n.x - 10, y: n.y - 10, w: 20, h: 20 };
        if (rectsOverlap(player, nBox)) {
            n.collected = true;
            nutsCount++;
            score += 5;

            if (nutsCount % 10 === 0) {
                if (player.hp < player.maxHp) {
                    player.hp++;
                    bonusToastText = '10 ГАЕК: +1 ЖИЗНЬ!';
                } else {
                    score += 25;
                    bonusToastText = '10 ГАЕК: +25 ОЧКОВ!';
                }
                bonusToastTimer = 110;
            }
            scoreDisplay.textContent = score;
        }
    }

    cameraX = Math.max(0, Math.min(levelWidth - canvasWidth, player.x - canvasWidth * 0.35));

    for (let i = wrenches.length - 1; i >= 0; i--) {
        const w = wrenches[i];
        w.x += w.vx;
        w.y += w.vy;
        w.vy += 0.12;
        w.angle += 0.32;

        if (w.x < cameraX - 40 || w.x > cameraX + canvasWidth + 40 || w.y > canvasHeight) {
            wrenches.splice(i, 1);
            continue;
        }

        const wBox = { x: w.x - 11, y: w.y - 11, w: 22, h: 22 };
        let hit = false;

        for (const e of enemies) {
            if (e.alive && rectsOverlap(wBox, e)) {
                e.alive = false;
                hit = true;
                score += 10;
                scoreDisplay.textContent = score;
                break;
            }
        }

        if (!hit && boss && boss.alive && rectsOverlap(wBox, boss)) {
            boss.hp--;
            hit = true;
            score += 15;
            scoreDisplay.textContent = score;

            if (boss.hp <= 0) {
                boss.alive = false;
                score += 50;
                scoreDisplay.textContent = score;
                if (level < TOTAL_LEVELS) {
                    triggerEnd('LEVEL_CLEAR');
                    return;
                } else {
                    triggerEnd('VICTORY');
                    return;
                }
            }
        }

        if (hit) wrenches.splice(i, 1);
    }

    for (const e of enemies) {
        if (!e.alive) continue;
        e.x += e.vx;
        e.step += 0.18;
        if (e.x <= e.minX || e.x + e.w >= e.maxX) e.vx = -e.vx;
        if (rectsOverlap(player, e)) {
            if (damagePlayer()) return;
        }
    }

    if (boss && boss.alive) {
        boss.x += boss.vx;
        boss.step += 0.16;
        if (boss.x <= boss.minX || boss.x + boss.w >= boss.maxX) {
            boss.vx = -boss.vx;
        }

        if (!boss.isForklift) {
            boss.jumpTimer++;
            if (boss.jumpTimer > 110 && boss.y + boss.h >= groundY) {
                boss.vy = -11;
                boss.jumpTimer = 0;
            }
            boss.vy += 0.5;
            boss.y += boss.vy;
            if (boss.y + boss.h >= groundY) {
                boss.y = groundY - boss.h;
                boss.vy = 0;
            }
        }

        if (rectsOverlap(player, boss)) {
            if (damagePlayer()) return;
        }
    }

    if (gameState === 'PLAYING') {
        drawScene();
    }
}

function drawBossTool(w, h, toolType) {
    if (!toolType || toolType === 'none') return;

    ctx.save();
    const tx = w * 0.88;
    const ty = h * 0.56;
    ctx.translate(tx, ty);
    ctx.rotate(Math.sin(animTime * 2.5) * 0.12 - 0.18);

    if (toolType === 'shovel') {
        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, 26);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-7, -34);
        ctx.lineTo(7, -34);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-10, 24, 20, 22);
        ctx.strokeRect(-10, 24, 20, 22);
    } else if (toolType === 'broom') {
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.lineTo(0, 24);
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.fillRect(-12, 22, 24, 7);
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(-12, 29);
        ctx.lineTo(12, 29);
        ctx.lineTo(16, 48);
        ctx.lineTo(-16, 48);
        ctx.closePath();
        ctx.fill();
    } else if (toolType === 'crowbar') {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, 34);
        ctx.quadraticCurveTo(0, 44, 10, 42);
        ctx.stroke();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(-5, -42);
        ctx.stroke();
    }

    ctx.restore();
}

function drawRobotSprite(x, y, w, h, stepPhase, isBoss, toolType = 'none') {
    ctx.save();
    ctx.translate(x, y);

    const accent = isBoss ? '#ff5252' : '#23a55a';
    const glow = isBoss ? '#ff8a80' : '#00e676';
    const swing = Math.sin(stepPhase) * (w * 0.11);

    const legW = w * 0.22;
    const legH = h * 0.28;
    const legY = h - legH;

    ctx.fillStyle = '#37474f';
    ctx.strokeStyle = '#111214';
    ctx.lineWidth = 1.5;

    ctx.fillRect(w * 0.22, legY + swing * 0.4, legW, legH - 4 - swing * 0.4);
    ctx.strokeRect(w * 0.22, legY + swing * 0.4, legW, legH - 4 - swing * 0.4);
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(w * 0.18, h - 5, legW + 6, 5);

    ctx.fillStyle = '#37474f';
    ctx.fillRect(w * 0.56, legY - swing * 0.4, legW, legH - 4 + swing * 0.4);
    ctx.strokeRect(w * 0.56, legY - swing * 0.4, legW, legH - 4 + swing * 0.4);
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(w * 0.54, h - 5, legW + 6, 5);

    const torsoW = w * 0.64;
    const torsoH = h * 0.30;
    const torsoX = (w - torsoW) / 2;
    const torsoY = h * 0.44;

    ctx.fillStyle = isBoss ? '#2c181a' : '#1e2923';
    ctx.strokeStyle = accent;
    ctx.lineWidth = isBoss ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.roundRect(torsoX, torsoY, torsoW, torsoH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(w / 2, torsoY + torsoH * 0.5, torsoW * 0.16, 0, Math.PI * 2);
    ctx.fill();

    const armW = w * 0.14;
    const armH = h * 0.26;
    ctx.fillStyle = '#455a64';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;

    ctx.fillRect(torsoX - armW - 2, torsoY + 2 - swing * 0.5, armW, armH);
    ctx.strokeRect(torsoX - armW - 2, torsoY + 2 - swing * 0.5, armW, armH);
    ctx.fillRect(torsoX + torsoW + 2, torsoY + 2 + swing * 0.5, armW, armH);
    ctx.strokeRect(torsoX + torsoW + 2, torsoY + 2 + swing * 0.5, armW, armH);

    const headSize = Math.min(w * 0.88, h * 0.46);
    const headX = (w - headSize) / 2;
    const headY = h * 0.44 - headSize;

    ctx.save();
    ctx.translate(headX, headY);
    const scale = headSize / 24;
    ctx.scale(scale, scale);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';

    ctx.fillStyle = isBoss ? '#2c181a' : '#1b2621';
    ctx.beginPath();
    ctx.roundRect(3, 5, 18, 16, 3);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, 5); ctx.lineTo(12, 2.5);
    ctx.moveTo(1.5, 11); ctx.lineTo(1.5, 15);
    ctx.moveTo(22.5, 11); ctx.lineTo(22.5, 15);
    ctx.stroke();

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(12, 1.8, 0.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(8.5, 11.5, 1.15, 0, Math.PI * 2);
    ctx.arc(15.5, 11.5, 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(8.5, 15.5);
    ctx.bezierCurveTo(10.3, 17.3, 13.7, 17.3, 15.5, 15.5);
    ctx.stroke();

    ctx.restore();

    if (isBoss && toolType !== 'none') {
        drawBossTool(w, h, toolType);
    }

    ctx.restore();
}

function drawForkliftBoss(b) {
    const dir = b.vx >= 0 ? 1 : -1;
    ctx.save();
    if (dir === -1) {
        ctx.translate(b.x + b.w, b.y);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(b.x, b.y);
    }

    const w = b.w;
    const h = b.h;

    drawRobotSprite(26, 12, 52, 64, 0, true, 'none');

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 14, 52, 56);

    const beaconGlow = Math.sin(animTime * 4) > 0;
    ctx.fillStyle = beaconGlow ? '#ff9100' : '#b45309';
    ctx.beginPath();
    ctx.arc(46, 10, 6, Math.PI, 0);
    ctx.fill();
    if (beaconGlow) {
        ctx.fillStyle = 'rgba(255, 145, 0, 0.25)';
        ctx.beginPath();
        ctx.arc(46, 10, 14, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(12, 66, 76, 36, [8, 4, 4, 4]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 68, 12, 32);
    ctx.fillStyle = '#111214';
    ctx.fillRect(22, 82, 54, 6);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(88, 22, 8, 84);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(91, 24, 3, 80);

    const forkLift = Math.sin(animTime * 1.5) * 6;
    ctx.fillStyle = '#475569';
    ctx.fillRect(94, 78 + forkLift, 6, 22);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(96, 94 + forkLift, 32, 6);

    const drawWheel = (wx, wy, r) => {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(b.step * dir);
        ctx.fillStyle = '#111214';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-r * 0.4, -1.5, r * 0.8, 3);
        ctx.restore();
    };

    drawWheel(26, h - 13, 13);
    drawWheel(74, h - 15, 15);

    ctx.restore();
}
function drawPlayerSprite() {
    if (player.invuln > 0 && Math.floor(player.invuln / 5) % 2 === 0) return;

    ctx.save();
    ctx.translate(player.x, player.y);

    const isDigging = player.shovelTimer > 0;
    const step = isDigging ? 0 : Math.sin(walkFrame) * 3.5;

    ctx.fillStyle = '#1565c0';
    ctx.fillRect(8, 38, 7, 12 + step);
    ctx.fillRect(21, 38, 7, 12 - step);

    ctx.fillStyle = '#263238';
    ctx.fillRect(6, 49 + step, 10, 7);
    ctx.fillRect(20, 49 - step, 10, 7);

    ctx.fillStyle = '#eceff1';
    ctx.fillRect(7, 22, 22, 16);

    ctx.fillStyle = '#1e88e5';
    ctx.fillRect(8, 25, 20, 14);
    ctx.fillRect(10, 22, 4, 5);
    ctx.fillRect(22, 22, 4, 5);

    ctx.fillStyle = '#fdd835';
    ctx.fillRect(8, 32, 20, 2.5);

    if (isDigging) {
        const digOffset = Math.sin(walkFrame * 1.4) * 4;
        ctx.fillStyle = '#ffccbc';
        ctx.fillRect(10, 25 + digOffset * 0.5, 16, 6);
        ctx.fillStyle = '#ff8f00';
        ctx.fillRect(22, 25 + digOffset * 0.5, 6, 6);

        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(16, 16 + digOffset);
        ctx.lineTo(34, 44 + digOffset);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillRect(29, 42 + digOffset, 10, 10);

        const bw = 40;
        const bx = player.w / 2 - bw / 2;
        const by = -32;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 24, 9);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(player.w / 2 - 4, by + 24);
        ctx.lineTo(player.w / 2, by + 30);
        ctx.lineTo(player.w / 2 + 5, by + 24);
        ctx.fill();

        const cx = player.w / 2;
        const cy = by + 12;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#422006';
        ctx.beginPath();
        ctx.arc(cx - 2.6, cy - 2, 1.1, 0, Math.PI * 2);
        ctx.arc(cx + 2.6, cy - 2, 1.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy + 4.5, 3.2, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#ffccbc';
        ctx.fillRect(3, 23 - step * 0.6, 5, 10);
        ctx.fillRect(28, 23 + step * 0.6, 5, 10);
        ctx.fillStyle = '#ff8f00';
        ctx.fillRect(3, 32 - step * 0.6, 5, 4);
        ctx.fillRect(28, 32 + step * 0.6, 5, 4);
    }

    ctx.fillStyle = '#ffccbc';
    ctx.beginPath();
    ctx.roundRect(9, 9, 18, 13, 4);
    ctx.fill();

    const eyeX = player.facing === 1 ? 21 : 12;
    ctx.fillStyle = '#111214';
    ctx.fillRect(eyeX, 13, 2.8, 3);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(eyeX - 0.5, 11.2, 4, 1.3);

    const helmetGrad = ctx.createLinearGradient(0, 1, 0, 11);
    helmetGrad.addColorStop(0, '#ff9100');
    helmetGrad.addColorStop(1, '#e65100');
    ctx.fillStyle = helmetGrad;
    ctx.beginPath();
    ctx.arc(18, 10, 11, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#ff6d00';
    if (player.facing === 1) {
        ctx.fillRect(6, 9, 26, 3);
    } else {
        ctx.fillRect(4, 9, 26, 3);
    }

    ctx.restore();
}
function drawChubbyWorkerBase(x, y, toolMode, phase) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#37474f';
    ctx.fillRect(8, 30, 8, 8);
    ctx.fillRect(22, 30, 8, 8);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(6, 37, 11, 5);
    ctx.fillRect(21, 37, 11, 5);

    ctx.fillStyle = '#2d4a3e';
    ctx.beginPath();
    ctx.ellipse(19, 24, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(17, 18, 20, 0.55)';
    ctx.beginPath();
    ctx.arc(13, 25, 3.5, 0, Math.PI * 2);
    ctx.arc(24, 21, 3, 0, Math.PI * 2);
    ctx.arc(19, 29, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0ac99';
    ctx.beginPath();
    ctx.arc(19, 10, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(24, 24, 27, 0.5)';
    ctx.fillRect(14, 10, 3, 2.5);
    ctx.fillRect(21, 11, 3.5, 2);

    ctx.fillStyle = '#111214';
    ctx.fillRect(15.5, 8.5, 2, 2);
    ctx.fillRect(20.5, 8.5, 2, 2);

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(19, 7.5, 8.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(9, 6.5, 20, 2.5);

    if (toolMode === 'shovel') {
        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(35, 6);
        ctx.lineTo(35, 32);
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(31, 6);
        ctx.lineTo(39, 6);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(30, 31, 10, 11);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(30, 38, 10, 4);
    } else if (toolMode === 'broom') {
        const sweepAngle = Math.sin(animTime * 2.5 + phase) * 0.25;
        ctx.save();
        ctx.translate(26, 22);
        ctx.rotate(sweepAngle);

        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-4, -14);
        ctx.lineTo(8, 12);
        ctx.stroke();

        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(4, 11);
        ctx.lineTo(13, 11);
        ctx.lineTo(15, 20);
        ctx.lineTo(2, 20);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}

function drawHelperWorker(hw) {
    if (!hw) return;
    drawChubbyWorkerBase(hw.x, hw.y, 'shovel', 0);

    if (hw.coughTimer > 0) {
        ctx.save();
        ctx.translate(hw.x, hw.y);
        const bx = 6;
        const by = -28;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 48, 22, 8);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(bx + 14, by + 22);
        ctx.lineTo(bx + 10, by + 28);
        ctx.lineTo(bx + 22, by + 22);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('кхе...', bx + 24, by + 11);
        ctx.restore();
    }
}

function drawSweeperWorker(sw) {
    drawChubbyWorkerBase(sw.x, groundY - 42, 'broom', sw.phase);
}

function drawMutterWorker(mw) {
    const h = 44;
    const w = mw.buff ? 44 : 32;
    const y = groundY - h;
    const step = Math.sin(mw.step) * 2.5;
    const facing = mw.vx >= 0 ? 1 : -1;

    ctx.save();
    ctx.translate(mw.x, y);

    const legW = mw.buff ? 9 : 6.5;
    const legH = 11;
    ctx.fillStyle = '#1565c0';
    ctx.fillRect(w * 0.22, h - legH - 4, legW, legH + step);
    ctx.fillRect(w * 0.56, h - legH - 4, legW, legH - step);
    ctx.fillStyle = '#263238';
    ctx.fillRect(w * 0.20, h - 5 + step, legW + 3, 5);
    ctx.fillRect(w * 0.55, h - 5 - step, legW + 3, 5);

    const torsoY = 15;
    const torsoH = 17;
    ctx.fillStyle = '#eceff1';
    ctx.fillRect(mw.buff ? 6 : 7, torsoY, mw.buff ? w - 12 : w - 14, torsoH);

    ctx.fillStyle = '#1e88e5';
    if (mw.buff) {
        ctx.beginPath();
        ctx.moveTo(4, torsoY + 2);
        ctx.lineTo(w - 4, torsoY + 2);
        ctx.lineTo(w - 8, torsoY + torsoH);
        ctx.lineTo(8, torsoY + torsoH);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#1976d2';
        ctx.beginPath();
        ctx.arc(6, torsoY + 5, 5.5, 0, Math.PI * 2);
        ctx.arc(w - 6, torsoY + 5, 5.5, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.fillRect(6, torsoY + 2, w - 12, torsoH - 2);
    }

    ctx.fillStyle = '#fdd835';
    ctx.fillRect(mw.buff ? 8 : 7, torsoY + torsoH * 0.55, mw.buff ? w - 16 : w - 14, 2.2);

    ctx.strokeStyle = '#1e88e5';
    ctx.lineWidth = mw.buff ? 4.8 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mw.buff ? 5 : 7, torsoY + 4);
    ctx.lineTo(mw.buff ? 2 : 4, torsoY + torsoH * 0.65);
    ctx.lineTo(mw.buff ? 11 : 10, torsoY + torsoH + 2);

    ctx.moveTo(mw.buff ? w - 5 : w - 7, torsoY + 4);
    ctx.lineTo(mw.buff ? w - 2 : w - 4, torsoY + torsoH * 0.65);
    ctx.lineTo(mw.buff ? w - 11 : w - 10, torsoY + torsoH + 2);
    ctx.stroke();

    const headX = w / 2;
    ctx.fillStyle = '#ffccbc';
    ctx.beginPath();
    ctx.arc(headX, 10, mw.buff ? 7.8 : 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111214';
    ctx.fillRect(headX + (facing === 1 ? 2.5 : -4.5), 8.5, 2, 2);

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(headX, 8, mw.buff ? 9.2 : 8.2, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(headX - (facing === 1 ? 7 : 11), 7, 18, 2.2);

    const bw = 66;
    const bx = w / 2 - bw / 2;
    const by = -28;
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 22, 8);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w / 2 - 4, by + 22);
    ctx.lineTo(w / 2, by + 28);
    ctx.lineTo(w / 2 + 5, by + 22);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('бу-бу-бу...', w / 2, by + 11);

    ctx.restore();
}
function drawBubblingTank(tx) {
    const tw = 74;
    const th = 112;
    const ty = groundY - th - 22;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx + 8, ty + th, 8, 22);
    ctx.fillRect(tx + tw - 16, ty + th, 8, 22);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx + 18, 46);
    ctx.lineTo(tx + 18, ty + 4);
    ctx.moveTo(tx + tw, ty + th - 16);
    ctx.lineTo(tx + tw + 16, ty + th - 16);
    ctx.lineTo(tx + tw + 16, groundY);
    ctx.stroke();

    ctx.fillStyle = '#26303d';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, [12, 12, 6, 6]);
    ctx.fill();
    ctx.stroke();

    const winX = tx + 10;
    const winY = ty + 20;
    const winW = tw - 20;
    const winH = th - 36;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(winX, winY, winW, winH);

    const wave = Math.sin(animTime * 3 + tx) * 2.5;
    const liqTop = winY + 14 + wave;
    const liqH = winH - 14 - wave;

    ctx.fillStyle = 'rgba(16, 185, 129, 0.42)';
    ctx.fillRect(winX, liqTop, winW, liqH);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.85)';
    ctx.fillRect(winX, liqTop, winW, 3);

    ctx.fillStyle = 'rgba(167, 243, 208, 0.85)';
    for (let i = 0; i < 5; i++) {
        const bx = winX + 8 + ((i * 11 + Math.floor(tx)) % (winW - 14));
        const progress = ((animTime * 1.4 + i * 0.37) % 1);
        const by = winY + winH - 4 - progress * (liqH - 4);
        const br = 1.5 + (i % 2) * 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
    }

    const popR = 2 + Math.abs(Math.sin(animTime * 5 + tx)) * 3;
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(winX + winW * 0.45, liqTop, popR, Math.PI, 0);
    ctx.stroke();

    if (isWinter) {
        drawIcicles(tx + 6, ty + th, tw - 12);
    }
}

function drawSumpPit(pit) {
    const px = pit.x;
    const pw = pit.w;
    const ph = canvasHeight - groundY;

    ctx.fillStyle = '#0d1015';
    ctx.fillRect(px, groundY, pw, ph);

    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 6, groundY, 8, ph);
    ctx.fillRect(px + pw - 2, groundY, 8, ph);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px - 8, groundY - 3, 12, 4);
    ctx.fillRect(px + pw - 4, groundY - 3, 12, 4);

    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + pw - 16, groundY + 16, 20, 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + pw - 18, groundY + 14, 4, 12);

    const wave = Math.sin(animTime * 2.2 + px) * 2;
    const waterY = groundY + 34 + wave;
    ctx.fillStyle = isWinter ? '#1e3a5f' : '#164e63';
    ctx.fillRect(px + 2, waterY, pw - 4, ph - 34);
    ctx.fillStyle = isWinter ? '#7dd3fc' : '#22d3ee';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(px + 2, waterY, pw - 4, 3);
    ctx.globalAlpha = 1;
}

function drawFurnace(fx) {
    const fw = 92;
    const fh = 128;
    const fy = groundY - fh;

    ctx.fillStyle = '#22272e';
    ctx.fillRect(fx + 30, 46, 32, fy - 46);
    ctx.fillStyle = '#2d333b';
    ctx.fillRect(fx + 26, fy - 12, 40, 12);

    ctx.fillStyle = '#262c34';
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    const glowAlpha = 0.72 + Math.sin(animTime * 2 + fx) * 0.2;
    ctx.fillStyle = `rgba(255, 87, 34, ${glowAlpha})`;
    ctx.beginPath();
    ctx.roundRect(fx + 18, fy + 56, fw - 36, 48, [16, 16, 4, 4]);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 213, 79, ${glowAlpha})`;
    ctx.beginPath();
    ctx.roundRect(fx + 26, fy + 68, fw - 52, 34, [10, 10, 2, 2]);
    ctx.fill();

    ctx.strokeStyle = '#181b20';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx + 34, fy + 56); ctx.lineTo(fx + 34, fy + 104);
    ctx.moveTo(fx + 58, fy + 56); ctx.lineTo(fx + 58, fy + 104);
    ctx.stroke();
}

function drawWrenchSprite(w) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.rotate(w.angle);

    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.roundRect(-10, -2.5, 20, 5, 1.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-7, -0.8, 14, 1.6);

    const drawJaw = (side) => {
        ctx.save();
        ctx.translate(side * 10, 0);
        ctx.rotate(side * -0.26);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#111214';
        ctx.beginPath();
        ctx.roundRect(side === 1 ? 0.5 : -6, -2.4, 5.5, 4.8, 1);
        ctx.fill();
        ctx.restore();
    };

    drawJaw(-1);
    drawJaw(1);

    ctx.restore();
}

function drawNutItem(n) {
    if (n.collected) return;
    const bobY = n.y + Math.sin(n.phase) * 3;
    const spinScaleX = 0.65 + Math.abs(Math.cos(n.phase * 0.8)) * 0.35;

    ctx.save();
    ctx.translate(n.x, bobY);
    ctx.scale(spinScaleX, 1);

    const r = 8.5;
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}
function drawIcicles(startX, y, width) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    for (let x = startX; x < startX + width - 6; x += 14) {
        const len = 7 + ((x * 7) % 9);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x + 3, y + len);
        ctx.closePath();
        ctx.fill();
    }
}

function drawFactoryBackground() {
    ctx.fillStyle = isWinter ? '#0f172a' : '#111214';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const parallaxX = -(cameraX * 0.35) % 320;
    for (let x = parallaxX - 320; x < canvasWidth + 320; x += 320) {
        ctx.fillStyle = isWinter ? '#1e293b' : '#181b20';
        ctx.fillRect(x, 0, 26, groundY);

        ctx.fillStyle = isWinter ? 'rgba(56, 189, 248, 0.08)' : 'rgba(35, 165, 90, 0.05)';
        ctx.fillRect(x + 70, 75, 180, 145);
        ctx.strokeStyle = isWinter ? '#334155' : '#1f242b';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 70, 75, 180, 145);
        ctx.beginPath();
        ctx.moveTo(x + 160, 75); ctx.lineTo(x + 160, 220);
        ctx.moveTo(x + 70, 148); ctx.lineTo(x + 250, 148);
        ctx.stroke();
    }

    ctx.fillStyle = '#1f242b';
    ctx.fillRect(0, 34, canvasWidth, 12);
    ctx.fillStyle = isWinter ? '#38bdf8' : '#2d343e';
    ctx.fillRect(0, 44, canvasWidth, 3);
}

function drawCrane(c) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(c.x, 46, c.w, 14);
    ctx.fillStyle = '#181b20';
    for (let sx = c.x + 12; sx < c.x + c.w - 16; sx += 32) {
        ctx.fillRect(sx, 46, 14, 14);
    }

    if (isWinter) {
        drawIcicles(c.x + 8, 60, c.w - 16);
    }

    const tx = c.x + c.trolleyX;
    ctx.fillStyle = '#475569';
    ctx.fillRect(tx - 16, 42, 32, 22);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tx - 12, 62, 24, 10);

    const hookY = 72 + c.cableLen;

    if (c.hasLadle) {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 6, 72); ctx.lineTo(tx - 24, hookY + 12);
        ctx.moveTo(tx + 6, 72); ctx.lineTo(tx + 24, hookY + 12);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillRect(tx - 28, hookY + 8, 56, 6);

        const ladle = getLadleRect(c);
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ladle.x, ladle.y);
        ctx.lineTo(ladle.x + ladle.w, ladle.y);
        ctx.lineTo(ladle.x + ladle.w - 8, ladle.y + ladle.h);
        ctx.lineTo(ladle.x + 8, ladle.y + ladle.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.fillRect(ladle.x + 2, ladle.y + 12, ladle.w - 4, 4);
        ctx.fillRect(ladle.x + 5, ladle.y + 24, ladle.w - 10, 4);

        ctx.fillStyle = 'rgba(255, 112, 67, 0.85)';
        ctx.fillRect(ladle.x + 4, ladle.y + 2, ladle.w - 8, 4);
    } else {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 3, 72); ctx.lineTo(tx - 3, hookY);
        ctx.moveTo(tx + 3, 72); ctx.lineTo(tx + 3, hookY);
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(tx - 7, hookY, 14, 10);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tx, hookY + 15, 6, -Math.PI * 0.5, Math.PI * 1.15);
        ctx.stroke();
    }
}

function drawPlatformGuardrails(p) {
    const railH = 26;
    const topY = p.y - railH;
    const midY = p.y - railH * 0.52;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    const step = 34;
    for (let rx = p.x + 4; rx <= p.x + p.w - 4; rx += step) {
        ctx.beginPath();
        ctx.moveTo(rx, p.y);
        ctx.lineTo(rx, topY);
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(p.x + p.w - 4, p.y);
    ctx.lineTo(p.x + p.w - 4, topY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 2, midY);
    ctx.lineTo(p.x + p.w - 2, midY);
    ctx.stroke();

    ctx.strokeStyle = isWinter ? 'rgba(125, 211, 252, 0.9)' : 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x + 2, topY);
    ctx.lineTo(p.x + p.w - 2, topY);
    ctx.stroke();
}

function drawScene() {
    drawFactoryBackground();

    ctx.save();
    ctx.translate(-cameraX, 0);

    for (const f of furnaces) drawFurnace(f.x);
    for (const t of bubblingTanks) drawBubblingTank(t.x);
    for (const c of cranes) drawCrane(c);

    ctx.fillStyle = '#222831';
    ctx.fillRect(0, groundY, levelWidth, canvasHeight - groundY);
    ctx.fillStyle = isWinter ? '#e0f2fe' : '#23a55a';
    ctx.fillRect(0, groundY, levelWidth, isWinter ? 6 : 4);

    for (const pit of pits) drawSumpPit(pit);

    for (const p of platforms) {
        ctx.fillStyle = '#37474f';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = isWinter ? '#bae6fd' : '#23a55a';
        ctx.fillRect(p.x, p.y, p.w, isWinter ? 4 : 3);
    }

    for (const n of nuts) drawNutItem(n);

    drawHelperWorker(helperWorker);
    for (const sw of sweepers) drawSweeperWorker(sw);
    for (const mw of mutterWorkers) drawMutterWorker(mw);

    for (const e of enemies) {
        if (e.alive) drawRobotSprite(e.x, e.y, e.w, e.h, e.step, false, 'none');
    }

    if (boss && boss.alive) {
        if (boss.isForklift) {
            drawForkliftBoss(boss);
        } else {
            drawRobotSprite(boss.x, boss.y, boss.w, boss.h, boss.step, true, boss.toolType);
        }
        ctx.fillStyle = '#2a2c32';
        ctx.fillRect(boss.x, boss.y - 16, boss.w, 7);
        ctx.fillStyle = '#ff5252';
        ctx.fillRect(boss.x, boss.y - 16, boss.w * (boss.hp / boss.maxHp), 7);
    }

    for (const w of wrenches) drawWrenchSprite(w);

    drawPlayerSprite();

    for (const p of platforms) drawPlatformGuardrails(p);

    ctx.restore();

    if (isWinter) {
        ctx.fillStyle = 'rgba(240, 249, 255, 0.8)';
        for (const s of snowflakes) {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (bonusToastTimer > 0) {
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(bonusToastText, canvasWidth / 2, 54);
    }

    const remNuts = nutsCount % 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`❤️ Жизни: ${player.hp}   🔩 Гайки: ${nutsCount} (${remNuts}/10)`, 20, 22);
    ctx.textAlign = 'right';
    ctx.fillText(`Уровень: ${level} / ${TOTAL_LEVELS}`, canvasWidth - 20, 22);
}
function drawMenu() {
    drawFactoryBackground();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЗАВОД', canvasWidth / 2, canvasHeight / 2 - 20);

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('НАЧАТЬ ИГРУ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawLevelClear() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.88)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#23a55a';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`УРОВЕНЬ ${level} ПРОЙДЕН!`, canvasWidth / 2, canvasHeight / 2 - 50);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '19px sans-serif';
    ctx.fillText(`Счёт: ${score}  |  Гаек: ${nutsCount}  |  Жизней: ${player.hp}`, canvasWidth / 2, canvasHeight / 2 - 8);

    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('ДАЛЕЕ', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawPause() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.7)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvasWidth / 2, canvasHeight / 2);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.9)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ИГРА ОКОНЧЕНА', canvasWidth / 2, canvasHeight / 2 - 45);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Счёт: ${score}  |  Собрано гаек: ${nutsCount}`, canvasWidth / 2, canvasHeight / 2 - 5);
    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПОПРОБОВАТЬ СНОВА', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function drawVictory() {
    ctx.fillStyle = 'rgba(17, 18, 20, 0.92)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#23a55a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЗАВОД ПРОЙДЕН! ФИНАЛЬНЫЙ БОСС ПОВЕРЖЕН!', canvasWidth / 2, canvasHeight / 2 - 45);
    ctx.fillStyle = '#f1c40f';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Итоговый счёт: ${score}  |  Собрано гаек: ${nutsCount}`, canvasWidth / 2, canvasHeight / 2 - 5);
    ctx.fillStyle = '#23a55a';
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('ИГРАТЬ СНОВА', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
}

function isInside(mx, my, btn) {
    return mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvasWidth / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvasHeight / rect.height);

    if (gameState === 'MENU' || gameState === 'GAMEOVER' || gameState === 'VICTORY') {
        if (isInside(mouseX, mouseY, startBtn)) {
            initGame();
        }
    } else if (gameState === 'LEVEL_CLEAR') {
        if (isInside(mouseX, mouseY, startBtn)) {
            continueNextLevel();
        }
    }
});

document.addEventListener('keydown', (e) => {
    const code = e.code.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'space'].includes(code) && gameState === 'PLAYING') {
        e.preventDefault();
    }
    if (code === 'keyp') {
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
    if (gameState === 'LEVEL_CLEAR' && code === 'enter') {
        continueNextLevel();
        return;
    }
    if (gameState !== 'PLAYING') return;
    if (code === 'arrowleft' || code === 'keya') keys.left = true;
    if (code === 'arrowright' || code === 'keyd') keys.right = true;
    if ((code === 'arrowup' || code === 'keyw') && player.grounded && player.shovelTimer <= 0) {
        player.vy = player.jumpForce;
        player.grounded = false;
    }
    if (code === 'space') throwWrench();
});

document.addEventListener('keyup', (e) => {
    const code = e.code.toLowerCase();
    if (code === 'arrowleft' || code === 'keya') keys.left = false;
    if (code === 'arrowright' || code === 'keyd') keys.right = false;
});
