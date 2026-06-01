// Audio Manager using Web Audio API for custom 8-bit sound effects and BGM
class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmInterval = null;
    this.isMuted = false;
    this.isBgmPlaying = false;
    
    // Tetris Theme A (Korobeiniki) notes and durations (pitch, duration in seconds)
    this.themeNotes = [
      { note: "E5", dur: 0.5 }, { note: "B4", dur: 0.25 }, { note: "C5", dur: 0.25 }, { note: "D5", dur: 0.5 }, { note: "C5", dur: 0.25 }, { note: "B4", dur: 0.25 },
      { note: "A4", dur: 0.5 }, { note: "A4", dur: 0.25 }, { note: "C5", dur: 0.25 }, { note: "E5", dur: 0.5 }, { note: "D5", dur: 0.25 }, { note: "C5", dur: 0.25 },
      { note: "B4", dur: 0.75 }, { note: "C5", dur: 0.25 }, { note: "D5", dur: 0.5 }, { note: "E5", dur: 0.5 },
      { note: "C5", dur: 0.5 }, { note: "A4", dur: 0.5 }, { note: "A4", dur: 0.5 }, { note: "rest", dur: 0.5 },
      
      { note: "D5", dur: 0.75 }, { note: "F5", dur: 0.25 }, { note: "A5", dur: 0.5 }, { note: "G5", dur: 0.25 }, { note: "F5", dur: 0.25 },
      { note: "E5", dur: 0.75 }, { note: "C5", dur: 0.25 }, { note: "E5", dur: 0.5 }, { note: "D5", dur: 0.25 }, { note: "C5", dur: 0.25 },
      { note: "B4", dur: 0.5 }, { note: "B4", dur: 0.25 }, { note: "C5", dur: 0.25 }, { note: "D5", dur: 0.5 }, { note: "E5", dur: 0.5 },
      { note: "C5", dur: 0.5 }, { note: "A4", dur: 0.5 }, { note: "A4", dur: 0.5 }, { note: "rest", dur: 0.5 }
    ];
    
    this.noteFreqs = {
      "A4": 440.00, "A#4": 466.16, "B4": 493.88, "C5": 523.25, "C#5": 554.37, "D5": 587.33, "D#5": 622.25,
      "E5": 659.25, "F5": 698.46, "F#5": 739.99, "G5": 783.99, "G#5": 830.61, "A5": 880.00, "rest": 0
    };
    
    this.currentNoteIndex = 0;
  }

  init() {
    if (this.ctx) return;
    
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
    
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    this.bgmGain.connect(this.masterGain);
    
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    } else {
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  playSFX(type) {
    this.init();
    if (this.isMuted) return;
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    const now = this.ctx.currentTime;
    
    switch (type) {
      case 'rotate': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      case 'drop': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
        
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'hard-drop': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(40, now + 0.15);
        
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'line-clear': {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          
          gain.gain.setValueAtTime(0.2, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.06 + 0.15);
          
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.15);
        });
        break;
      }
      case 'level-up': {
        const notes = [523.25, 659.25, 783.99, 987.77];
        notes.forEach((freq) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.4);
          
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
          
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.4);
        });
        break;
      }
      case 'game-over': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(55, now + 0.8);
        
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.8);
        break;
      }
    }
  }

  startBGM() {
    this.init();
    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    this.currentNoteIndex = 0;
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    this.playNextBgmNote();
  }

  stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmInterval) {
      clearTimeout(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  playNextBgmNote() {
    if (!this.isBgmPlaying || this.isMuted) return;
    
    const now = this.ctx.currentTime;
    const noteObj = this.themeNotes[this.currentNoteIndex];
    const freq = this.noteFreqs[noteObj.note];
    const duration = noteObj.dur * 0.65;
    
    if (freq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration - 0.02);
      
      osc.connect(gain);
      gain.connect(this.bgmGain);
      
      osc.start(now);
      osc.stop(now + duration);
    }
    
    this.currentNoteIndex = (this.currentNoteIndex + 1) % this.themeNotes.length;
    
    this.bgmInterval = setTimeout(() => {
      this.playNextBgmNote();
    }, duration * 1000);
  }
}

const audio = new AudioManager();

// Tetris Game Settings
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30; // pixels
const PREVIEW_SIZE = 24; // smaller blocks for previews

// Canvas Elements
const canvas = document.getElementById('gameBoard');
const ctx = canvas.getContext('2d');

