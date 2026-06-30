// Audio Engine using Web Audio API for offline synth sounds
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.loadSettings();
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    loadSettings() {
        const savedMute = localStorage.getItem('seb7a_muted');
        this.muted = savedMute === 'true';
    }

    toggleMute() {
        this.muted = !this.muted;
        localStorage.setItem('seb7a_muted', this.muted);
        return this.muted;
    }

    playClick() {
        if (this.muted) return;
        this.init();
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        // Elegant wood block/bead click frequency
        osc.frequency.setValueAtTime(580, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.04);
        
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    }

    playPhaseChime() {
        if (this.muted) return;
        this.init();

        const now = this.ctx.currentTime;
        const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 major triad
        
        frequencies.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            
            // Soft crystalline attack and decay
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8 + index * 0.1);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now);
            osc.stop(now + 1.2);
        });
    }

    playShahadaChime() {
        if (this.muted) return;
        this.init();

        const now = this.ctx.currentTime;
        // Ascending pentatonic scale for a triumphant feel
        const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // C5, D5, E5, G5, A5, C6
        
        notes.forEach((freq, index) => {
            const timeOffset = index * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + timeOffset);
            
            gain.gain.setValueAtTime(0, now + timeOffset);
            gain.gain.linearRampToValueAtTime(0.2, now + timeOffset + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 1.0);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + timeOffset);
            osc.stop(now + timeOffset + 1.2);
        });
    }
}

// Global Application State
const state = {
    totalCount: 0, // 0 to 99, then 100 on Shahada
    phase: 1,      // 1: Subhan Allah, 2: Alhamdulillah, 3: Allahu Akbar
    subCount: 0,   // 0 to 33 in each phase
    sound: new SoundEngine(),
    stats: {
        streak: 0,
        todaySets: 0,
        totalTasbeeh: 0,
        lastDate: ""
    }
};

// Dhikr Metadata
const DHIKR_PHASES = {
    1: {
        arabic: "سُبْحَانَ اللهِ",
        english: "GLORY BE TO ALLAH",
        max: 33
    },
    2: {
        arabic: "الحَمْدُ للهِ",
        english: "PRAISE BE TO ALLAH",
        max: 33
    },
    3: {
        arabic: "اللهُ أَكْبَرُ",
        english: "ALLAH IS THE GREATEST",
        max: 33
    }
};

// SVG Configuration
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 120; // ~753.98

// DOM Elements
const appContainer = document.getElementById('appContainer');
const soundToggle = document.getElementById('soundToggle');
const themeToggle = document.getElementById('themeToggle');
const resetBtn = document.getElementById('resetBtn');
const counterBtn = document.getElementById('counterBtn');
const counterNum = document.getElementById('counterNum');
const dhikrArabic = document.getElementById('dhikrArabic');
const dhikrTrans = document.getElementById('dhikrTrans');
const dhikrCounterSub = document.getElementById('dhikrCounterSub');
const progressCircle = document.getElementById('progressCircle');
const rippleContainer = document.getElementById('rippleContainer');
const shahadaBanner = document.getElementById('shahadaBanner');
const shahadaPanel = document.getElementById('shahadaPanel');
const finishShahadaBtn = document.getElementById('finishShahadaBtn');

// Statistics DOM Elements
const statStreak = document.getElementById('statStreak');
const statTodaySets = document.getElementById('statTodaySets');
const statTotalTasbeeh = document.getElementById('statTotalTasbeeh');

// Phase Badges
const phase1Badge = document.getElementById('phase1');
const phase2Badge = document.getElementById('phase2');
const phase3Badge = document.getElementById('phase3');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    // Set initial stroke-dasharray
    progressCircle.style.strokeDasharray = CIRCLE_CIRCUMFERENCE;
    progressCircle.style.strokeDashoffset = CIRCLE_CIRCUMFERENCE;
    
    // Load Stats and Sound settings
    loadStats();
    applyTheme();
    updateSoundButtonUI();
    updateUI();

    // Event Listeners for Buttons
    counterBtn.addEventListener('click', handleIncrement);
    counterBtn.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            handleIncrement();
        }
    });

    soundToggle.addEventListener('click', () => {
        const isMuted = state.sound.toggleMute();
        updateSoundButtonUI();
        triggerVibration(10);
    });

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('seb7a_theme', newTheme);
        
        // Update theme toggle icon
        const icon = themeToggle.querySelector('i');
        if (newTheme === 'light') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
        triggerVibration(15);
    });

    resetBtn.addEventListener('click', () => {
        if (confirm('هل تريد تصفير السبحة وإعادة البدء؟')) {
            resetCounter();
        }
    });

    finishShahadaBtn.addEventListener('click', completeShahada);

    // Keyboard Keypad listeners
    window.addEventListener('keydown', handleKeyboardInput);
});

