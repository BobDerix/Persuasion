/* ============================================
   DART DARE — Main Application
   ============================================ */

// ---- Challenge Definitions ----

const PLAYER_COLORS = ['player-color-0', 'player-color-1', 'player-color-2', 'player-color-3'];
const PLAYER_HEX = ['#e63946', '#3a86ff', '#8338ec', '#06d6a0'];

const BOARD_NUMBERS = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];

// Clockwise order on a standard dartboard
const BOARD_ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];

function getNeighbors(num) {
  const idx = BOARD_ORDER.indexOf(num);
  const left = BOARD_ORDER[(idx - 1 + 20) % 20];
  const right = BOARD_ORDER[(idx + 1) % 20];
  return [left, right];
}

const ChallengeGenerators = {
  // EASY challenges (1-2 points)
  hitSingle() {
    const num = pick(BOARD_NUMBERS);
    return {
      type: 'Single',
      target: `${num}`,
      description: `Hit the single ${num}`,
      points: 2,
      difficulty: 'easy',
    };
  },

  hitOddOrEven() {
    const isOdd = Math.random() < 0.5;
    return {
      type: isOdd ? 'Odd Numbers' : 'Even Numbers',
      target: isOdd ? 'ODD' : 'EVEN',
      description: `Hit any ${isOdd ? 'odd' : 'even'} number`,
      points: 1,
      difficulty: 'easy',
    };
  },

  hitHighLow() {
    const isHigh = Math.random() < 0.5;
    return {
      type: isHigh ? 'High Zone' : 'Low Zone',
      target: isHigh ? '11-20' : '1-10',
      description: `Hit any number ${isHigh ? 'from 11 to 20' : 'from 1 to 10'}`,
      points: 1,
      difficulty: 'easy',
    };
  },

  hitColor() {
    const isBlack = Math.random() < 0.5;
    // Standard board: black segments are 20,18,13,10,2,3,7,8,14,12
    return {
      type: 'Color Zone',
      target: isBlack ? 'BLACK' : 'WHITE',
      description: `Hit any ${isBlack ? 'black' : 'white'} segment`,
      points: 1,
      difficulty: 'easy',
    };
  },

  hitNeighbor() {
    const num = pick(BOARD_NUMBERS);
    const [l, r] = getNeighbors(num);
    return {
      type: 'Neighborhood',
      target: `${num}`,
      description: `Hit ${num} or a neighbor (${l} or ${r})`,
      points: 2,
      difficulty: 'easy',
    };
  },

  // MEDIUM challenges (3-4 points)
  hitDouble() {
    const num = pick(BOARD_NUMBERS);
    return {
      type: 'Double',
      target: `D${num}`,
      description: `Hit the double ${num}`,
      points: 3,
      difficulty: 'medium',
    };
  },

  hitExactSingle() {
    const num = pick([1,2,3,4,5,6,7,8,9,10]);
    return {
      type: 'Precision',
      target: `${num}`,
      description: `Hit exactly single ${num} (not double/triple)`,
      points: 3,
      difficulty: 'medium',
    };
  },

  hitOuterBull() {
    return {
      type: 'Outer Bull',
      target: '25',
      description: 'Hit the outer bullseye (25)',
      points: 4,
      difficulty: 'medium',
    };
  },

  hitTopHalf() {
    // Top half of the physical board
    return {
      type: 'Top Board',
      target: 'TOP',
      description: 'Hit a number in the top half of the board (20, 1, 18, 4, 13, 6)',
      points: 3,
      difficulty: 'medium',
    };
  },

  hitSpecificRange() {
    const ranges = [
      { label: '15-20', desc: 'from 15 to 20' },
      { label: '1-5', desc: 'from 1 to 5' },
      { label: '16-20', desc: 'from 16 to 20' },
    ];
    const range = pick(ranges);
    return {
      type: 'Range Shot',
      target: range.label,
      description: `Hit any number ${range.desc}`,
      points: 3,
      difficulty: 'medium',
    };
  },

  // HARD challenges (5-6 points)
  hitTriple() {
    const num = pick(BOARD_NUMBERS);
    return {
      type: 'Triple',
      target: `T${num}`,
      description: `Hit the triple ${num}`,
      points: 5,
      difficulty: 'hard',
    };
  },

  hitBullseye() {
    return {
      type: 'Bullseye',
      target: 'BULL',
      description: 'Hit the inner bullseye (50)',
      points: 6,
      difficulty: 'hard',
    };
  },

  hitDoubleTop() {
    return {
      type: 'Double Top',
      target: 'D20',
      description: 'Hit the double 20',
      points: 5,
      difficulty: 'hard',
    };
  },

  hitTriple20() {
    return {
      type: 'The Big One',
      target: 'T20',
      description: 'Hit the triple 20',
      points: 6,
      difficulty: 'hard',
    };
  },

  hitTripleSmall() {
    const smallNums = [1,2,3,4,5,6,7,8,9,10];
    const num = pick(smallNums);
    return {
      type: 'Small Triple',
      target: `T${num}`,
      description: `Hit the triple ${num}`,
      points: 5,
      difficulty: 'hard',
    };
  },
};