const holdCanvas = document.getElementById('holdCanvas');
const holdCtx = holdCanvas.getContext('2d');

const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas.getContext('2d');

// Game variables
let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let score = 0;
let lines = 0;
let level = 1;
let highScore = 0;
try {
  highScore = localStorage.getItem('tetrisHighScore') || 0;
} catch (e) {
  console.warn('localStorage access denied', e);
}
let gameOver = false;
let isPaused = false;
let gameStarted = false;

// Audio UI controls state
let sfxEnabled = true;
let bgmEnabled = true;

// Level-based drop intervals (in milliseconds)
const speedMap = {
  1: 800, 2: 720, 3: 630, 4: 550, 5: 470,
  6: 380, 7: 300, 8: 220, 9: 130, 10: 100
};

let dropCounter = 0;
let lastTime = 0;

// Tetromino Definitions
const SHAPES = {
  'I': [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ],
  'O': [
    [2, 2],
    [2, 2]
  ],
  'T': [
    [0, 3, 0],
    [3, 3, 3],
    [0, 0, 0]
  ],
  'S': [
    [0, 4, 4],
    [4, 4, 0],
    [0, 0, 0]
  ],
  'Z': [
    [5, 5, 0],
    [0, 5, 5],
    [0, 0, 0]
  ],
  'J': [
    [6, 0, 0],
    [6, 6, 6],
    [0, 0, 0]
  ],
  'L': [
    [0, 0, 7],
    [7, 7, 7],
    [0, 0, 0]
  ]
};

const COLORS = {
  0: '#000000',
  1: '#00f0f0', // I (Cyan)
  2: '#f0f000', // O (Yellow)
  3: '#a000f0', // T (Purple)
  4: '#00f000', // S (Green)
  5: '#f00000', // Z (Red)
  6: '#0000f0', // J (Blue)
  7: '#f0a000', // L (Orange)
};

// Current piece variables
let piece = null;
let nextQueue = [];
let holdPiece = null;
let hasHeld = false;

// Visual Effects
let particles = [];
let screenShakeTime = 0;

class Piece {
  constructor(type, matrix) {
    this.type = type;
    this.matrix = matrix;
    this.x = Math.floor((COLS - matrix[0].length) / 2);
    this.y = type === 'I' ? -1 : 0;
  }
}

// Particle System for line clearing
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 8;
    this.vy = (Math.random() - 0.5) * 8 - 3;
    this.alpha = 1;
    this.color = color;
    this.size = Math.random() * 4 + 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.25; // gravity
    this.alpha -= 0.02;
  }

  draw(context) {
    context.save();
    context.globalAlpha = this.alpha;
    context.fillStyle = this.color;
    context.shadowBlur = 8;
    context.shadowColor = this.color;
    context.fillRect(this.x, this.y, this.size, this.size);
    context.restore();
  }
}

function spawnParticles(row, color) {
  const y = row * BLOCK_SIZE + BLOCK_SIZE / 2;
  for (let col = 0; col < COLS; col++) {
    const x = col * BLOCK_SIZE + BLOCK_SIZE / 2;
    for (let i = 0; i < 6; i++) {
      particles.push(new Particle(x, y, color));
    }
  }
}

// Sound effects & BGM triggers
function playSound(type) {
  if (sfxEnabled) audio.playSFX(type);
}

// Bag system for random Tetromino generation
let bag = [];
function getNextTetromino() {
  if (bag.length === 0) {
    const keys = Object.keys(SHAPES);
    bag = [...keys];
    // Shuffle bag
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  const type = bag.pop();
  return new Piece(type, JSON.parse(JSON.stringify(SHAPES[type])));
}

function initQueue() {
  nextQueue = [];
  for (let i = 0; i < 3; i++) {
    nextQueue.push(getNextTetromino());
  }
}

function getNextPieceFromQueue() {
  const next = nextQueue.shift();
  nextQueue.push(getNextTetromino());
  return next;
}

// Collision detection
function collide(grid, piece) {
  const matrix = piece.matrix;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] !== 0) {
        const boardX = piece.x + c;
        const boardY = piece.y + r;
        
        // Out of bounds check
        if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
          return true;
        }
        
        // Grid collision (skip if above screen)
        if (boardY >= 0 && grid[boardY][boardX] !== 0) {
          return true;
        }
      }
    }
  }
  return false;
}

