const lyrics = [
    { text: "Bawa hati hati", delay: 2.1, speed: 2.0 },
    { text: "Jaga sampai mati", delay: 4.2, speed: 2.4 },
    { text: "Kalau aku", delay: 6.7, speed: 1.4 },
    { text: "Satu di hatimu", delay: 8.2, speed: 2.3 },
    { text: "Jangan lagi lagi", delay: 10.6, speed: 2.0 },
    { text: "Kamu cari cari", delay: 12.7, speed: 1.9 },
    { text: "Cu-cu-cukup aku saja", delay: 14.7, speed: 2.8 },
    { text: "Ngga engga engga dulu", delay: 17.6, speed: 2.4 },
    { text: "Kalo bukan kamu", delay: 20.1, speed: 1.6 },
    { text: "Sebab kamu bintang", delay: 21.8, speed: 2.5 },
    { text: "Bawa cinta datang", delay: 24.4, speed: 1.6 },
    { text: "Ngga engga engga dulu", delay: 26.1, speed: 2.1 },
    { text: "Pokoknya harus kamu", delay: 28.3, speed: 1.9 },
    { text: "Satu yang ku mau", delay: 30.3, speed: 2.4 },
    { text: "Cuma harus kamu", delay: 32.8, speed: 3.2 }
];

const totalDuration = 36;
let isPlaying = false;
let updateInterval;
let lastActiveLyric = -1;

const container = document.getElementById('lyricsContainer');
const playBtn = document.getElementById('playBtn');
const resetBtn = document.getElementById('resetBtn');
const progressBar = document.getElementById('progressBar');
const audioPlayer = document.getElementById('audioPlayer');
const timeDisplay = document.getElementById('timeDisplay');

// Generate lyric elements
lyrics.forEach((lyric, index) => {
    const div = document.createElement('div');
    div.className = 'lyric-line';
    div.textContent = lyric.text;
    div.dataset.text = lyric.text;
    div.dataset.index = index;
    
    // Tambah hover background element
    const hoverBg = document.createElement('span');
    hoverBg.className = 'hover-bg';
    div.appendChild(hoverBg);
    
    container.appendChild(div);
});

const lyricElements = document.querySelectorAll('.lyric-line');

// Format time helper
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Update time display
function updateTimeDisplay() {
    const current = audioPlayer.currentTime || 0;
    const duration = audioPlayer.duration || totalDuration;
    timeDisplay.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
}

// Update lyrics based on audio time
function updateLyrics() {
    const currentTime = audioPlayer.currentTime;
    const duration = audioPlayer.duration || totalDuration;
    const progress = (currentTime / duration) * 100;
    progressBar.style.width = Math.min(progress, 100) + '%';
    
    updateTimeDisplay();

    // Find active lyric
    let activeLyricIndex = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
        if (currentTime >= lyrics[i].delay) {
            activeLyricIndex = i;
            break;
        }
    }

    // Update active states
    lyricElements.forEach((el, index) => {
        if (index === activeLyricIndex) {
            if (!el.classList.contains('active')) {
                el.classList.add('active');
                
                // Auto scroll hanya jika lirik baru
                if (lastActiveLyric !== activeLyricIndex) {
                    lastActiveLyric = activeLyricIndex;
                    
                    const elementTop = el.offsetTop;
                    const elementHeight = el.offsetHeight;
                    const windowHeight = window.innerHeight;
                    const scrollPosition = elementTop - (windowHeight / 2) + (elementHeight / 2);
                    
                    window.scrollTo({
                        top: scrollPosition,
                        behavior: 'smooth'
                    });
                }
            }
        } else if (index < activeLyricIndex) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });
}

// Play/Pause functionality
function playAnimation() {
    isPlaying = true;
    playBtn.textContent = '⏸ Pause';
    playBtn.classList.add('playing');
    
    audioPlayer.play();
    updateInterval = setInterval(updateLyrics, 50);
}

function pauseAnimation() {
    isPlaying = false;
    playBtn.textContent = '▶ Play';
    playBtn.classList.remove('playing');
    
    audioPlayer.pause();
    
    if (updateInterval) {
        clearInterval(updateInterval);
    }
}

function resetAnimation() {
    pauseAnimation();
    
    audioPlayer.currentTime = 0;
    lyricElements.forEach(el => el.classList.remove('active'));
    progressBar.style.width = '0%';
    lastActiveLyric = -1;
    updateTimeDisplay();
    
    // Scroll ke atas
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Audio player events
audioPlayer.addEventListener('ended', () => {
    pauseAnimation();
    progressBar.style.width = '100%';
});

audioPlayer.addEventListener('timeupdate', updateTimeDisplay);

audioPlayer.addEventListener('loadedmetadata', () => {
    updateTimeDisplay();
});

// Button events
playBtn.addEventListener('click', () => {
    if (isPlaying) {
        pauseAnimation();
    } else {
        playAnimation();
    }
});

resetBtn.addEventListener('click', resetAnimation);

// Apply speed to pseudo-element
const style = document.createElement('style');
document.head.appendChild(style);

lyrics.forEach((lyric, index) => {
    style.sheet.insertRule(`
        .lyric-line[data-index="${index}"].active::before {
            transition-duration: ${lyric.speed}s;
        }
    `, 0);
});