const EASY_GENERATORS = ['hitSingle', 'hitOddOrEven', 'hitHighLow', 'hitColor', 'hitNeighbor'];
const MEDIUM_GENERATORS = ['hitDouble', 'hitExactSingle', 'hitOuterBull', 'hitTopHalf', 'hitSpecificRange'];
const HARD_GENERATORS = ['hitTriple', 'hitBullseye', 'hitDoubleTop', 'hitTriple20', 'hitTripleSmall'];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateChallenge(difficulty) {
  let pool;
  if (difficulty === 'easy') {
    pool = EASY_GENERATORS;
  } else if (difficulty === 'hard') {
    pool = HARD_GENERATORS;
  } else {
    // mixed: weighted distribution — 30% easy, 45% medium, 25% hard
    const roll = Math.random();
    if (roll < 0.30) pool = EASY_GENERATORS;
    else if (roll < 0.75) pool = MEDIUM_GENERATORS;
    else pool = HARD_GENERATORS;
  }
  const gen = pick(pool);
  return ChallengeGenerators[gen]();
}

function generateChallengeSet(count, difficulty) {
  const challenges = [];
  let lastType = '';
  for (let i = 0; i < count; i++) {
    let c;
    let attempts = 0;
    // Avoid repeating the same type twice in a row
    do {
      c = generateChallenge(difficulty);
      attempts++;
    } while (c.type === lastType && attempts < 10);
    lastType = c.type;
    challenges.push(c);
  }
  return challenges;
}

// ---- Audio (Web Audio API — no external files) ----

const AudioFX = {
  ctx: null,

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      // Audio not available
    }
  },

  play(type) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'hit') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);
      } else if (type === 'miss') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
      } else if (type === 'streak') {
        // Two-tone chime
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1200, this.ctx.currentTime + 0.1);
        gain2.gain.setValueAtTime(0.12, this.ctx.currentTime + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
        osc2.start(this.ctx.currentTime + 0.1);
        osc2.stop(this.ctx.currentTime + 0.35);
      } else if (type === 'victory') {
        // Ascending arpeggio
        [523, 659, 784, 1047].forEach((freq, i) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.connect(g);
          g.connect(this.ctx.destination);
          o.type = 'sine';
          const t = this.ctx.currentTime + i * 0.15;
          o.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.12, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o.start(t);
          o.stop(t + 0.3);
        });
      }
    } catch (e) {
      // Ignore audio errors
    }
  },
};

// ---- Haptics ----