// Ghost Piece (for landing preview)
function getGhostY() {
  if (!piece) return 0;
  let ghostY = piece.y;
  const tempPiece = { ...piece, y: ghostY };
  while (!collide(grid, tempPiece)) {
    ghostY++;
    tempPiece.y = ghostY;
  }
  return ghostY - 1;
}

// Put piece into the static grid
function mergeGrid() {
  piece.matrix.forEach((row, r) => {
    row.forEach((value, c) => {
      if (value !== 0) {
        const boardY = piece.y + r;
        const boardX = piece.x + c;
        if (boardY >= 0) {
          grid[boardY][boardX] = value;
        } else {
          // Locked block above view height -> Game Over
          gameOver = true;
        }
      }
    });
  });
}

// Line clearing and score handling
function checkLineClears() {
  let clearedLines = 0;
  let lastColor = '#fff';
  
  for (let r = ROWS - 1; r >= 0; r--) {
    if (grid[r].every(val => val !== 0)) {
      // capture a block color for particles
      const filledCell = grid[r].find(val => val !== 0);
      lastColor = COLORS[filledCell] || '#fff';
      
      spawnParticles(r, lastColor);
      grid.splice(r, 1);
      grid.unshift(Array(COLS).fill(0));
      clearedLines++;
      r++; // Repeat check on this index because lines shifted down
    }
  }

  if (clearedLines > 0) {
    screenShakeTime = 12;
    lines += clearedLines;
    
    // Scoring logic
    const baseScores = { 1: 100, 2: 300, 3: 500, 4: 800 };
    score += (baseScores[clearedLines] || 0) * level;
    
    playSound('line-clear');
    
    // Level up logic (every 10 lines)
    const nextLevel = Math.floor(lines / 10) + 1;
    if (nextLevel > level && level < 10) {
      level = nextLevel;
      playSound('level-up');
    }
    
    updateScoreboard();
  }
}

// Hold current piece
function hold() {
  if (hasHeld || !gameStarted || isPaused || gameOver) return;
  
  playSound('rotate');
  
  const currentType = piece.type;
  
  if (holdPiece === null) {
    holdPiece = currentType;
    piece = getNextPieceFromQueue();
  } else {
    const temp = holdPiece;
    holdPiece = currentType;
    piece = new Piece(temp, JSON.parse(JSON.stringify(SHAPES[temp])));
  }
  
  hasHeld = true;
  drawPreviews();
}

// Basic Super Rotation System (SRS) wall kicks
function rotate() {
  if (gameOver || isPaused || !piece) return;
  
  const matrix = piece.matrix;
  const n = matrix.length;
  
  // Transpose and reverse rows (clockwise rotation)
  const rotated = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      rotated[c][n - 1 - r] = matrix[r][c];
    }
  }
  
  const oldMatrix = piece.matrix;
  piece.matrix = rotated;
  
  // Simple Wall Kick Checks
  const kicks = [0, -1, 1, -2, 2];
  let success = false;
  
  for (let dx of kicks) {
    piece.x += dx;
    if (!collide(grid, piece)) {
      success = true;
      playSound('rotate');
      break;
    }
    piece.x -= dx; // Revert
  }
  
  if (!success) {
    piece.matrix = oldMatrix; // Fail safe
  }
}

// Piece drop logic
function drop() {
  if (gameOver || isPaused) return;
  piece.y++;
  if (collide(grid, piece)) {
    piece.y--;
    mergeGrid();
    checkLineClears();
    
    if (!gameOver) {
      piece = getNextPieceFromQueue();
      hasHeld = false;
      playSound('drop');
    } else {
      handleGameOver();
    }
  }
  dropCounter = 0;
}

function hardDrop() {
  if (gameOver || isPaused || !piece) return;
  
  let dropCount = 0;
  while (!collide(grid, piece)) {
    piece.y++;
    dropCount++;
  }
  piece.y--;
  
  score += dropCount * 2;
  playSound('hard-drop');
  screenShakeTime = 6;
  
  mergeGrid();
  checkLineClears();
  
  if (!gameOver) {
    piece = getNextPieceFromQueue();
    hasHeld = false;
  } else {
    handleGameOver();
  }
  dropCounter = 0;
  updateScoreboard();
}

