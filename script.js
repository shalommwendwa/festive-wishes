// ==========================================
// 1. DOM ELEMENTS & STATE
// ==========================================
const body = document.body;
const snowContainer = document.getElementById('snow-container');
const musicToggleBtn = document.getElementById('music-toggle');

// Mode Switcher & Screens
const modeSwitcher = document.getElementById('mode-switcher');
const editTabBtn = document.getElementById('edit-tab-btn');
const livePreviewTabBtn = document.getElementById('live-preview-tab-btn');
const creatorScreen = document.getElementById('creator-screen');
const previewScreen = document.getElementById('preview-screen');
const sealedEnvelope = document.getElementById('sealed-envelope');
const openedCard = document.getElementById('opened-card');
const shareBox = document.getElementById('share-box');

// Form Inputs & Buttons
const cardForm = document.getElementById('card-form');
const relButtons = document.querySelectorAll('.rel-btn');
const recipientInput = document.getElementById('recipient');
const senderInput = document.getElementById('sender');
const messageInput = document.getElementById('message');
const inspireBtn = document.getElementById('inspire-btn');
const songSelect = document.getElementById('song-select');
const previewSongBtn = document.getElementById('preview-song-btn');
const photoInput = document.getElementById('photo');

// Preview & Actions Elements
const displayRecipientSealed = document.getElementById('display-recipient-sealed');
const displaySenderSealed = document.getElementById('display-sender-sealed');
const unwrapBtn = document.getElementById('unwrap-btn');
const displayRecipientOpen = document.getElementById('display-recipient-open');
const photoWrapper = document.getElementById('photo-wrapper');
const displayPhoto = document.getElementById('display-photo');
const displayMessage = document.getElementById('display-message');
const displaySenderOpen = document.getElementById('display-sender-open');
const celebrateBtn = document.getElementById('celebrate-btn');
const copyBtn = document.getElementById('copy-btn');
const whatsappBtn = document.getElementById('whatsapp-btn');
const resetBtn = document.getElementById('reset-btn');

let currentTheme = 'family';
let currentCardData = null;
let isSharedView = false; // true when the card was opened from a shared link

// ==========================================
// 2. SNOWFALL EFFECT
// ==========================================
function createSnowflakes() {
    const snowflakeCount = 35;
    const flakes = ['❄', '⁕', '⁕', '•'];

    for (let i = 0; i < snowflakeCount; i++) {
        const flake = document.createElement('span');
        flake.classList.add('snowflake');
        flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];

        flake.style.left = `${Math.random() * 100}vw`;
        flake.style.fontSize = `${Math.random() * 14 + 10}px`;
        flake.style.animationDuration = `${Math.random() * 6 + 5}s`;
        flake.style.animationDelay = `${Math.random() * 5}s`;
        flake.style.opacity = Math.random() * 0.7 + 0.3;

        snowContainer.appendChild(flake);
    }
}

// ==========================================
// 3. RELATIONSHIP THEMES & "INSPIRE ME" WISHES
// ==========================================
const wishTemplates = {
    family: [
        "May our home be filled with warmth, laughter, and endless love this Christmas. Wishing you a joyful and healthy New Year ahead!",
        "No matter how busy life gets, family is always my favorite gift. Merry Christmas and Happy New Year to the people who mean the most to me!",
        "Sending big holiday hugs and warmest wishes for a cozy Christmas and a New Year full of blessings and unforgettable family moments."
    ],
    couple: [
        "All I want for Christmas is right here with me. Thank you for making every day brighter - here's to another magical year together!",
        "Merry Christmas to my favorite person in the world. I can't wait to see all the adventures the New Year holds for us. I Love You!",
        "Under the mistletoe or anywhere we go, life is sweeter with you. Wishing you the happiest holidays and a wonderful New Year, my love."
    ],
    bestie: [
        "Merry Christmas to my partner-in-crime! Thanks for all the laughs, late-night talks, and memories this year. Let's make the New Year legendary!",
        "Friendship like ours is the best gift of the season. Wishing you festive cheer, zero stress, and an amazing New Year ahead!",
        "Cheers to eggnog, questionable holiday decisions, and another year of being best friends. Merry Christmas and Happy New Year!"
    ],
    colleague: [
        "Wishing you a relaxing holiday season and a well-deserved break! Thank you for making work a joy this year - here's to a successful New Year.",
        "Season's Greetings! May your holidays be merry and bright, and may the New Year bring you continued success and happiness.",
        "It has been a pleasure working alongside you this year. Wishing you and your loved ones a wonderful Christmas and a prosperous New Year!"
    ]
};

relButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        relButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentTheme = btn.dataset.theme;
        applyTheme(currentTheme);
    });
});

function applyTheme(theme) {
    body.className = `theme-${theme}`;
}

inspireBtn.addEventListener('click', () => {
    const options = wishTemplates[currentTheme] || wishTemplates.family;
    let randomWish = options[Math.floor(Math.random() * options.length)];

    if (messageInput.value === randomWish && options.length > 1) {
        randomWish = options[(options.indexOf(randomWish) + 1) % options.length];
    }
    messageInput.value = randomWish;
});

// ==========================================
// 4. WEB AUDIO HOLIDAY SYNTHESIZER (5 SONGS)
// ==========================================
let audioCtx = null;
let isPlaying = false;
let isPreviewing = false;
let melodyTimeout = null;
let activeSongKey = 'wish';

const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
};

const songs = {
    wish: [
        [N.C4, 0.35], [N.F4, 0.35], [N.F4, 0.18], [N.G4, 0.18], [N.F4, 0.18], [N.E4, 0.18],
        [N.D4, 0.35], [N.D4, 0.35], [N.D4, 0.35], [N.G4, 0.35], [N.G4, 0.18], [N.A4, 0.18],
        [N.G4, 0.18], [N.F4, 0.18], [N.E4, 0.35], [N.C4, 0.35], [N.C4, 0.35], [N.A4, 0.35],
        [N.A4, 0.18], [N.B4, 0.18], [N.A4, 0.18], [N.G4, 0.18], [N.F4, 0.35], [N.D4, 0.35],
        [N.C4, 0.18], [N.C4, 0.18], [N.D4, 0.35], [N.G4, 0.35], [N.E4, 0.35], [N.F4, 0.7]
    ],
    jingle: [
        [N.E4, 0.25], [N.E4, 0.25], [N.E4, 0.5],
        [N.E4, 0.25], [N.E4, 0.25], [N.E4, 0.5],
        [N.E4, 0.25], [N.G4, 0.25], [N.C4, 0.35], [N.D4, 0.15], [N.E4, 0.18],
        [N.F4, 0.25], [N.F4, 0.25], [N.F4, 0.35], [N.F4, 0.15],
        [N.F4, 0.25], [N.E4, 0.25], [N.E4, 0.25], [N.E4, 0.25],
        [N.E4, 0.25], [N.D4, 0.25], [N.D4, 0.25], [N.E4, 0.25], [N.D4, 0.5], [N.G4, 0.5]
    ],
    silent: [
        [N.G4, 0.5], [N.A4, 0.2], [N.G4, 0.35], [N.E4, 0.9],
        [N.G4, 0.5], [N.A4, 0.2], [N.G4, 0.35], [N.E4, 0.9],
        [N.D5, 0.7], [N.D5, 0.35], [N.B4, 0.9],
        [N.C5, 0.7], [N.C5, 0.35], [N.G4, 0.9]
    ],
    deck: [
        [N.G5, 0.35], [N.F5, 0.18], [N.E5, 0.25], [N.D5, 0.25],
        [N.C5, 0.25], [N.D5, 0.25], [N.E5, 0.25], [N.C5, 0.25],
        [N.D5, 0.15], [N.E5, 0.15], [N.F5, 0.15], [N.D5, 0.15], [N.E5, 0.35], [N.D5, 0.18],
        [N.C5, 0.25], [N.B4, 0.25], [N.C5, 0.65]
    ],
    auld: [
        [N.C4, 0.35], [N.F4, 0.5], [N.F4, 0.2], [N.F4, 0.35], [N.A4, 0.35],
        [N.G4, 0.5], [N.F4, 0.2], [N.G4, 0.35], [N.A4, 0.35],
        [N.F4, 0.5], [N.F4, 0.2], [N.A4, 0.35], [N.C5, 0.35],
        [N.D5, 0.9]
    ]
};

