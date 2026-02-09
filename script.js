// --- 1. DATA: THE ROUTINES ---
const routines = {
    standardAM: ["Wash face with water", "Moisturizer", "SPF 50"],
    standardPM: ["Facewash", "Serum", "Moisturizer"],
    // Srijana's Special Saturday
    saturdayPM: ["Facewash", "First Moisturizer", "Nivea Moisturizer", "Vaseline (Slugging)", "Lipbalm"]
};

// --- 2. AUDIO SYSTEM (No Files Needed!) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playCuteChime() {
    // A cute "Ding" sound
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, audioCtx.currentTime); // High pitch
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

function playVictoryMusic() {
    // A cute "Ta-da!" chord
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major Chord
    notes.forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        
        const startTime = audioCtx.currentTime + (index * 0.1);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.5);
    });
}

// --- 3. APP LOGIC ---
let currentDate = new Date();
let startData = localStorage.getItem('srijana_start');

// Initialize App
window.onload = function() {
    if (startData) {
        document.getElementById('setup-screen').classList.remove('active');
        document.getElementById('dashboard-screen').classList.add('active');
        updateStreak();
    } else {
        document.getElementById('setup-screen').classList.add('active');
    }
    renderCalendar();
};

function startJourney() {
    const input = document.getElementById('start-date-input').value;
    if (!input) return alert("Please pick a date! 📅");
    
    localStorage.setItem('srijana_start', input);
    location.reload(); // Refresh to load dashboard
}

function resetApp() {
    if(confirm("Reset the app?")) {
        localStorage.clear();
        location.reload();
    }
}

function updateStreak() {
    const start = new Date(localStorage.getItem('srijana_start'));
    const now = new Date();
    const diffTime = Math.abs(now - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    document.getElementById('streak-display').innerText = `Day ${diffDays} of your Glow Up ✨`;
}

// --- 4. CALENDAR LOGIC ---
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    
    document.getElementById('month-year-display').innerText = `${monthNames[month]} ${year}`;
    
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    // Empty cells
    for(let i=0; i<firstDay; i++) {
        grid.innerHTML += `<div class="day-cell empty"></div>`;
    }

    // Day cells
    for(let i=1; i<=daysInMonth; i++) {
        const cell = document.createElement('div');
        cell.className = 'day-cell';
        cell.innerText = i;

        if(i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cell.classList.add('today');
        }

        // Fix: Ensure the click function passes values correctly
        cell.onclick = function() { openRoutine(i, month, year); };
        grid.appendChild(cell);
    }
}

function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// --- 5. MODAL & ROUTINE LOGIC ---
function openRoutine(day, month, year) {
    const dateObj = new Date(year, month, day);
    const dayOfWeek = dateObj.getDay(); // 0=Sun, 6=Sat
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    document.getElementById('modal-date').innerText = `${dayNames[dayOfWeek]}, ${day}`;
    document.getElementById('routine-modal').style.display = 'flex';
    document.getElementById('tulip-reward').style.display = 'none'; // Hide previous rewards

    // Select Routine based on Srijana's Rules
    let amList = routines.standardAM;
    let pmList = (dayOfWeek === 6) ? routines.saturdayPM : routines.standardPM;

    renderList('am-list', amList);
    renderList('pm-list', pmList);
}

function renderList(containerId, items) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    
    items.forEach(text => {
        const div = document.createElement('div');
        div.className = 'task-item';
        div.innerHTML = `<div class="check-circle"></div><span>${text}</span>`;
        div.onclick = function() { toggleTask(this); };
        container.appendChild(div);
    });
}

function toggleTask(el) {
    el.classList.toggle('completed');
    
    if (el.classList.contains('completed')) {
        playCuteChime(); // Play the Ding!
        
        // Small confetti on click
        confetti({
            particleCount: 15,
            spread: 50,
            origin: { y: 0.7 },
            colors: ['#ffc2d1', '#fb6f92']
        });
    }
    
    checkCompletion();
}

function checkCompletion() {
    const allTasks = document.querySelectorAll('.task-item');
    const completedTasks = document.querySelectorAll('.task-item.completed');
    
    if (allTasks.length > 0 && allTasks.length === completedTasks.length) {
        // --- VICTORY SEQUENCE ---
        
        // 1. Play Music
        setTimeout(playVictoryMusic, 300);
        
        // 2. Show Tulip
        document.getElementById('tulip-reward').style.display = 'block';
        document.getElementById('tulip-reward').scrollIntoView({behavior: "smooth"});
        
        // 3. ROSE SHOWER (Red, Pink, Green)
        let end = Date.now() + 3000;
        let colors = ['#ff0000', '#ff69b4', '#4caf50']; // Red, Pink, Green

        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors,
                shapes: ['circle']
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors,
                shapes: ['circle']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
}

function closeModal() {
    document.getElementById('routine-modal').style.display = 'none';
}