// Sound Button UI Helper
function updateSoundButtonUI() {
    const icon = soundToggle.querySelector('i');
    if (state.sound.muted) {
        icon.className = 'fa-solid fa-volume-xmark';
        soundToggle.classList.add('muted');
    } else {
        icon.className = 'fa-solid fa-volume-high';
        soundToggle.classList.remove('muted');
    }
}

// Theme Config Helper
function applyTheme() {
    const savedTheme = localStorage.getItem('seb7a_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const icon = themeToggle.querySelector('i');
    if (savedTheme === 'light') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

// Haptic feedback helper
function triggerVibration(duration) {
    if ('vibrate' in navigator) {
        navigator.vibrate(duration);
    }
}

// Create ripple effect inside the central button
function createRipple(event) {
    const rect = counterBtn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    
    // Calculate ripple center
    let x, y;
    if (event && event.clientX && event.clientY) {
        x = event.clientX - rect.left;
        y = event.clientY - rect.top;
    } else {
        // Fallback for keyboard events
        x = rect.width / 2;
        y = rect.height / 2;
    }
    
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    
    rippleContainer.appendChild(ripple);
    
    // Remove ripple after animation finishes
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Increment Action Handler
function handleIncrement(e) {
    // If Shahada panel is active, do not count standard clicks
    if (!shahadaPanel.classList.contains('hidden')) {
        return;
    }
    
    // If we already reached 99, standard click triggers Shahada panel entry
    if (state.totalCount >= 99) {
        openShahadaPanel();
        return;
    }

    // Trigger sound and vibration
    state.sound.playClick();
    triggerVibration(15);
    createRipple(e);

    // Update Counts
    state.totalCount++;
    state.subCount++;
    state.stats.totalTasbeeh++;
    
    // Arabic text micro-pulse animation
    dhikrArabic.classList.remove('pulse-text');
    void dhikrArabic.offsetWidth; // Trigger reflow
    dhikrArabic.classList.add('pulse-text');

    // Handle Phase Transitions
    const currentPhaseLimit = DHIKR_PHASES[state.phase].max;
    if (state.subCount >= currentPhaseLimit) {
        if (state.phase < 3) {
            // Move to next phase (Subhan Allah -> Alhamdulillah -> Allahu Akbar)
            setTimeout(() => {
                state.phase++;
                state.subCount = 0;
                state.sound.playPhaseChime();
                triggerVibration([50, 30, 50]); // Pattern vibe
                updateUI();
            }, 100);
        } else {
            // Reached 99 (33 * 3)
            state.sound.playPhaseChime();
            triggerVibration([60, 40, 60]);
        }
    }

    updateUI();
    saveStatsToStorage();
}

// Keyboard Input Routing
function handleKeyboardInput(e) {
    // Ignore functional system keys
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    
    // If user presses Escape, close Shahada if visible
    if (e.key === 'Escape') {
        if (!shahadaPanel.classList.contains('hidden')) {
            closeShahadaPanel();
        }
        return;
    }

    // Reset shortcut
    if (e.key.toLowerCase() === 'r') {
        resetCounter();
        return;
    }

    // Enter Key routes to Shahada triggers
    if (e.key === 'Enter') {
        e.preventDefault();
        if (!shahadaPanel.classList.contains('hidden')) {
            // Confirm/finish Shahada
            completeShahada();
        } else if (state.totalCount >= 99) {
            // Open Shahada overlay
            openShahadaPanel();
        }
        return;
    }

    // Prevent default scroll behavior for Space and Arrow keys
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
    }

    // Any other key triggers counting (excluding tab, function keys, shift, capslock, etc.)
    const ignoredKeys = ['Tab', 'Shift', 'Control', 'Alt', 'CapsLock', 'NumLock', 'ScrollLock', 'Pause', 'Insert', 'Home', 'PageUp', 'PageDown', 'End', 'Delete'];
    if (ignoredKeys.includes(e.key) || e.key.startsWith('F')) {
        return;
    }

    // Trigger increment
    handleIncrement();
}

// Open Shahada Panel Overlay
function openShahadaPanel() {
    shahadaPanel.classList.remove('hidden');
    shahadaPanel.style.opacity = '1';
    finishShahadaBtn.focus();
    triggerVibration(30);
}

// Close Shahada Panel Overlay
function closeShahadaPanel() {
    shahadaPanel.classList.add('hidden');
}

// Complete the 100th Tasbeeh with Shahada
function completeShahada() {
    state.totalCount = 100;
    state.stats.totalTasbeeh++;
    
    // Play celebratory sound and vibration
    state.sound.playShahadaChime();
    triggerVibration([100, 50, 100, 50, 200]);

    // Save statistics & update streak
    updateStreakAndSets();
    saveStatsToStorage();
    
    // Close panel with a slight delay
    setTimeout(() => {
        closeShahadaPanel();
        alert('تقبل الله طاعتكم! تم إتمام ١٠٠ تسبيحة بنجاح.');
        resetCounter();
    }, 400);
}

// Reset functions
function resetCounter() {
    state.totalCount = 0;
    state.phase = 1;
    state.subCount = 0;
    updateUI();
    triggerVibration(40);
}

// Update DOM elements based on state
function updateUI() {
    // Update central big number
    counterNum.textContent = state.totalCount;

    // Adjust font size dynamically if text is very long
    if (state.totalCount >= 100) {
        counterNum.style.fontSize = '3.8rem';
    } else {
        counterNum.style.fontSize = '4.8rem';
    }

    // Update dhikr text displays
    const currentDhikr = DHIKR_PHASES[state.phase];
    dhikrArabic.textContent = currentDhikr.arabic;
    dhikrTrans.textContent = currentDhikr.english;
    dhikrCounterSub.textContent = `${currentDhikr.max}/${state.subCount}`;

    // Update Phase indicators
    updatePhaseBadges();

    // Circular ring progress update (tracks 0 to 99 overall counts)
    const progressPercent = Math.min(state.totalCount / 99, 1.0);
    const dashOffset = CIRCLE_CIRCUMFERENCE - (progressPercent * CIRCLE_CIRCUMFERENCE);
    progressCircle.style.strokeDashoffset = dashOffset;

    // Show/Hide Shahada banner
    if (state.totalCount >= 99 && state.totalCount < 100) {
        shahadaBanner.classList.remove('hidden');
    } else {
        shahadaBanner.classList.add('hidden');
    }

    // Refresh Dashboard Display
    statStreak.textContent = state.stats.streak;
    statTodaySets.textContent = state.stats.todaySets;
    statTotalTasbeeh.textContent = state.stats.totalTasbeeh;
}

// Update phase visual indicators
function updatePhaseBadges() {
    [phase1Badge, phase2Badge, phase3Badge].forEach((badge, index) => {
        const bPhase = index + 1;
        badge.className = 'phase-badge';
        
        if (state.phase === bPhase) {
            badge.classList.add('active');
        } else if (state.phase > bPhase) {
            badge.classList.add('completed');
        }
    });
}

// Database / Statistics Helper functions
function loadStats() {
    const savedStats = localStorage.getItem('seb7a_stats');
    const todayStr = getTodayDateString();

    if (savedStats) {
        try {
            state.stats = JSON.parse(savedStats);
            
            // Check streak liveness
            checkStreakLiveness(todayStr);
        } catch (e) {
            console.error('Error loading stats from local storage', e);
        }
    } else {
        // Initialize values
        state.stats = {
            streak: 0,
            todaySets: 0,
            totalTasbeeh: 0,
            lastDate: todayStr
        };
    }
}

function saveStatsToStorage() {
    localStorage.setItem('seb7a_stats', JSON.stringify(state.stats));
}

// Helper to get formatted local YYYY-MM-DD
function getTodayDateString() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Check streak continuity
function checkStreakLiveness(todayStr) {
    if (!state.stats.lastDate) {
        state.stats.streak = 0;
        return;
    }

    const last = new Date(state.stats.lastDate);
    const today = new Date(todayStr);
    
    // Difference in days
    const diffTime = Math.abs(today - last);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
        // Broke streak
        state.stats.streak = 0;
    }
    
    // Reset daily count if date changed
    if (state.stats.lastDate !== todayStr) {
        state.stats.todaySets = 0;
    }
}

// Update streak & set count upon completing 100 counts
function updateStreakAndSets() {
    const todayStr = getTodayDateString();
    
    // Handle daily set counter
    if (state.stats.lastDate === todayStr) {
        state.stats.todaySets++;
    } else {
        // First set of a new day
        state.stats.todaySets = 1;
        
        // Handle streak logic
        const yesterdayStr = getYesterdayDateString();
        if (state.stats.lastDate === yesterdayStr) {
            state.stats.streak++;
        } else {
            state.stats.streak = 1; // Reset to 1 since they started today
        }
    }
    
    state.stats.lastDate = todayStr;
}

// Helper for yesterday's date
function getYesterdayDateString() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