function playTone(freq, duration) {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function startMusic(songKey, previewOnly = false) {
    stopMusic();
    if (!songKey || songKey === 'none' || !songs[songKey]) return;

    activeSongKey = songKey;
    isPlaying = true;
    isPreviewing = previewOnly;
    updateMusicButtonUI();

    const notes = songs[songKey];
    let index = 0;

    function step() {
        if (!isPlaying) return;

        if (isPreviewing && index >= 12) {
            stopMusic();
            previewSongBtn.textContent = '▶ Preview';
            return;
        }

        const [freq, dur] = notes[index];
        playTone(freq, dur);

        index = (index + 1) % notes.length;
        melodyTimeout = setTimeout(step, dur * 1000 + 45);
    }

    step();
}

function stopMusic() {
    isPlaying = false;
    isPreviewing = false;
    clearTimeout(melodyTimeout);
    updateMusicButtonUI();
}

function updateMusicButtonUI() {
    musicToggleBtn.textContent = isPlaying ? '🔊 Music On' : '🔇 Music Off';
}

songSelect.addEventListener('change', () => {
    stopMusic();
    previewSongBtn.textContent = '▶ Preview';
    previewSongBtn.disabled = songSelect.value === 'none';
});

previewSongBtn.addEventListener('click', () => {
    if (isPreviewing) {
        stopMusic();
        previewSongBtn.textContent = '▶ Preview';
    } else {
        previewSongBtn.textContent = '⏹ Stop';
        startMusic(songSelect.value, true);
    }
});

musicToggleBtn.addEventListener('click', () => {
    if (isPlaying) {
        stopMusic();
    } else {
        startMusic(activeSongKey, false);
    }
});

// ==========================================
// 5. LIVE PREVIEW MODE SWITCHER
// ==========================================
function getDraftCardData() {
    return {
        theme: currentTheme,
        recipient: recipientInput.value.trim() || 'Friend',
        sender: senderInput.value.trim() || 'You',
        message: messageInput.value.trim() || 'Wishing you a joyful Merry Christmas and a wonderful New Year ahead!',
        song: songSelect.value,
        photo: photoInput.value.trim()
    };
}

editTabBtn.addEventListener('click', () => {
    stopMusic();
    previewSongBtn.textContent = '▶ Preview';
    editTabBtn.classList.add('active');
    livePreviewTabBtn.classList.remove('active');

    musicToggleBtn.classList.add('hidden');
    previewScreen.classList.add('hidden');
    creatorScreen.classList.remove('hidden');
});

livePreviewTabBtn.addEventListener('click', () => {
    stopMusic();
    previewSongBtn.textContent = '▶ Preview';

    livePreviewTabBtn.classList.add('active');
    editTabBtn.classList.remove('active');

    const draft = getDraftCardData();
    populateCardData(draft);

    creatorScreen.classList.add('hidden');
    previewScreen.classList.remove('hidden');
    sealedEnvelope.classList.add('hidden');
    openedCard.classList.remove('hidden');
    shareBox.classList.add('hidden');
});

// ==========================================
// 6. THEME CONFETTI & CARD INTERACTIONS
// ==========================================
const themeConfettiColors = {
    family: ['#10b981', '#fbbf24', '#ef4444', '#ffffff'],
    couple: ['#fb7185', '#f43f5e', '#fde047', '#ffffff'],
    bestie: ['#c084fc', '#e879f9', '#38bdf8', '#fde047'],
    colleague: ['#60a5fa', '#fbbf24', '#e2e8f0', '#34d399']
};

function fireConfetti() {
    if (typeof confetti !== 'function') return;

    const colors = themeConfettiColors[currentTheme] || themeConfettiColors.family;

    confetti({
        particleCount: 65,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.65 },
        colors
    });
    confetti({
        particleCount: 65,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.65 },
        colors
    });
}