function vibrate(pattern) {
  if (navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

// ---- Confetti ----

function launchConfetti() {
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#e63946', '#ffd60a', '#06d6a0', '#3a86ff', '#8338ec', '#ff006e'];

  for (let i = 0; i < 100; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 100,
      y: canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 14 - 4,
      size: Math.random() * 6 + 3,
      color: pick(colors),
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      gravity: 0.25 + Math.random() * 0.1,
    });
  }

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.vy += p.gravity;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.vx *= 0.99;

      if (p.y < canvas.height + 50) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - frame / 120);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    }
    frame++;
    if (alive && frame < 150) {
      requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  }
  requestAnimationFrame(animate);
}

// ---- Main App ----

const App = {
  // State
  playerCount: 2,
  rounds: 12,
  difficulty: 'mixed',
  players: [],
  challenges: [],
  currentRound: 0,
  currentPlayerIdx: 0,
  scores: [],
  hits: [],
  streaks: [],
  isProcessing: false,

  // Streak banner element (created once)
  streakBanner: null,

  init() {
    this.setPlayerCount(2);
    this.setRounds(12);
    this.setDifficulty('mixed');

    // Create streak banner
    this.streakBanner = document.createElement('div');
    this.streakBanner.className = 'streak-banner';
    document.body.appendChild(this.streakBanner);

    // Prevent pull-to-refresh on mobile
    document.body.addEventListener('touchmove', (e) => {
      if (e.target.closest('.setup-content, .results-content, .modal-sheet')) return;
      e.preventDefault();
    }, { passive: false });
  },

  // ---- Screen Navigation ----

  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(`screen-${id}`).classList.add('active');
  },

  showHome() {
    this.showScreen('home');
  },

  showSetup() {
    AudioFX.init();
    this.showScreen('setup');
  },

  showRules() {
    document.getElementById('modal-rules').classList.add('active');
  },

  closeRules() {
    document.getElementById('modal-rules').classList.remove('active');
  },

  confirmQuit() {
    document.getElementById('modal-quit').classList.add('active');
  },

  closeQuitModal() {
    document.getElementById('modal-quit').classList.remove('active');
  },

  quitGame() {
    this.closeQuitModal();
    this.showHome();
  },

  // ---- Setup ----

  setPlayerCount(count) {
    this.playerCount = count;
    document.querySelectorAll('.count-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.count) === count);
    });
    this.renderPlayerNames();
  },

  setRounds(rounds) {
    this.rounds = rounds;
    document.querySelectorAll('.round-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.rounds) === rounds);
    });
  },

  setDifficulty(diff) {
    this.difficulty = diff;
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.diff === diff);
    });
  },

  renderPlayerNames() {
    const container = document.getElementById('player-names-container');
    const defaultNames = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];
    let html = '';
    for (let i = 0; i < this.playerCount; i++) {
      html += `
        <div class="player-name-input">
          <div class="player-badge ${PLAYER_COLORS[i]}">${i + 1}</div>
          <input type="text" id="pname-${i}" placeholder="${defaultNames[i]}" maxlength="12" autocomplete="off">
        </div>
      `;
    }
    container.innerHTML = html;
  },

  // ---- Game Start ----

  startGame() {
    // Gather player names
    this.players = [];
    for (let i = 0; i < this.playerCount; i++) {
      const input = document.getElementById(`pname-${i}`);
      const name = input.value.trim() || `Player ${i + 1}`;
      this.players.push(name);
    }

    // Generate challenges
    this.challenges = generateChallengeSet(this.rounds, this.difficulty);
    this.currentRound = 0;
    this.currentPlayerIdx = 0;
    this.scores = new Array(this.playerCount).fill(0);
    this.hits = new Array(this.playerCount).fill(0);
    this.streaks = new Array(this.playerCount).fill(0);
    this.isProcessing = false;

    this.renderScoreboard();
    this.showScreen('game');
    this.showChallenge();
  },

  // ---- Scoreboard ----

  renderScoreboard() {
    const container = document.getElementById('scoreboard');
    let html = '';
    for (let i = 0; i < this.playerCount; i++) {
      const active = i === this.currentPlayerIdx ? 'active-player' : '';
      html += `
        <div class="score-chip ${active}" id="score-chip-${i}">
          <div class="score-avatar ${PLAYER_COLORS[i]}">${this.players[i][0].toUpperCase()}</div>
          <div class="score-info">
            <div class="score-name">${this.players[i]}</div>
            <div class="score-value" id="score-val-${i}">${this.scores[i]}</div>
          </div>
        </div>
      `;
    }
    container.innerHTML = html;
  },

  updateScoreboard() {
    for (let i = 0; i < this.playerCount; i++) {
      const chip = document.getElementById(`score-chip-${i}`);
      const val = document.getElementById(`score-val-${i}`);
      chip.classList.toggle('active-player', i === this.currentPlayerIdx);
      val.textContent = this.scores[i];
    }
  },

  // ---- Challenge Display ----

  showChallenge() {
    const challenge = this.challenges[this.currentRound];
    const card = document.getElementById('challenge-card');

    // Round counter
    document.getElementById('game-round').textContent =
      `Round ${this.currentRound + 1} / ${this.rounds}`;

    // Animate card out then in
    card.classList.add('card-exit');

    setTimeout(() => {
      // Update card content
      card.className = 'challenge-card card-enter';
      card.classList.add(`diff-${challenge.difficulty}`);

      document.getElementById('challenge-difficulty').textContent =
        challenge.difficulty.toUpperCase();
      document.getElementById('challenge-type').textContent = challenge.type;
      document.getElementById('challenge-target').textContent = challenge.target;
      document.getElementById('challenge-desc').textContent = challenge.description;
      document.getElementById('challenge-points').textContent =
        `+${challenge.points} pts`;

      // Update turn indicator
      this.updateTurnIndicator();
      this.updateScoreboard();

      // Animate in
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          card.classList.remove('card-enter');
        });
      });
    }, 200);
  },

  updateTurnIndicator() {
    const indicator = document.getElementById('turn-indicator');
    indicator.style.background = PLAYER_HEX[this.currentPlayerIdx];
    document.getElementById('turn-name').textContent =
      `${this.players[this.currentPlayerIdx]}'s throw`;
  },

  // ---- Hit / Miss ----

  recordHit() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    const challenge = this.challenges[this.currentRound];
    this.scores[this.currentPlayerIdx] += challenge.points;
    this.hits[this.currentPlayerIdx]++;
    this.streaks[this.currentPlayerIdx]++;

    AudioFX.play('hit');
    vibrate(50);

    // Show streak banner if applicable
    const streak = this.streaks[this.currentPlayerIdx];
    if (streak >= 3) {
      AudioFX.play('streak');
      this.showStreakBanner(streak, this.players[this.currentPlayerIdx]);
    }

    this.showFeedback('hit', challenge.points);
  },

  recordMiss() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    this.streaks[this.currentPlayerIdx] = 0;

    AudioFX.play('miss');
    vibrate([30, 50, 30]);

    this.showFeedback('miss', 0);
  },

  showFeedback(type, points) {
    const overlay = document.getElementById('feedback-overlay');
    const icon = document.getElementById('feedback-icon');
    const text = document.getElementById('feedback-text');
    const pts = document.getElementById('feedback-points');

    overlay.className = 'feedback-overlay active';

    if (type === 'hit') {
      overlay.classList.add('hit-feedback');
      icon.textContent = '\u{1F3AF}';
      const hitPhrases = ['Nailed it!', 'Direct hit!', 'Bullseye!', 'On target!', 'Nice throw!'];
      text.textContent = pick(hitPhrases);
      pts.textContent = `+${points} pts`;
    } else {
      overlay.classList.add('miss-feedback');
      icon.textContent = '\u{1F4A8}';
      const missPhrases = ['Not this time', 'Just missed', 'Unlucky', 'Close one', 'Next time'];
      text.textContent = pick(missPhrases);
      pts.textContent = '0 pts';
    }

    setTimeout(() => {
      overlay.className = 'feedback-overlay';
      this.advanceTurn();
    }, 1000);
  },

  showStreakBanner(streak, name) {
    this.streakBanner.textContent = `\u{1F525} ${name} — ${streak} in a row!`;
    this.streakBanner.classList.add('visible');
    setTimeout(() => {
      this.streakBanner.classList.remove('visible');
    }, 2000);
  },

  advanceTurn() {
    this.currentPlayerIdx++;

    // All players have thrown for this challenge
    if (this.currentPlayerIdx >= this.playerCount) {
      this.currentPlayerIdx = 0;
      this.currentRound++;

      // Game over?
      if (this.currentRound >= this.rounds) {
        this.endGame();
        return;
      }

      // Next challenge
      this.showChallenge();
    } else {
      // Same challenge, next player
      this.updateTurnIndicator();
      this.updateScoreboard();
    }

    this.isProcessing = false;
  },

  // ---- Game End ----

  endGame() {
    AudioFX.play('victory');
    vibrate([100, 50, 100, 50, 200]);

    // Determine winner
    const maxScore = Math.max(...this.scores);
    const winnerIdx = this.scores.indexOf(maxScore);
    const isTie = this.scores.filter(s => s === maxScore).length > 1;

    // Winner text
    document.getElementById('winner-name').textContent = isTie ? "It's a tie!" : this.players[winnerIdx];
    document.getElementById('winner-label').textContent = isTie
      ? `${maxScore} points each`
      : 'wins the game!';

    // Sort players by score
    const ranked = this.players.map((name, i) => ({
      name,
      score: this.scores[i],
      hits: this.hits[i],
      colorClass: PLAYER_COLORS[i],
      initial: name[0].toUpperCase(),
    }));
    ranked.sort((a, b) => b.score - a.score);

    // Final scores
    const scoresContainer = document.getElementById('final-scores');
    scoresContainer.innerHTML = ranked.map((p, i) => `
      <div class="final-score-row ${i === 0 ? 'winner-row' : ''}" style="animation-delay: ${i * 0.1}s">
        <div class="rank">${i + 1}</div>
        <div class="player-avatar ${p.colorClass}">${p.initial}</div>
        <div class="name">${p.name}</div>
        <div class="points">${p.score} <span>pts</span></div>
      </div>
    `).join('');

    // Stats
    const totalHits = this.hits.reduce((a, b) => a + b, 0);
    const totalAttempts = this.rounds * this.playerCount;
    const bestStreak = Math.max(...this.streaks);
    const avgPoints = (this.scores.reduce((a, b) => a + b, 0) / this.playerCount).toFixed(1);

    document.getElementById('results-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-value">${totalHits}/${totalAttempts}</div>
        <div class="stat-label">Total Hits</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${Math.round((totalHits / totalAttempts) * 100)}%</div>
        <div class="stat-label">Hit Rate</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${avgPoints}</div>
        <div class="stat-label">Avg Score</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${this.rounds}</div>
        <div class="stat-label">Rounds</div>
      </div>
    `;

    this.showScreen('results');

    // Confetti after a beat
    setTimeout(() => launchConfetti(), 400);
  },

  // ---- Rematch ----

  rematch() {
    this.challenges = generateChallengeSet(this.rounds, this.difficulty);
    this.currentRound = 0;
    this.currentPlayerIdx = 0;
    this.scores = new Array(this.playerCount).fill(0);
    this.hits = new Array(this.playerCount).fill(0);
    this.streaks = new Array(this.playerCount).fill(0);
    this.isProcessing = false;

    this.renderScoreboard();
    this.showScreen('game');
    this.showChallenge();
  },
};

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