// Graphic drawing functions
function drawBlock(context, x, y, colorCode, isGhost = false, size = BLOCK_SIZE) {
  const color = COLORS[colorCode];
  
  context.fillStyle = isGhost ? 'rgba(255, 255, 255, 0.08)' : color;
  
  if (isGhost) {
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.strokeRect(x * size + 2, y * size + 2, size - 4, size - 4);
    return;
  }
  
  // High quality neon render
  context.shadowBlur = 10;
  context.shadowColor = color;
  
  // Bevel structure
  context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  
  // Draw inner highlights for premium aesthetic
  context.fillStyle = 'rgba(255, 255, 255, 0.2)';
  context.fillRect(x * size + 2, y * size + 2, size - 4, 3);
  context.fillRect(x * size + 2, y * size + 2, 3, size - 4);
  
  context.shadowBlur = 0; // reset
}

function drawBoard() {
  // Clear main board
  ctx.fillStyle = '#080512';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Apply Screen Shake if active
  ctx.save();
  if (screenShakeTime > 0) {
    const dx = (Math.random() - 0.5) * 4;
    const dy = (Math.random() - 0.5) * 4;
    ctx.translate(dx, dy);
    screenShakeTime--;
  }
  
  // Draw Grid Lines (Subtle neon grid)
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK_SIZE, 0);
    ctx.lineTo(c * BLOCK_SIZE, canvas.height);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK_SIZE);
    ctx.lineTo(canvas.width, r * BLOCK_SIZE);
    ctx.stroke();
  }
  
  // Draw Static Grid blocks
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== 0) {
        drawBlock(ctx, c, r, grid[r][c]);
      }
    }
  }
  
  // Draw active and ghost piece
  if (piece) {
    const ghostY = getGhostY();
    
    // Ghost Piece
    piece.matrix.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0) {
          drawBlock(ctx, piece.x + c, ghostY + r, value, true);
        }
      });
    });
    
    // Active Piece
    piece.matrix.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0 && piece.y + r >= 0) {
          drawBlock(ctx, piece.x + c, piece.y + r, value);
        }
      });
    });
  }
  
  // Update and draw Particles
  particles.forEach((p, idx) => {
    p.update();
    p.draw(ctx);
    if (p.alpha <= 0) particles.splice(idx, 1);
  });
  
  ctx.restore();
}

function drawPreviews() {
  // Clear hold
  holdCtx.fillStyle = '#080512';
  holdCtx.fillRect(0, 0, holdCanvas.width, holdCanvas.height);
  
  if (holdPiece) {
    const matrix = SHAPES[holdPiece];
    const colorCode = Object.keys(SHAPES).indexOf(holdPiece) + 1;
    const offset = (holdCanvas.width - matrix[0].length * PREVIEW_SIZE) / 2;
    const offsetY = (holdCanvas.height - matrix.length * PREVIEW_SIZE) / 2;
    
    matrix.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0) {
          drawBlock(holdCtx, c, r, colorCode, false, PREVIEW_SIZE);
        }
      });
    });
  }
  
  // Clear Next queue (draw top 3)
  nextCtx.fillStyle = '#080512';
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
  
  nextQueue.forEach((nextP, index) => {
    const matrix = nextP.matrix;
    const colorCode = Object.keys(SHAPES).indexOf(nextP.type) + 1;
    const itemHeight = nextCanvas.height / 3;
    const offsetX = (nextCanvas.width - matrix[0].length * PREVIEW_SIZE) / 2;
    const offsetY = index * itemHeight + (itemHeight - matrix.length * PREVIEW_SIZE) / 2;
    
    nextCtx.save();
    nextCtx.translate(offsetX, offsetY);
    matrix.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0) {
          drawBlock(nextCtx, c, r, colorCode, false, PREVIEW_SIZE);
        }
      });
    });
    nextCtx.restore();
  });
}

function updateScoreboard() {
  document.getElementById('score').innerText = score;
  document.getElementById('lines').innerText = lines;
  document.getElementById('level').innerText = level;
  
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('tetrisHighScore', highScore);
  }
  document.getElementById('highScore').innerText = highScore;
}

// Game State Management
function start() {
  if (gameStarted && !gameOver) return;
  
  // Reset grid & stats
  grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  score = 0;
  lines = 0;
  level = 1;
  gameOver = false;
  isPaused = false;
  gameStarted = true;
  holdPiece = null;
  hasHeld = false;
  particles = [];
  
  initQueue();
  piece = getNextPieceFromQueue();
  
  updateScoreboard();
  drawPreviews();
  
  document.getElementById('startOverlay').classList.remove('active');
  document.getElementById('gameOverOverlay').classList.remove('active');
  document.getElementById('pauseOverlay').classList.remove('active');
  
  if (bgmEnabled) {
    audio.startBGM();
  }
  
  lastTime = performance.now();
  requestAnimationFrame(update);
}

