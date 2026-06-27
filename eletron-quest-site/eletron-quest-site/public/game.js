// Eletron Quest - Jogo de Potencial Elétrico
// Implementação em Canvas 2D com JavaScript

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configurar canvas
function resizeCanvas() {
    const container = document.getElementById('gameContainer');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Estados do jogo
const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    SIMULATING: 'simulating',
    WON: 'won',
    LOST: 'lost'
};

// Variáveis globais
let gameState = GameState.MENU;
let isSimulating = false;
let level = 1;

// Constantes de física
const COULOMB_CONSTANT = 50;
const DAMPING = 0.98;
const MAX_VELOCITY = 5;

// Classe para partículas
class Particle {
    constructor(x, y, charge, radius, color, isDraggable = false) {
        this.x = x;
        this.y = y;
        this.charge = charge; // -1 para elétron, +1 para próton, etc
        this.radius = radius;
        this.color = color;
        this.isDraggable = isDraggable;
        this.vx = 0;
        this.vy = 0;
        this.mass = 1;
        this.isDragging = false;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;
    }

    update(particles) {
        if (this.isDragging || !isSimulating) return;

        // Aplicar forças elétricas
        let fx = 0;
        let fy = 0;

        for (let particle of particles) {
            if (particle === this) continue;

            const dx = particle.x - this.x;
            const dy = particle.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0.1) {
                // Lei de Coulomb: F = k * (q1 * q2) / r²
                const forceMagnitude = (COULOMB_CONSTANT * this.charge * particle.charge) / (distance * distance);
                const fx_temp = (dx / distance) * forceMagnitude;
                const fy_temp = (dy / distance) * forceMagnitude;
                fx += fx_temp;
                fy += fy_temp;
            }
        }

        // Aplicar aceleração
        this.vx += fx / this.mass;
        this.vy += fy / this.mass;

        // Aplicar amortecimento
        this.vx *= DAMPING;
        this.vy *= DAMPING;

        // Limitar velocidade
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > MAX_VELOCITY) {
            this.vx = (this.vx / speed) * MAX_VELOCITY;
            this.vy = (this.vy / speed) * MAX_VELOCITY;
        }

        // Atualizar posição
        this.x += this.vx;
        this.y += this.vy;

        // Colisão com bordas
        if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx = 0;
        }
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
            this.vx = 0;
        }
        if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.vy = 0;
        }
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
            this.vy = 0;
        }
    }

    draw() {
        // Desenhar partícula
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Desenhar brilho
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Desenhar símbolo de carga
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (this.charge > 0) {
            ctx.fillText('+', this.x, this.y);
        } else if (this.charge < 0) {
            ctx.fillText('−', this.x, this.y);
        }
    }

    contains(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.radius + 10;
    }

    startDrag(x, y) {
        if (this.isDraggable && this.contains(x, y)) {
            this.isDragging = true;
            this.dragOffsetX = x - this.x;
            this.dragOffsetY = y - this.y;
            return true;
        }
        return false;
    }

    drag(x, y) {
        if (this.isDragging) {
            this.x = x - this.dragOffsetX;
            this.y = y - this.dragOffsetY;
            this.vx = 0;
            this.vy = 0;
        }
    }

    stopDrag() {
        this.isDragging = false;
    }
}

// Classe para o alvo
class Target {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.pulsePhase = 0;
    }

    update() {
        this.pulsePhase += 0.05;
    }

    draw() {
        const pulse = 1 + Math.sin(this.pulsePhase) * 0.2;
        ctx.fillStyle = 'rgba(0, 255, 136, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Desenhar checkboard pattern
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', this.x, this.y);
    }

    contains(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy) <= this.radius;
    }
}

// Classe para obstáculos
class Obstacle {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw() {
        ctx.fillStyle = '#1a2040';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#2a3060';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    contains(x, y, radius) {
        return !(x + radius < this.x || x - radius > this.x + this.width ||
                 y + radius < this.y || y - radius > this.y + this.height);
    }
}

// Variáveis do nível
let electron;
let charges = [];
let target;
let obstacles = [];
let draggedParticle = null;