function populateCardData(data) {
    currentCardData = data;
    currentTheme = data.theme || 'family';
    applyTheme(currentTheme);

    displayRecipientSealed.textContent = data.recipient;
    displaySenderSealed.textContent = data.sender;
    displayRecipientOpen.textContent = `Dear ${data.recipient},`;
    displayMessage.textContent = data.message;
    displaySenderOpen.textContent = data.sender;

    if (data.photo && data.photo.trim() !== '') {
        displayPhoto.onerror = () => photoWrapper.classList.add('hidden');
        displayPhoto.src = data.photo;
        photoWrapper.classList.remove('hidden');
    } else {
        photoWrapper.classList.add('hidden');
    }
}

function showEnvelopeScreen(sharedRecipient = false) {
    stopMusic();
    previewSongBtn.textContent = '▶ Preview';
    isSharedView = sharedRecipient;

    modeSwitcher.classList.add('hidden');
    creatorScreen.classList.add('hidden');
    previewScreen.classList.remove('hidden');
    sealedEnvelope.classList.remove('hidden');
    openedCard.classList.add('hidden');
    musicToggleBtn.classList.add('hidden');

    if (!sharedRecipient) {
        shareBox.classList.remove('hidden');
    } else {
        shareBox.classList.add('hidden');
    }
}

cardForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = {
        theme: currentTheme,
        recipient: recipientInput.value.trim(),
        sender: senderInput.value.trim(),
        message: messageInput.value.trim(),
        song: songSelect.value,
        photo: photoInput.value.trim()
    };

    populateCardData(data);
    updateShareableURL(data);
    showEnvelopeScreen(false);
});

unwrapBtn.addEventListener('click', () => {
    sealedEnvelope.classList.add('hidden');
    openedCard.classList.remove('hidden');

    // Only the sender should see the share panel
    if (isSharedView) {
        shareBox.classList.add('hidden');
    } else {
        shareBox.classList.remove('hidden');
    }

    fireConfetti();

    if (currentCardData && currentCardData.song && currentCardData.song !== 'none') {
        musicToggleBtn.classList.remove('hidden');
        startMusic(currentCardData.song, false);
    }
});

celebrateBtn.addEventListener('click', fireConfetti);

resetBtn.addEventListener('click', () => {
    stopMusic();
    isSharedView = false;
    musicToggleBtn.classList.add('hidden');
    previewScreen.classList.add('hidden');
    creatorScreen.classList.remove('hidden');

    modeSwitcher.classList.remove('hidden');
    editTabBtn.classList.add('active');
    livePreviewTabBtn.classList.remove('active');

    window.history.replaceState({}, document.title, window.location.pathname);
});

// ==========================================
// 7. COMPACT ENCODED SHARE LINKS
// ==========================================
function encodeCardPayload(data) {
    const json = JSON.stringify(data);
    return btoa(encodeURIComponent(json));
}

function decodeCardPayload(encoded) {
    try {
        const json = decodeURIComponent(atob(encoded));
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function updateShareableURL(data) {
    const encoded = encodeCardPayload(data);
    const newUrl = `${window.location.origin}${window.location.pathname}?c=${encodeURIComponent(encoded)}`;
    window.history.replaceState({}, document.title, newUrl);
    return newUrl;
}

copyBtn.addEventListener('click', async () => {
    const shareUrl = window.location.href;
    try {
        await navigator.clipboard.writeText(shareUrl);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✅ Link Copied!';
        setTimeout(() => (copyBtn.textContent = originalText), 2500);
    } catch {
        prompt('Copy your festive card link below:', shareUrl);
    }
});

whatsappBtn.addEventListener('click', () => {
    const shareUrl = window.location.href;
    const recipient = currentCardData ? currentCardData.recipient : 'friend';
    const text = `🎄 Hey ${recipient}! I made an interactive Christmas & New Year card for you. Tap here to unwrap it:\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

// ==========================================
// 8. INITIALIZATION
// ==========================================
function init() {
    createSnowflakes();

    const params = new URLSearchParams(window.location.search);
    if (params.has('c')) {
        const sharedData = decodeCardPayload(params.get('c'));
        if (sharedData && sharedData.recipient && sharedData.message) {
            populateCardData(sharedData);
            showEnvelopeScreen(true);
        }
    }
}

init();