function togglePause() {
  if (!gameStarted || gameOver) return;
  isPaused = !isPaused;
  
  const pauseOverlay = document.getElementById('pauseOverlay');
  if (isPaused) {
    pauseOverlay.classList.add('active');
    audio.stopBGM();
  } else {
    pauseOverlay.classList.remove('active');
    if (bgmEnabled) audio.startBGM();
    lastTime = performance.now();
    requestAnimationFrame(update);
  }
}

function handleGameOver() {
  gameOver = true;
  audio.stopBGM();
  playSound('game-over');
  document.getElementById('finalScore').innerText = score;
  document.getElementById('gameOverOverlay').classList.add('active');
}

// Core Game Loop
function update(time = 0) {
  if (gameOver || isPaused) return;
  
  const deltaTime = time - lastTime;
  lastTime = time;
  
  dropCounter += deltaTime;
  const speed = speedMap[level] || 100;
  if (dropCounter > speed) {
    drop();
  }
  
  drawBoard();
  requestAnimationFrame(update);
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (!gameStarted || gameOver) return;
  
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    togglePause();
    e.preventDefault();
    return;
  }
  
  if (isPaused) return;
  
  switch (e.key) {
    case 'ArrowLeft':
      piece.x--;
      if (collide(grid, piece)) piece.x++;
      else playSound('drop');
      break;
    case 'ArrowRight':
      piece.x++;
      if (collide(grid, piece)) piece.x--;
      else playSound('drop');
      break;
    case 'ArrowDown':
      drop();
      break;
    case 'ArrowUp':
      rotate();
      break;
    case ' ':
      hardDrop();
      break;
    case 'c':
    case 'C':
    case 'Shift':
      hold();
      break;
  }
  e.preventDefault();
});

// Setup button clicks and UI listeners
document.getElementById('btnStart').addEventListener('click', start);
document.getElementById('btnRestart').addEventListener('click', start);
document.getElementById('btnResume').addEventListener('click', togglePause);

// Settings
const toggleSoundBtn = document.getElementById('toggleSound');
toggleSoundBtn.addEventListener('click', () => {
  sfxEnabled = !sfxEnabled;
  bgmEnabled = sfxEnabled;
  if (!bgmEnabled) {
    audio.stopBGM();
  } else if (gameStarted && !isPaused && !gameOver) {
    audio.startBGM();
  }
  toggleSoundBtn.innerText = sfxEnabled ? "SOUND ON" : "SOUND OFF";
  toggleSoundBtn.classList.toggle('btn-secondary', !sfxEnabled);
});

// Mobile Controls trigger
document.getElementById('m-left').addEventListener('click', () => {
  if (piece && !isPaused && !gameOver) {
    piece.x--;
    if (collide(grid, piece)) piece.x++;
    else playSound('drop');
    drawBoard();
  }
});

document.getElementById('m-right').addEventListener('click', () => {
  if (piece && !isPaused && !gameOver) {
    piece.x++;
    if (collide(grid, piece)) piece.x--;
    else playSound('drop');
    drawBoard();
  }
});

document.getElementById('m-rotate').addEventListener('click', () => {
  if (piece && !isPaused && !gameOver) {
    rotate();
    drawBoard();
  }
});

document.getElementById('m-down').addEventListener('click', () => {
  if (piece && !isPaused && !gameOver) {
    drop();
    drawBoard();
  }
});

document.getElementById('m-hard').addEventListener('click', () => {
  if (piece && !isPaused && !gameOver) {
    hardDrop();
    drawBoard();
  }
});

document.getElementById('m-hold').addEventListener('click', () => {
  hold();
});

// Set high score on load
document.getElementById('highScore').innerText = highScore;

// Initial Draw on board
ctx.fillStyle = '#080512';
ctx.fillRect(0, 0, canvas.width, canvas.height);
holdCtx.fillStyle = '#080512';
holdCtx.fillRect(0, 0, holdCanvas.width, holdCanvas.height);
nextCtx.fillStyle = '#080512';
nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