function initLevel() {
    charges = [];
    obstacles = [];

    if (level === 1) {
        // Nível 1: Simples - uma carga positiva
        electron = new Particle(100, canvas.height / 2, -1, 8, '#00ffff');
        charges.push(new Particle(canvas.width / 2, canvas.height / 2, 1, 12, '#ff2222', true));
        target = new Target(canvas.width - 100, canvas.height / 2, 20);
        
        // Adicionar alguns obstáculos
        obstacles.push(new Obstacle(canvas.width / 2 - 50, 100, 100, 30));
        obstacles.push(new Obstacle(canvas.width / 2 - 50, canvas.height - 130, 100, 30));
    } else if (level === 2) {
        // Nível 2: Intermediário - duas cargas
        electron = new Particle(50, canvas.height / 2, -1, 8, '#00ffff');
        charges.push(new Particle(canvas.width / 2 - 100, canvas.height / 2 - 80, 1, 12, '#ff2222', true));
        charges.push(new Particle(canvas.width / 2 + 100, canvas.height / 2 + 80, -1, 12, '#2244ff', true));
        target = new Target(canvas.width - 80, canvas.height / 2, 20);
        
        obstacles.push(new Obstacle(canvas.width / 2 - 30, canvas.height / 2 - 100, 60, 20));
        obstacles.push(new Obstacle(canvas.width / 2 - 30, canvas.height / 2 + 80, 60, 20));
    } else {
        // Nível 3+: Difícil - três cargas
        electron = new Particle(50, canvas.height / 2, -1, 8, '#00ffff');
        charges.push(new Particle(canvas.width / 3, canvas.height / 3, 1, 12, '#ff2222', true));
        charges.push(new Particle(canvas.width / 3, canvas.height * 2 / 3, -1, 12, '#2244ff', true));
        charges.push(new Particle(canvas.width * 2 / 3, canvas.height / 2, 1, 12, '#ff2222', true));
        target = new Target(canvas.width - 80, canvas.height / 2, 20);
        
        obstacles.push(new Obstacle(canvas.width / 2 - 40, 80, 80, 20));
        obstacles.push(new Obstacle(canvas.width / 2 - 40, canvas.height - 100, 80, 20));
    }

    isSimulating = false;
    gameState = GameState.PLAYING;
    updateUI();
}

function startGame() {
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('topUI').classList.remove('hidden');
    document.getElementById('infoDisplay').classList.remove('hidden');
    level = 1;
    initLevel();
}

function toggleSimulation() {
    isSimulating = !isSimulating;
    gameState = isSimulating ? GameState.SIMULATING : GameState.PLAYING;
    updateUI();
}

function stopSimulation() {
    isSimulating = false;
    gameState = GameState.PLAYING;
    updateUI();
}

function resetLevel() {
    isSimulating = false;
    initLevel();
    document.getElementById('gameOverScreen').classList.add('hidden');
}

function backToMenu() {
    gameState = GameState.MENU;
    isSimulating = false;
    document.getElementById('menuScreen').classList.remove('hidden');
    document.getElementById('topUI').classList.add('hidden');
    document.getElementById('infoDisplay').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
}

function updateUI() {
    const playBtn = document.getElementById('playBtn');
    const stopBtn = document.getElementById('stopBtn');

    if (isSimulating) {
        playBtn.classList.add('hidden');
        stopBtn.classList.remove('hidden');
    } else {
        playBtn.classList.remove('hidden');
        stopBtn.classList.add('hidden');
    }
}

function calculatePotential() {
    let potential = 0;
    for (let charge of charges) {
        const dx = electron.x - charge.x;
        const dy = electron.y - charge.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 0.1) {
            potential += (COULOMB_CONSTANT * charge.charge) / distance;
        }
    }
    return potential;
}

function checkCollisions() {
    // Verificar colisão com alvo
    if (target.contains(electron.x, electron.y)) {
        gameState = GameState.WON;
        isSimulating = false;
        document.getElementById('gameOverTitle').textContent = `NÍVEL ${level} COMPLETO! 🎉`;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        return;
    }

    // Verificar colisão com obstáculos
    for (let obstacle of obstacles) {
        if (obstacle.contains(electron.x, electron.y, electron.radius)) {
            gameState = GameState.LOST;
            isSimulating = false;
            document.getElementById('gameOverTitle').textContent = 'COLIDIU! 💥';
            document.getElementById('gameOverScreen').classList.remove('hidden');
            return;
        }
    }

    // Verificar colisão com cargas
    for (let charge of charges) {
        const dx = electron.x - charge.x;
        const dy = electron.y - charge.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < electron.radius + charge.radius) {
            gameState = GameState.LOST;
            isSimulating = false;
            document.getElementById('gameOverTitle').textContent = 'COLIDIU COM A CARGA! 💥';
            document.getElementById('gameOverScreen').classList.remove('hidden');
            return;
        }
    }
}

