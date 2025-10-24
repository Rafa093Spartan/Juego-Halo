const player = document.getElementById('player');
const gameArea = document.getElementById('game-area');
const timerDisplay = document.getElementById('timer');

const gameContainer = document.getElementById('game-container');
const configPanel = document.getElementById('config-panel');
const startScreen = document.getElementById('start-screen');
const playButton = document.getElementById('play-button');
const pauseScreen = document.getElementById('pause-screen');

const backgroundMusic = document.getElementById('background-music');

const highScoreDisplay = document.getElementById('high-score-display');
let currentHighScore = parseFloat(localStorage.getItem('haloHighScore')) || 0.00;
highScoreDisplay.textContent = currentHighScore.toFixed(2);

let playerPosition = { x: 100, y: 100 };

let enemies_dom = [];
let enemies_pos = [];

let playerSpeed = 40;
let enemySpeed = 1;

let startTime;
let gameLoopId;
let isPaused = false;
let pauseStartTime;
let enemySpawnTimer;

function updateTimer() {
    const elapsedTime = (Date.now() - startTime) / 1000;
    timerDisplay.textContent = elapsedTime.toFixed(2);
}

function checkHighScore(time) {
    const survivalTime = parseFloat(time);
    if (survivalTime > currentHighScore) {
        currentHighScore = survivalTime;
        localStorage.setItem('haloHighScore', currentHighScore);
        highScoreDisplay.textContent = currentHighScore.toFixed(2);
    }
}

function resetGame() {
    cancelAnimationFrame(gameLoopId);
    clearInterval(enemySpawnTimer);

    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;

    const survivalTime = ((Date.now() - startTime) / 1000).toFixed(2);
    
    checkHighScore(survivalTime);
    
    alert(`¡El Elite te atrapó! Sobreviviste ${survivalTime} segundos.`);
    
    playerPosition = { x: 100, y: 100 };
    
    enemies_dom.forEach(enemy => gameArea.removeChild(enemy));
    enemies_dom = [];
    enemies_pos = [];

    gameContainer.style.display = 'none';
    pauseScreen.style.display = 'none';
    
    startScreen.style.display = 'flex';
    configPanel.style.display = 'block';

    isPaused = false;
}

window.addEventListener('keydown', (event) => {
    if (startScreen.style.display === 'flex') return;

    if (event.key === 'p') {
        togglePause();
        return;
    }

    if (isPaused) return;

    const playerSize = 50;
    switch (event.key) {
        case 'ArrowUp':
            if (playerPosition.y > 0) playerPosition.y -= playerSpeed;
            break;
        case 'ArrowDown':
            if (playerPosition.y < gameArea.clientHeight - playerSize) playerPosition.y += playerSpeed;
            break;
        case 'ArrowLeft':
            if (playerPosition.x > 0) playerPosition.x -= playerSpeed;
            break;
        case 'ArrowRight':
            if (playerPosition.x < gameArea.clientWidth - playerSize) playerPosition.x += playerSpeed;
            break;
    }
    updateVisualPosition();
});

function spawnEnemy() {
    if (isPaused) return;

    const newEnemy = document.createElement('div');
    newEnemy.className = 'character enemy';
    gameArea.appendChild(newEnemy);

    enemies_dom.push(newEnemy);
    
    const enemyHeight = 60;
    const enemyWidth = 60;
    
    const yPos = Math.floor(Math.random() * (gameArea.clientHeight - enemyHeight));
    
    let xPos;
    if (Math.random() < 0.5) {
        xPos = 0;
    } else {
        xPos = gameArea.clientWidth - enemyWidth;
    }
    
    enemies_pos.push({ x: xPos, y: yPos });
}


function moveEnemies() {
    for (let i = 0; i < enemies_pos.length; i++) {
        let pos = enemies_pos[i];

        if (pos.x < playerPosition.x) {
            pos.x += enemySpeed;
        } else if (pos.x > playerPosition.x) {
            pos.x -= enemySpeed;
        }
        
        if (pos.y < playerPosition.y) {
            pos.y += enemySpeed;
        } else if (pos.y > playerPosition.y) {
            pos.y -= enemySpeed;
        }
    }
}

function updateVisualPosition() {
    player.style.transform = `translate(${playerPosition.x}px, ${playerPosition.y}px)`;

    for (let i = 0; i < enemies_dom.length; i++) {
        enemies_dom[i].style.transform = `translate(${enemies_pos[i].x}px, ${enemies_pos[i].y}px)`;
    }
}

function checkCollisions() {
    const collisionThreshold = 50;

    for (let i = 0; i < enemies_pos.length; i++) {
        let pos = enemies_pos[i];
        if (
            Math.abs(playerPosition.x - pos.x) < collisionThreshold &&
            Math.abs(playerPosition.y - pos.y) < collisionThreshold
        ) {
            resetGame();
            return true;
        }
    }
    return false;
}

function gameLoop() {
    moveEnemies();
    updateVisualPosition();
    
    const hasCollided = checkCollisions();
    if (hasCollided) {
        return; 
    }
    
    updateTimer();
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        cancelAnimationFrame(gameLoopId);
        backgroundMusic.pause();
        pauseStartTime = Date.now();
        pauseScreen.style.display = 'flex';
        configPanel.style.display = 'block';
    } else {
        const pauseDuration = Date.now() - pauseStartTime;
        startTime += pauseDuration;
        backgroundMusic.play();
        pauseScreen.style.display = 'none';
        configPanel.style.display = 'none';
        gameLoop();
    }
}

function startGame() {
    gameContainer.style.display = 'block';
    startScreen.style.display = 'none';
    configPanel.style.display = 'none';

    startTime = Date.now();
    isPaused = false;
    
    backgroundMusic.play();
    
    spawnEnemy(); 
    enemySpawnTimer = setInterval(spawnEnemy, 8000);

    updateVisualPosition();
    gameLoop();
}

playButton.addEventListener('click', startGame);

document.addEventListener('DOMContentLoaded', () => {
    const configPanelHTML = configPanel.outerHTML;
    startScreen.appendChild(configPanel);
    
    const configPanelClone = configPanel.cloneNode(true);
    pauseScreen.appendChild(configPanelClone);
    
    const originalSliders = [
        document.getElementById('player-speed'),
        document.getElementById('enemy-speed'),
        document.getElementById('bg-color')
    ];
    
    const cloneSliders = [
        configPanelClone.querySelector('#player-speed'),
        configPanelClone.querySelector('#enemy-speed'),
        configPanelClone.querySelector('#bg-color')
    ];

    originalSliders[0].addEventListener('input', (e) => {
        playerSpeed = parseInt(e.target.value);
        cloneSliders[0].value = e.target.value;
    });
    originalSliders[1].addEventListener('input', (e) => {
        enemySpeed = parseInt(e.target.value);
        cloneSliders[1].value = e.target.value;
    });
    originalSliders[2].addEventListener('input', (e) => {
        gameArea.style.backgroundColor = e.target.value;
        cloneSliders[2].value = e.target.value;
    });

    cloneSliders[0].addEventListener('input', (e) => {
        playerSpeed = parseInt(e.target.value);
        originalSliders[0].value = e.target.value;
    });
    cloneSliders[1].addEventListener('input', (e) => {
        enemySpeed = parseInt(e.target.value);
        originalSliders[1].value = e.target.value;
    });
    cloneSliders[2].addEventListener('input', (e) => {
        gameArea.style.backgroundColor = e.target.value;
        originalSliders[2].value = e.target.value;
    });
});