function drawBackground() {
    ctx.fillStyle = '#0a0a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Desenhar grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawFieldLines() {
    if (charges.length === 0) return;

    ctx.strokeStyle = 'rgba(0, 150, 255, 0.2)';
    ctx.lineWidth = 1;

    // Desenhar linhas de equipotencial (círculos)
    for (let charge of charges) {
        for (let r = 30; r < 200; r += 40) {
            ctx.beginPath();
            ctx.arc(charge.x, charge.y, r, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

function updateInfoDisplay() {
    const potential = calculatePotential();
    const dx = electron.x - target.x;
    const dy = electron.y - target.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    document.getElementById('potentialValue').textContent = potential.toFixed(2);
    document.getElementById('distanceValue').textContent = distance.toFixed(2);
    document.getElementById('statusValue').textContent = isSimulating ? 'Simulando...' : 'Parado';
}

function update() {
    if (gameState === GameState.MENU) return;

    // Atualizar partículas
    if (isSimulating) {
        electron.update([...charges]);
        for (let charge of charges) {
            charge.update([electron, ...charges.filter(c => c !== charge)]);
        }
    }

    // Atualizar alvo
    target.update();

    // Verificar colisões
    checkCollisions();

    // Atualizar UI
    updateInfoDisplay();
}

function draw() {
    drawBackground();
    drawFieldLines();

    // Desenhar obstáculos
    for (let obstacle of obstacles) {
        obstacle.draw();
    }

    // Desenhar alvo
    target.draw();

    // Desenhar cargas
    for (let charge of charges) {
        charge.draw();
    }

    // Desenhar elétron
    electron.draw();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Controle de mouse
document.addEventListener('mousedown', (e) => {
    if (gameState !== GameState.PLAYING && gameState !== GameState.SIMULATING) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    for (let charge of charges) {
        if (charge.startDrag(x, y)) {
            draggedParticle = charge;
            break;
        }
    }
});

document.addEventListener('mousemove', (e) => {
    if (!draggedParticle) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    draggedParticle.drag(x, y);
});

document.addEventListener('mouseup', () => {
    if (draggedParticle) {
        draggedParticle.stopDrag();
        draggedParticle = null;
    }
});

// Controle de toque (mobile)
document.addEventListener('touchstart', (e) => {
    if (gameState !== GameState.PLAYING && gameState !== GameState.SIMULATING) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);

    for (let charge of charges) {
        if (charge.startDrag(x, y)) {
            draggedParticle = charge;
            break;
        }
    }
});

document.addEventListener('touchmove', (e) => {
    if (!draggedParticle) return;
    e.preventDefault();

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);

    draggedParticle.drag(x, y);
});

document.addEventListener('touchend', () => {
    if (draggedParticle) {
        draggedParticle.stopDrag();
        draggedParticle = null;
    }
});

function showInstructions() {
    alert('ELETRON QUEST - Instruções\n\n' +
          '🎮 OBJETIVO: Guiar o elétron (azul) até o alvo (verde).\n\n' +
          '📋 CONTROLES:\n' +
          '- Arraste as cargas (vermelho/azul) para posicioná-las\n' +
          '- Clique em INICIAR para começar a simulação\n' +
          '- As cargas se repelem/atraem seguindo a Lei de Coulomb\n\n' +
          '⚡ FÍSICA:\n' +
          '- Cargas iguais se REPELEM\n' +
          '- Cargas opostas se ATRAEM\n' +
          '- Quanto mais próxima, maior a força!\n\n' +
          'Boa sorte! 🚀');
}

// Event listeners para botões
document.getElementById('playMenuBtn').addEventListener('click', startGame);
document.getElementById('instructionsBtn').addEventListener('click', showInstructions);

// Iniciar loop
gameLoop();
