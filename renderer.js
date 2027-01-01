const serverUrlInput = document.getElementById('serverUrl');
const reconnectBtn = document.getElementById('reconnectBtn');
const usernameInput = document.getElementById('usernameInput');
const statusSelect = document.getElementById('statusSelect');
const activityInput = document.getElementById('activityInput');
const toggleCreateRoomBtn = document.getElementById('toggleCreateRoomBtn');
const createRoomForm = document.getElementById('createRoomForm');
const newRoomInput = document.getElementById('newRoomInput');
const roomListEl = document.getElementById('roomList');
const voiceConnBar = document.getElementById('voiceConnBar');
const connRoomName = document.getElementById('connRoomName');
const connPing = document.getElementById('connPing');
const connTimer = document.getElementById('connTimer');
const leaveBtn = document.getElementById('leaveBtn');
const screenShareBtn = document.getElementById('screenShareBtn');
const cameraBtn = document.getElementById('cameraBtn');
const statusText = document.getElementById('statusText');
const statusDot = document.querySelector('#connectionStatus .dot');
const currentRoomLabel = document.getElementById('currentRoomLabel');
const participantCount = document.getElementById('participantCount');
const pttPill = document.getElementById('pttPill');
const pttKeyBadge = document.getElementById('pttKeyBadge');
const videoStage = document.getElementById('videoStage');
const voiceGrid = document.getElementById('voiceGrid');
const emptyState = document.getElementById('emptyState');
const muteBtn = document.getElementById('muteBtn');
const deafenBtn = document.getElementById('deafenBtn');
const meName = document.getElementById('meName');
const meAvatar = document.getElementById('meAvatar');
const meAvatarWrap = document.getElementById('meAvatarWrap');
const meStatusDot = document.getElementById('meStatusDot');
const meLevelFill = document.getElementById('meLevelFill');
const meSub = document.getElementById('meSub');
const chatMessages = document.getElementById('chatMessages');
const typingIndicator = document.getElementById('typingIndicator');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const attachImgBtn = document.getElementById('attachImgBtn');
const imageFileInput = document.getElementById('imageFileInput');
const emojiBtn = document.getElementById('emojiBtn');
const emojiPicker = document.getElementById('emojiPicker');
const chatResizer = document.getElementById('chatResizer');
const chatPanel = document.getElementById('chatPanel');

// Topbar & Modals
const inviteBtn = document.getElementById('inviteBtn');
const usersModalBtn = document.getElementById('usersModalBtn');
const requestsBadge = document.getElementById('requestsBadge');
const audioSettingsBtn = document.getElementById('audioSettingsBtn');
const openAudioTestTopBtn = document.getElementById('openAudioTestTopBtn');
const audioModal = document.getElementById('audioModal');
const usersModal = document.getElementById('usersModal');
const toastContainer = document.getElementById('toastContainer');

// Audio & PTT Controls
const micSelect = document.getElementById('micSelect');
const speakerSelect = document.getElementById('speakerSelect');
const micTestBar = document.getElementById('micTestBar');
const micTestPercent = document.getElementById('micTestPercent');
const toggleMicTestBtn = document.getElementById('toggleMicTestBtn');
const speakerTestBtn = document.getElementById('speakerTestBtn');
const pttConfigRow = document.getElementById('pttConfigRow');
const recordPttKeyBtn = document.getElementById('recordPttKeyBtn');
const sfxToggle = document.getElementById('sfxToggle');

// Users Search & Requests Controls
const userSearchInput = document.getElementById('userSearchInput');
const userSearchBtn = document.getElementById('userSearchBtn');
const searchResultsList = document.getElementById('searchResultsList');
const incomingRequestsList = document.getElementById('incomingRequestsList');
const friendsList = document.getElementById('friendsList');
const sidebarFriendsList = document.getElementById('sidebarFriendsList');
const sidebarFriendsCount = document.getElementById('sidebarFriendsCount');
const sidebarAddFriendBtn = document.getElementById('sidebarAddFriendBtn');

// Auth Controls
const authOverlay = document.getElementById('authOverlay');
const authTabLogin = document.getElementById('authTabLogin');
const authTabRegister = document.getElementById('authTabRegister');
const authForm = document.getElementById('authForm');
const authServerUrl = document.getElementById('authServerUrl');
const authUsername = document.getElementById('authUsername');
const authPassword = document.getElementById('authPassword');
const authError = document.getElementById('authError');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const logoutBtn = document.getElementById('logoutBtn');

let authMode = 'login'; // 'login' | 'register'
let authToken = localStorage.getItem('sv_auth_token') || '';
const defaultOrigin =
  window.location.origin && window.location.origin.startsWith('http')
    ? window.location.origin
    : 'http://localhost:3000';
const savedServer = localStorage.getItem('sv_server_url');
const initialServer = savedServer && window.location.hostname === 'localhost' ? savedServer : defaultOrigin;
serverUrlInput.value = initialServer;
authServerUrl.value = initialServer;

// --- PWA Service Worker & One-Click Install / Download ---
const installAppBtn = document.getElementById('installAppBtn');
const authInstallBtn = document.getElementById('authInstallBtn');
let deferredInstallPrompt = null;

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

async function handleInstallOrDownload() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (outcome === 'accepted') {
      showToast('SquadVoice cihazına kuruldu! 🎉');
      return;
    }
  }

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  if (isIOS) {
    alert(
      'iPhone Kurulumu (2 Adım):\n\n' +
      '1. Safari alt çubuğundaki Paylaş (⬆️) simgesine dokun.\n' +
      '2. Aşağı kaydırıp "Ana Ekrana Ekle" (Add to Home Screen) seçeneğine dokun.\n\n' +
      'Artık SquadVoice telefonunda uygulama olarak görünecek!'
    );
    return;
  }
  if (isAndroid) {
    alert(
      'Android Kurulumu (2 Adım):\n\n' +
      '1. Chrome sağ üstteki üç nokta (⋮) menüsüne dokun.\n' +
      '2. "Uygulamayı yükle" veya "Ana ekrana ekle" seçeneğine dokun.\n\n' +
      'Artık SquadVoice telefonunda uygulama ikonuyla açılacak!'
    );
    return;
  }

  // Desktop fallback: download pre-configured 1-click desktop launcher
  const base = (serverUrlInput.value.trim() || window.location.origin).replace(/\/$/, '');
  window.location.href = `${base}/api/download-app`;
  showToast('SquadVoice.cmd indirildi — çift tıklayarak açabilirsin!');
}

if (installAppBtn) installAppBtn.addEventListener('click', handleInstallOrDownload);
if (authInstallBtn) authInstallBtn.addEventListener('click', handleInstallOrDownload);

// State
let socket = null;
let localStream = null;
let screenStream = null;
let cameraStream = null;
let selectedMicId = '';
let selectedSpeakerId = '';
let isMuted = false;
let isDeafened = false;
let currentRoom = null;
let availableRooms = [];
let joinedAt = null;
let timerInterval = null;
let pingInterval = null;

// Preferences (persisted)
let inputMode = localStorage.getItem('sv_input_mode') || 'vad'; // 'vad' | 'ptt'
let pttKey = localStorage.getItem('sv_ptt_key') || 'KeyV';
let pttKeyLabel = localStorage.getItem('sv_ptt_key_label') || 'V';
let pttPressed = false;
let recordingPttKey = false;
let sfxEnabled = localStorage.getItem('sv_sfx') !== 'false';

// Load saved profile
if (localStorage.getItem('sv_username')) usernameInput.value = localStorage.getItem('sv_username');
if (localStorage.getItem('sv_status')) statusSelect.value = localStorage.getItem('sv_status');
if (localStorage.getItem('sv_activity')) activityInput.value = localStorage.getItem('sv_activity');
sfxToggle.checked = sfxEnabled;

// Mic Test loopback state
let micTestActive = false;
let micTestStream = null;
let micTestAudio = null;
let micTestAnalyser = null;

// Requests, Friends, Typing
const incomingRequests = []; // includes both persistent friend requests + live room invites
let persistedFriends = []; // [{ username, online, socketId, status, activity, roomId }]
const typingUsers = new Map(); // id -> username

// peers: Map<socketId, { pc, username, status, activity, muted, deafened, sharingScreen, cameraOn, audioEl, volume, videoStream }>
const peers = new Map();
let audioCtx = null;
const analysers = new Map();

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.relay.metered.ca:80' },
    {
      urls: 'turn:global.relay.metered.ca:80',
      username: 'e8dd65b92f6dde431f6a6f59',
      credential: 'p9b2y9V0e8G6R4mN'
    },
    {
      urls: 'turn:global.relay.metered.ca:443?transport=tcp',
      username: 'e8dd65b92f6dde431f6a6f59',
      credential: 'p9b2y9V0e8G6R4mN'
    }
  ],
  iceCandidatePoolSize: 4
};

// Hidden container for DOM-attached remote <audio> elements (required for iOS/Android autoplay)
let remoteAudioContainer = document.getElementById('remoteAudioContainer');
if (!remoteAudioContainer) {
  remoteAudioContainer = document.createElement('div');
  remoteAudioContainer.id = 'remoteAudioContainer';
  remoteAudioContainer.style.display = 'none';
  document.body.appendChild(remoteAudioContainer);
}

function unlockAllRemoteAudio() {
  for (const peer of peers.values()) {
    if (peer.audioEl && peer.audioEl.paused) {
      peer.audioEl.play().catch(() => {});
    }
  }
}

// --- Web Audio Discord-like SFX ---
function getAudioContext() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playSfx(type) {
  if (!sfxEnabled) return;
  try {
    const ctx = getAudioContext();
    const presets = {
      join: [440, 587.33],
      leave: [440, 329.63],
      mute: [300],
      unmute: [520],
      message: [660, 880],
      chime: [523.25, 659.25, 783.99]
    };
    const notes = presets[type] || [520];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  } catch {
    // Ignore audio error
  }
}

// --- Toast ---
function showToast(message, actions = []) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  const text = document.createElement('div');
  text.textContent = message;
  toast.appendChild(text);

  if (actions.length) {
    const row = document.createElement('div');
    row.className = 'list-row-actions';
    for (const act of actions) {
      const btn = document.createElement('button');
      btn.className = `btn-xs ${act.cls || 'accent'}`;
      btn.textContent = act.label;
      btn.addEventListener('click', () => {
        act.onClick();
        toast.remove();
      });
      row.appendChild(btn);
    }
    toast.appendChild(row);
  }

  toastContainer.appendChild(toast);
  setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, actions.length ? 12000 : 3500);
}

function setStatus(online, text) {
  statusDot.className = `dot ${online ? 'online' : 'offline'}`;
  statusText.textContent = text;
}

function isMicEffectivelyMuted() {
  if (isMuted) return true;
  if (inputMode === 'ptt' && !pttPressed) return true;
  return false;
}

function applyMicTrackState() {
  if (!localStream) return;
  const enabled = !isMicEffectivelyMuted();
  localStream.getAudioTracks().forEach((t) => {
    t.enabled = enabled;
  });
}

function updateMeUI() {
  const name = usernameInput.value.trim() || 'Oyuncu';
  const status = statusSelect.value || 'online';
  const activity = activityInput.value.trim();

  meName.textContent = name;
  meAvatar.textContent = name.charAt(0).toUpperCase();
  meStatusDot.className = `presence-dot ${status}`;

  if (isDeafened) meSub.textContent = 'Sağırlaştırıldı';
  else if (isMuted) meSub.textContent = 'Mikrofon kapalı';
  else if (activity) meSub.textContent = `🎮 ${activity}`;
  else meSub.textContent = currentRoom ? `#${currentRoom}` : 'Hazır';

  pttPill.classList.toggle('hidden', inputMode !== 'ptt');
  pttKeyBadge.textContent = pttKeyLabel;
  pttPill.classList.toggle('ptt-active', inputMode === 'ptt' && pttPressed);
}

function syncInputModeUI() {
  document.querySelectorAll('input[name="inputMode"]').forEach((r) => {
    r.checked = r.value === inputMode;
  });
  pttConfigRow.classList.toggle('hidden', inputMode !== 'ptt');
  recordPttKeyBtn.textContent = `Tuş: ${pttKeyLabel} (Değiştir)`;
  applyMicTrackState();
  updateMeUI();
}

// --- Discord-style Sidebar Room Tree ---
function renderRoomList() {
  roomListEl.innerHTML = '';
  for (const room of availableRooms) {
    const group = document.createElement('div');
    group.className = 'room-group';

    const item = document.createElement('div');
    item.className = `room-item ${currentRoom === room.id ? 'active' : ''}`;

    const left = document.createElement('div');
    left.className = 'room-item-left';
    left.innerHTML = `<span>🔊</span><span class="room-item-name"></span>`;
    left.querySelector('.room-item-name').textContent = room.id;

    const badge = document.createElement('span');
    badge.className = 'room-count-badge';
    badge.textContent = `${room.count}`;

    item.appendChild(left);
    item.appendChild(badge);
    item.addEventListener('click', () => {
      if (currentRoom !== room.id) joinRoom(room.id);
    });
    group.appendChild(item);

    // Show members inside each voice room directly under the channel!
    if (room.users && room.users.length > 0) {
      const sub = document.createElement('div');
      sub.className = 'room-members-sublist';
      for (const u of room.users) {
        const mRow = document.createElement('div');
        mRow.className = 'room-member-row';

        const mLeft = document.createElement('div');
        mLeft.className = 'room-member-left';
        const av = document.createElement('span');
        av.className = 'mini-avatar';
        av.textContent = (u.username || 'O').charAt(0).toUpperCase();
        const nm = document.createElement('span');
        nm.textContent = u.username;
        mLeft.appendChild(av);
        mLeft.appendChild(nm);

        const icons = document.createElement('span');
        const list = [];
        if (u.sharingScreen) list.push('🖥️');
        if (u.cameraOn) list.push('📹');
        if (u.muted) list.push('🔇');
        if (u.deafened) list.push('🔕');
        icons.textContent = list.join(' ');

        mRow.appendChild(mLeft);
        mRow.appendChild(icons);
        sub.appendChild(mRow);
      }
      group.appendChild(sub);
    }

    roomListEl.appendChild(group);
  }
}

// --- Video Stage (Screen Share & Camera) ---
function renderVideoStage() {
  videoStage.innerHTML = '';
  const tiles = [];

  if (screenStream) {
    tiles.push({ label: `${usernameInput.value.trim() || 'Sen'} — Ekran Paylaşımı`, stream: screenStream, muted: true });
  }
  if (cameraStream) {
    tiles.push({ label: `${usernameInput.value.trim() || 'Sen'} — Kamera`, stream: cameraStream, muted: true });
  }

  for (const [, peer] of peers.entries()) {
    if (peer.videoStream && peer.videoStream.getVideoTracks().some((t) => t.readyState === 'live')) {
      tiles.push({ label: `${peer.username} — Yayın`, stream: peer.videoStream, muted: true });
    }
  }

  if (!tiles.length) {
    videoStage.classList.add('hidden');
    return;
  }

  videoStage.classList.remove('hidden');
  for (const t of tiles) {
    const tile = document.createElement('div');
    tile.className = 'video-tile';

    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.muted = t.muted;
    video.srcObject = t.stream;

    const overlay = document.createElement('div');
    overlay.className = 'video-tile-overlay';

    const lbl = document.createElement('span');
    lbl.className = 'video-label';
    lbl.textContent = t.label;

    const fsBtn = document.createElement('button');
    fsBtn.className = 'video-fs-btn';
    fsBtn.textContent = '⛶ Tam Ekran';
    fsBtn.addEventListener('click', () => {
      if (video.requestFullscreen) video.requestFullscreen();
    });

    overlay.appendChild(lbl);
    overlay.appendChild(fsBtn);
    tile.appendChild(video);
    tile.appendChild(overlay);
    videoStage.appendChild(tile);
  }
}

function renderParticipants() {
  Array.from(voiceGrid.querySelectorAll('.user-card')).forEach((el) => el.remove());

  if (!currentRoom) {
    emptyState.classList.remove('hidden');
    participantCount.textContent = '0 kişi';
    return;
  }

  emptyState.classList.add('hidden');
  const total = 1 + peers.size;
  participantCount.textContent = `${total} kişi`;

  const myName = usernameInput.value.trim() || 'Oyuncu';
  voiceGrid.appendChild(
    createUserCard('local', `${myName} (Sen)`, {
      muted: isMuted,
      deafened: isDeafened,
      sharingScreen: Boolean(screenStream),
      cameraOn: Boolean(cameraStream),
      activity: activityInput.value.trim(),
      showVolume: false
    })
  );

  for (const [id, peer] of peers.entries()) {
    voiceGrid.appendChild(
      createUserCard(id, peer.username, {
        muted: peer.muted,
        deafened: peer.deafened,
        sharingScreen: peer.sharingScreen,
        cameraOn: peer.cameraOn,
        activity: peer.activity,
        connState: peer.connState,
        showVolume: true,
        volume: peer.volume
      })
    );
  }
}

function createUserCard(id, name, opts) {
  const card = document.createElement('div');
  card.className = 'user-card';
  card.dataset.userId = id;

  const avatarWrap = document.createElement('div');
  avatarWrap.className = 'avatar-ring-wrap large';
  avatarWrap.style.setProperty('--voice-level', '0');

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = name.charAt(0).toUpperCase();

  const levelBar = document.createElement('div');
  levelBar.className = 'voice-level-bar';
  const levelFill = document.createElement('span');
  levelBar.appendChild(levelFill);

  avatarWrap.appendChild(avatar);
  avatarWrap.appendChild(levelBar);

  const nameEl = document.createElement('div');
  nameEl.className = 'user-name';
  nameEl.textContent = name;

  const actEl = document.createElement('div');
  actEl.className = 'user-activity';
  actEl.textContent = opts.activity ? `🎮 ${opts.activity}` : '';

  const badges = document.createElement('div');
  badges.className = 'user-badges';
  const badgeList = [];
  if (opts.connState && opts.connState !== 'connected') {
    badgeList.push(opts.connState === 'failed' ? '⚠️ Bağlantı hatası' : '⏳ Bağlanıyor...');
  }
  if (opts.sharingScreen) badgeList.push('🖥️ Ekran');
  if (opts.cameraOn) badgeList.push('📹 Kamera');
  if (opts.muted) badgeList.push('🔇');
  if (opts.deafened) badgeList.push('🔕');
  badges.textContent = badgeList.join(' • ');

  card.appendChild(avatarWrap);
  card.appendChild(nameEl);
  card.appendChild(actEl);
  card.appendChild(badges);

  if (opts.showVolume) {
    const volBox = document.createElement('div');
    volBox.className = 'volume-control-box';

    const labelRow = document.createElement('div');
    labelRow.className = 'volume-label-row';
    const volText = document.createElement('span');
    volText.textContent = 'Ses Seviyesi';
    const volPct = document.createElement('span');
    volPct.textContent = `${Math.round((opts.volume ?? 1) * 100)}%`;
    labelRow.appendChild(volText);
    labelRow.appendChild(volPct);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.step = '0.02';
    slider.value = String(opts.volume ?? 1);
    slider.className = 'volume-slider';
    slider.addEventListener('input', () => {
      const val = parseFloat(slider.value);
      volPct.textContent = `${Math.round(val * 100)}%`;
      const peer = peers.get(id);
      if (peer) {
        peer.volume = val;
        if (peer.audioEl) {
          peer.audioEl.volume = isDeafened ? 0 : peer.volume;
        }
      }
    });

    volBox.appendChild(labelRow);
    volBox.appendChild(slider);
    card.appendChild(volBox);
  }

  return card;
}

function setupSpeakingDetector(id, stream) {
  try {
    const ctx = getAudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analysers.set(id, analyser);
  } catch {
    // Ignore
  }
}

function measureLevel(analyser) {
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  let sum = 0;
  for (let i = 0; i < data.length; i++) sum += data[i];
  const avg = sum / data.length;
  return Math.min(1, Math.max(0, (avg - 4) / 70));
}

function pollSpeaking() {
  let localLevel = 0;

  for (const [id, analyser] of analysers.entries()) {
    let level = measureLevel(analyser);
    if (id === 'local' && isMicEffectivelyMuted()) level = 0;
    if (id === 'local') localLevel = level;

    const card = voiceGrid.querySelector(`.user-card[data-user-id="${id}"]`);
    if (card) {
      card.classList.toggle('speaking', level > 0.14);
      const wrap = card.querySelector('.avatar-ring-wrap');
      if (wrap) {
        wrap.style.setProperty('--voice-level', level.toFixed(2));
        const fill = wrap.querySelector('.voice-level-bar span');
        if (fill) fill.style.width = `${Math.round(level * 100)}%`;
      }
    }
  }

  if (micTestActive && micTestAnalyser) {
    const testLvl = measureLevel(micTestAnalyser);
    const pct = Math.round(testLvl * 100);
    micTestBar.style.width = `${pct}%`;
    micTestPercent.textContent = `${pct}%`;
    if (testLvl > localLevel) localLevel = testLvl;
  }

  meAvatarWrap.style.setProperty('--voice-level', localLevel.toFixed(2));
  meLevelFill.style.width = `${Math.round(localLevel * 100)}%`;

  requestAnimationFrame(pollSpeaking);
}
requestAnimationFrame(pollSpeaking);

function cleanupPeers() {
  for (const peer of peers.values()) {
    peer.pc.close();
    if (peer.audioEl) {
      peer.audioEl.srcObject = null;
      peer.audioEl.remove();
    }
  }
  peers.clear();
  for (const key of Array.from(analysers.keys())) {
    if (key !== 'local') analysers.delete(key);
  }
  renderVideoStage();
}

async function applySinkId(audioEl) {
  if (selectedSpeakerId && typeof audioEl.setSinkId === 'function') {
    try {
      await audioEl.setSinkId(selectedSpeakerId);
    } catch {
      // Ignore
    }
  }
}

async function renegotiateWithPeer(targetId, peer) {
  try {
    const offer = await peer.pc.createOffer();
    await peer.pc.setLocalDescription(offer);
    socket.emit('offer', { to: targetId, offer });
  } catch {
    // Ignore transient renegotiation errors
  }
}

async function createPeerConnection(targetId, userInfo, isInitiator) {
  const pc = new RTCPeerConnection(ICE_SERVERS);

  if (localStream) {
    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
  }
  if (screenStream) {
    screenStream.getTracks().forEach((track) => pc.addTrack(track, screenStream));
  }
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => pc.addTrack(track, cameraStream));
  }

  pc.onicecandidate = (event) => {
    if (event.candidate && socket) {
      socket.emit('ice-candidate', { to: targetId, candidate: event.candidate });
    }
  };

  pc.ontrack = async (event) => {
    const peer = peers.get(targetId);
    if (!peer) return;
    const remoteStream = (event.streams && event.streams[0]) || new MediaStream([event.track]);

    if (event.track.kind === 'video') {
      peer.videoStream = remoteStream;
      event.track.onended = () => {
        peer.videoStream = null;
        renderVideoStage();
      };
      renderVideoStage();
      return;
    }

    if (event.track.kind === 'audio') {
      if (!peer.audioEl) {
        const audio = document.createElement('audio');
        audio.autoplay = true;
        audio.playsInline = true;
        audio.setAttribute('playsinline', '');
        remoteAudioContainer.appendChild(audio);
        peer.audioEl = audio;
      }
      peer.audioEl.srcObject = remoteStream;
      peer.audioEl.volume = isDeafened ? 0 : peer.volume;
      await applySinkId(peer.audioEl);
      peer.audioEl.play().catch(() => {
        showToast('Tarayıcı sesi engelledi — açmak için dokun:', [
          { label: '🔊 Sesi Aç', cls: 'accept', onClick: unlockAllRemoteAudio }
        ]);
      });
      setupSpeakingDetector(targetId, remoteStream);
    }
  };

  pc.oniceconnectionstatechange = () => {
    const peer = peers.get(targetId);
    if (!peer) return;
    const st = pc.iceConnectionState;
    if (st === 'connected' || st === 'completed') peer.connState = 'connected';
    else if (st === 'failed' || st === 'disconnected') peer.connState = 'failed';
    else peer.connState = 'connecting';
    renderParticipants();
  };

  peers.set(targetId, {
    pc,
    username: userInfo.username || 'Oyuncu',
    status: userInfo.status || 'online',
    activity: userInfo.activity || '',
    muted: Boolean(userInfo.muted),
    deafened: Boolean(userInfo.deafened),
    sharingScreen: Boolean(userInfo.sharingScreen),
    cameraOn: Boolean(userInfo.cameraOn),
    connState: 'connecting',
    pendingCandidates: [],
    audioEl: null,
    videoStream: null,
    volume: 1
  });

  if (isInitiator) {
    await renegotiateWithPeer(targetId, peers.get(targetId));
  }

  renderParticipants();
  return pc;
}

// --- Screen Share & Camera ---
async function toggleScreenShare() {
  if (!currentRoom) return;

  if (screenStream) {
    const tracks = screenStream.getTracks();
    tracks.forEach((t) => {
      t.stop();
      for (const [id, peer] of peers.entries()) {
        const sender = peer.pc.getSenders().find((s) => s.track === t);
        if (sender) peer.pc.removeTrack(sender);
        renegotiateWithPeer(id, peer);
      }
    });
    screenStream = null;
    screenShareBtn.classList.remove('active-on');
    screenShareBtn.textContent = '🖥️ Ekran Paylaş';
    emitVoiceState();
    renderVideoStage();
    renderParticipants();
    return;
  }

  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30 },
      audio: true
    });
    const videoTrack = screenStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.onended = () => {
        if (screenStream) toggleScreenShare();
      };
    }

    for (const [id, peer] of peers.entries()) {
      screenStream.getTracks().forEach((t) => peer.pc.addTrack(t, screenStream));
      await renegotiateWithPeer(id, peer);
    }

    screenShareBtn.classList.add('active-on');
    screenShareBtn.textContent = '⏹️ Paylaşımı Durdur';
    emitVoiceState();
    renderVideoStage();
    renderParticipants();
  } catch (err) {
    if (err.name !== 'NotAllowedError') {
      showToast('Ekran paylaşımı başlatılamadı: ' + err.message);
    }
  }
}

async function toggleCamera() {
  if (!currentRoom) return;

  if (cameraStream) {
    const tracks = cameraStream.getTracks();
    tracks.forEach((t) => {
      t.stop();
      for (const [id, peer] of peers.entries()) {
        const sender = peer.pc.getSenders().find((s) => s.track === t);
        if (sender) peer.pc.removeTrack(sender);
        renegotiateWithPeer(id, peer);
      }
    });
    cameraStream = null;
    cameraBtn.classList.remove('active-on');
    cameraBtn.textContent = '📹 Kamera';
    emitVoiceState();
    renderVideoStage();
    renderParticipants();
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    for (const [id, peer] of peers.entries()) {
      cameraStream.getTracks().forEach((t) => peer.pc.addTrack(t, cameraStream));
      await renegotiateWithPeer(id, peer);
    }
    cameraBtn.classList.add('active-on');
    cameraBtn.textContent = '⏹️ Kamera Kapat';
    emitVoiceState();
    renderVideoStage();
    renderParticipants();
  } catch (err) {
    showToast('Kamera açılamadı: ' + err.message);
  }
}

function emitVoiceState() {
  if (socket && currentRoom) {
    socket.emit('voice-state', {
      muted: isMuted,
      deafened: isDeafened,
      sharingScreen: Boolean(screenStream),
      cameraOn: Boolean(cameraStream)
    });
  }
}

// --- Rich Chat ---
function formatTime(ts) {
  const d = new Date(ts || Date.now());
  return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function appendChatMessage({ username, text, imageData, timestamp }) {
  const div = document.createElement('div');
  div.className = 'chat-msg';

  const header = document.createElement('div');
  header.className = 'chat-msg-header';
  const strong = document.createElement('strong');
  strong.textContent = username;
  const time = document.createElement('span');
  time.className = 'chat-time';
  time.textContent = formatTime(timestamp);
  header.appendChild(strong);
  header.appendChild(time);
  div.appendChild(header);

  if (text) {
    const p = document.createElement('div');
    p.textContent = text;
    div.appendChild(p);
  }

  if (imageData) {
    const img = document.createElement('img');
    img.className = 'chat-img';
    img.src = imageData;
    img.alt = 'Paylaşılan görsel';
    img.addEventListener('click', () => window.open(imageData, '_blank'));
    div.appendChild(img);
  }

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderTypingIndicator() {
  const names = Array.from(typingUsers.values());
  if (!names.length) {
    typingIndicator.textContent = '';
  } else if (names.length === 1) {
    typingIndicator.textContent = `${names[0]} yazıyor...`;
  } else {
    typingIndicator.textContent = `${names.join(', ')} yazıyor...`;
  }
}

// --- Audio Devices & Mic/Speaker Test ---
async function populateAudioDevices() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    micSelect.innerHTML = '';
    speakerSelect.innerHTML = '';

    devices.filter((d) => d.kind === 'audioinput').forEach((d, idx) => {
      const opt = document.createElement('option');
      opt.value = d.deviceId;
      opt.textContent = d.label || `Mikrofon ${idx + 1}`;
      if (d.deviceId === selectedMicId) opt.selected = true;
      micSelect.appendChild(opt);
    });

    devices.filter((d) => d.kind === 'audiooutput').forEach((d, idx) => {
      const opt = document.createElement('option');
      opt.value = d.deviceId;
      opt.textContent = d.label || `Hoparlör ${idx + 1}`;
      if (d.deviceId === selectedSpeakerId) opt.selected = true;
      speakerSelect.appendChild(opt);
    });
  } catch {
    // Ignore
  }
}

async function startMicTest() {
  try {
    micTestStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: selectedMicId ? { exact: selectedMicId } : undefined,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: true
      },
      video: false
    });
    const ctx = getAudioContext();
    const src = ctx.createMediaStreamSource(micTestStream);
    micTestAnalyser = ctx.createAnalyser();
    micTestAnalyser.fftSize = 256;
    src.connect(micTestAnalyser);

    micTestAudio = new Audio();
    micTestAudio.autoplay = true;
    micTestAudio.srcObject = micTestStream;
    await applySinkId(micTestAudio);

    micTestActive = true;
    toggleMicTestBtn.textContent = '⏹️ Mikrofon Testini Durdur';
    toggleMicTestBtn.classList.remove('btn-primary');
    toggleMicTestBtn.classList.add('btn-danger');
    await populateAudioDevices();
  } catch (err) {
    alert('Mikrofon testi başlatılamadı: ' + err.message);
  }
}

function stopMicTest() {
  micTestActive = false;
  if (micTestStream) {
    micTestStream.getTracks().forEach((t) => t.stop());
    micTestStream = null;
  }
  if (micTestAudio) {
    micTestAudio.srcObject = null;
    micTestAudio = null;
  }
  micTestAnalyser = null;
  micTestBar.style.width = '0%';
  micTestPercent.textContent = '0%';
  toggleMicTestBtn.textContent = '🎙️ Mikrofonu Test Et (Kendini Dinle)';
  toggleMicTestBtn.classList.add('btn-primary');
  toggleMicTestBtn.classList.remove('btn-danger');
}

// --- Users Search & Requests ---
function updateRequestsBadge() {
  if (incomingRequests.length > 0) {
    requestsBadge.textContent = String(incomingRequests.length);
    requestsBadge.classList.remove('hidden');
  } else {
    requestsBadge.classList.add('hidden');
  }
}

function renderIncomingRequests() {
  incomingRequestsList.innerHTML = '';
  if (!incomingRequests.length) {
    incomingRequestsList.innerHTML = '<div class="list-empty">Bekleyen istek yok.</div>';
    updateRequestsBadge();
    return;
  }

  for (const req of incomingRequests) {
    const row = document.createElement('div');
    row.className = 'list-row';
    const label = document.createElement('span');
    label.textContent =
      req.type === 'room-invite'
        ? `${req.fromUsername} seni #${req.roomId} odasına davet etti`
        : `${req.fromUsername} arkadaşlık isteği gönderdi`;

    const actions = document.createElement('div');
    actions.className = 'list-row-actions';

    const acceptBtn = document.createElement('button');
    acceptBtn.className = 'btn-xs accept';
    acceptBtn.textContent = 'Kabul Et';
    acceptBtn.addEventListener('click', () => handleRequestDecision(req, true));

    const rejectBtn = document.createElement('button');
    rejectBtn.className = 'btn-xs reject';
    rejectBtn.textContent = 'Reddet';
    rejectBtn.addEventListener('click', () => handleRequestDecision(req, false));

    actions.appendChild(acceptBtn);
    actions.appendChild(rejectBtn);
    row.appendChild(label);
    row.appendChild(actions);
    incomingRequestsList.appendChild(row);
  }
  updateRequestsBadge();
}

function getApiBase() {
  return (serverUrlInput.value.trim() || window.location.origin).replace(/\/$/, '');
}

async function fetchFriendsAndRequests() {
  if (!authToken) return;
  try {
    const res = await fetch(`${getApiBase()}/api/friends`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) return;
    const data = await res.json();
    persistedFriends = Array.isArray(data.friends) ? data.friends : [];

    // Keep live room invites in incomingRequests, replace persisted friend requests cleanly
    const liveRoomInvites = incomingRequests.filter((r) => r.type === 'room-invite');
    incomingRequests.length = 0;
    for (const r of data.incomingRequests || []) {
      incomingRequests.push(r);
    }
    for (const r of liveRoomInvites) {
      incomingRequests.push(r);
    }

    renderFriends();
    renderIncomingRequests();
  } catch {
    // Ignore transient fetch errors
  }
}

async function searchRegisteredUsers(query) {
  if (!authToken) return;
  try {
    const res = await fetch(`${getApiBase()}/api/users/search?q=${encodeURIComponent(query || '')}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) return;
    const data = await res.json();
    renderSearchResults(data.results || []);
  } catch {
    // Ignore
  }
}

async function sendPersistentFriendRequest(targetUsername) {
  if (!authToken) return;
  try {
    const res = await fetch(`${getApiBase()}/api/friends/request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ targetUsername })
    });
    const data = await res.json();
    showToast(res.ok ? data.message : (data.error || 'İstek gönderilemedi.'));
  } catch {
    showToast('İstek gönderilemedi.');
  }
}

async function removePersistentFriend(targetUsername) {
  if (!authToken) return;
  try {
    const res = await fetch(`${getApiBase()}/api/friends/${encodeURIComponent(targetUsername)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (res.ok) {
      showToast(`${targetUsername} arkadaş listenden çıkarıldı.`);
      fetchFriendsAndRequests();
    }
  } catch {
    // Ignore
  }
}

function renderFriends() {
  // Update sidebar friends count & always-visible list
  if (sidebarFriendsCount) sidebarFriendsCount.textContent = String(persistedFriends.length);
  if (sidebarFriendsList) {
    sidebarFriendsList.innerHTML = '';
    if (!persistedFriends.length) {
      sidebarFriendsList.innerHTML = '<div class="list-empty">Henüz arkadaş yok.</div>';
    } else {
      for (const f of persistedFriends) {
        const item = document.createElement('div');
        item.className = 'sidebar-friend-item';

        const left = document.createElement('div');
        left.className = 'sidebar-friend-left';

        const dot = document.createElement('span');
        dot.className = `friend-dot ${f.online ? (f.status || 'online') : 'offline'}`;

        const nameWrap = document.createElement('div');
        nameWrap.className = 'friend-name-wrap';

        const nm = document.createElement('span');
        nm.className = 'friend-name';
        nm.textContent = f.username;

        const sub = document.createElement('span');
        sub.className = 'friend-sub';
        if (f.roomId) sub.textContent = `🔊 #${f.roomId}`;
        else if (f.activity) sub.textContent = `🎮 ${f.activity}`;
        else sub.textContent = f.online ? 'Çevrimiçi' : 'Çevrimdışı';

        nameWrap.appendChild(nm);
        nameWrap.appendChild(sub);
        left.appendChild(dot);
        left.appendChild(nameWrap);

        const actions = document.createElement('div');
        actions.className = 'sidebar-friend-actions';

        if (f.roomId && f.roomId !== currentRoom) {
          const joinBtn = document.createElement('button');
          joinBtn.className = 'btn-xs accept';
          joinBtn.textContent = 'Katıl';
          joinBtn.title = `#${f.roomId} odasına katıl`;
          joinBtn.addEventListener('click', () => joinRoom(f.roomId));
          actions.appendChild(joinBtn);
        } else if (f.online && f.socketId && currentRoom && f.roomId !== currentRoom) {
          const invBtn = document.createElement('button');
          invBtn.className = 'btn-xs accent';
          invBtn.textContent = 'Davet';
          invBtn.title = `#${currentRoom} odasına davet et`;
          invBtn.addEventListener('click', () => {
            socket.emit('send-request', { to: f.socketId, type: 'room-invite', roomId: currentRoom });
          });
          actions.appendChild(invBtn);
        }

        item.appendChild(left);
        item.appendChild(actions);
        sidebarFriendsList.appendChild(item);
      }
    }
  }

  // Also update modal Friends list
  friendsList.innerHTML = '';
  if (!persistedFriends.length) {
    friendsList.innerHTML = '<div class="list-empty">Henüz ekli arkadaş yok.</div>';
    return;
  }
  for (const f of persistedFriends) {
    const row = document.createElement('div');
    row.className = 'list-row';

    const dot = !f.online ? '⚫' : f.status === 'dnd' ? '🔴' : f.status === 'idle' ? '🟡' : '🟢';
    const label = document.createElement('span');
    label.textContent = `${dot} ${f.username}${f.roomId ? ` (#${f.roomId})` : ''}`;

    const actions = document.createElement('div');
    actions.className = 'list-row-actions';

    if (f.online && f.socketId) {
      const btn = document.createElement('button');
      btn.className = 'btn-xs accent';
      btn.textContent = 'Odaya Davet Et';
      btn.addEventListener('click', () => {
        if (!currentRoom) {
          showToast('Önce bir sesli odaya katıl.');
          return;
        }
        socket.emit('send-request', { to: f.socketId, type: 'room-invite', roomId: currentRoom });
      });
      actions.appendChild(btn);
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-xs reject';
    delBtn.textContent = 'Çıkar';
    delBtn.addEventListener('click', () => removePersistentFriend(f.username));
    actions.appendChild(delBtn);

    row.appendChild(label);
    row.appendChild(actions);
    friendsList.appendChild(row);
  }
}

async function handleRequestDecision(req, accepted) {
  const idx = incomingRequests.findIndex((r) => r.requestId === req.requestId);
  if (idx !== -1) incomingRequests.splice(idx, 1);

  if (req.type === 'room-invite') {
    if (socket && req.fromId) {
      socket.emit('respond-request', {
        to: req.fromId,
        accepted,
        type: req.type,
        roomId: req.roomId
      });
    }
    if (accepted && req.roomId) {
      usersModal.classList.add('hidden');
      joinRoom(req.roomId);
    }
    renderIncomingRequests();
    return;
  }

  // Persistent friend request -> save in DB
  try {
    const res = await fetch(`${getApiBase()}/api/friends/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ requestId: req.requestId, accepted })
    });
    if (res.ok && accepted) {
      showToast(`${req.fromUsername} arkadaş listene kalıcı olarak eklendi!`);
    }
  } catch {
    // Ignore
  }
  await fetchFriendsAndRequests();
}

function renderSearchResults(results) {
  searchResultsList.innerHTML = '';
  if (!results.length) {
    searchResultsList.innerHTML = '<div class="list-empty">Eşleşen kullanıcı bulunamadı.</div>';
    return;
  }

  for (const user of results) {
    const row = document.createElement('div');
    row.className = 'list-row';

    const dot = !user.online ? '⚫' : user.status === 'dnd' ? '🔴' : user.status === 'idle' ? '🟡' : '🟢';
    const label = document.createElement('span');
    label.textContent = `${dot} ${user.username}${user.roomId ? ` (#${user.roomId})` : ''}`;

    const actions = document.createElement('div');
    actions.className = 'list-row-actions';

    if (user.isFriend) {
      const tag = document.createElement('span');
      tag.className = 'muted';
      tag.style.fontSize = '11px';
      tag.textContent = '✓ Arkadaşın';
      actions.appendChild(tag);
    } else {
      const friendBtn = document.createElement('button');
      friendBtn.className = 'btn-xs accent';
      friendBtn.textContent = 'Arkadaş Ekle';
      friendBtn.addEventListener('click', () => {
        sendPersistentFriendRequest(user.username);
      });
      actions.appendChild(friendBtn);
    }

    if (user.online && user.socketId) {
      const inviteRoomBtn = document.createElement('button');
      inviteRoomBtn.className = 'btn-xs accept';
      inviteRoomBtn.textContent = 'Odaya Davet';
      inviteRoomBtn.addEventListener('click', () => {
        if (!currentRoom) {
          showToast('Önce bir sesli odaya katıl.');
          return;
        }
        socket.emit('send-request', { to: user.socketId, type: 'room-invite', roomId: currentRoom });
      });
      actions.appendChild(inviteRoomBtn);
    }

    row.appendChild(label);
    row.appendChild(actions);
    searchResultsList.appendChild(row);
  }
}

// --- Connection Timer & Ping ---
function startVoiceStats() {
  joinedAt = Date.now();
  clearInterval(timerInterval);
  clearInterval(pingInterval);

  timerInterval = setInterval(() => {
    const secs = Math.floor((Date.now() - joinedAt) / 1000);
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    connTimer.textContent = `${m}:${s}`;
  }, 1000);

  const checkPing = () => {
    if (!socket || !socket.connected) return;
    socket.emit('ping-check', Date.now(), (sentAt) => {
      connPing.textContent = `${Math.max(1, Date.now() - sentAt)} ms`;
    });
  };
  checkPing();
  pingInterval = setInterval(checkPing, 3000);
}

function stopVoiceStats() {
  clearInterval(timerInterval);
  clearInterval(pingInterval);
  connTimer.textContent = '00:00';
  connPing.textContent = '-- ms';
}

// --- Socket & Voice Connection ---
function registerProfile() {
  if (!socket || !socket.connected) return;
  socket.emit('register-user', {
    username: usernameInput.value.trim() || 'Oyuncu',
    status: statusSelect.value || 'online',
    activity: activityInput.value.trim()
  });
}

function connectSocket() {
  if (socket) {
    leaveRoom();
    socket.disconnect();
    socket = null;
  }

  const serverUrl = serverUrlInput.value.trim() || 'http://localhost:3000';
  setStatus(false, 'Bağlanıyor...');
  socket = io(serverUrl);

  socket.on('connect', () => {
    setStatus(true, 'Sunucuya bağlı');
    registerProfile();

    const params = new URLSearchParams(window.location.search);
    const inviteRoom = params.get('room');
    if (inviteRoom && !currentRoom) {
      joinRoom(inviteRoom);
    }
  });

  socket.on('disconnect', () => {
    setStatus(false, 'Bağlantı kesildi');
  });

  socket.on('rooms-updated', (rooms) => {
    availableRooms = rooms;
    renderRoomList();
  });

  socket.on('room-created', ({ roomId }) => {
    joinRoom(roomId);
  });

  socket.on('search-results', ({ results }) => {
    renderSearchResults(results);
  });

  socket.on('request-feedback', ({ message }) => {
    showToast(message);
  });

  socket.on('incoming-request', (req) => {
    incomingRequests.push(req);
    renderIncomingRequests();
    playSfx('message');
    const msg =
      req.type === 'room-invite'
        ? `📩 ${req.fromUsername} seni #${req.roomId} odasına davet ediyor`
        : `👋 ${req.fromUsername} arkadaşlık isteği gönderdi`;
    showToast(msg, [
      { label: 'Kabul Et', cls: 'accept', onClick: () => handleRequestDecision(req, true) },
      { label: 'Reddet', cls: 'reject', onClick: () => handleRequestDecision(req, false) }
    ]);
  });

  socket.on('friends-updated', () => {
    fetchFriendsAndRequests();
  });

  socket.on('request-response', ({ fromUsername, accepted, type }) => {
    if (accepted && type === 'friend') {
      fetchFriendsAndRequests();
    }
    showToast(
      accepted
        ? `✅ ${fromUsername} isteğini kabul etti!`
        : `❌ ${fromUsername} isteğini reddetti.`
    );
  });

  socket.on('room-users', async ({ users }) => {
    for (const user of users) {
      await createPeerConnection(user.id, user, true);
    }
    renderParticipants();
  });

  socket.on('user-joined', async (user) => {
    playSfx('join');
    await createPeerConnection(user.id, user, false);
    renderParticipants();
  });

  socket.on('user-profile-updated', ({ id, username, status, activity }) => {
    const peer = peers.get(id);
    if (peer) {
      peer.username = username;
      peer.status = status;
      peer.activity = activity;
      renderParticipants();
    }
  });

  async function flushPendingCandidates(peer) {
    if (!peer || !peer.pendingCandidates || !peer.pendingCandidates.length) return;
    const list = peer.pendingCandidates.splice(0);
    for (const c of list) {
      try {
        await peer.pc.addIceCandidate(new RTCIceCandidate(c));
      } catch {
        // Ignore stale candidate
      }
    }
  }

  socket.on('offer', async ({ from, offer }) => {
    let peer = peers.get(from);
    if (!peer) {
      await createPeerConnection(from, { username: 'Oyuncu' }, false);
      peer = peers.get(from);
    }
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(offer));
      await flushPendingCandidates(peer);
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription(answer);
      socket.emit('answer', { to: from, answer });
    } catch {
      // Ignore signaling race
    }
  });

  socket.on('answer', async ({ from, answer }) => {
    const peer = peers.get(from);
    if (peer) {
      try {
        await peer.pc.setRemoteDescription(new RTCSessionDescription(answer));
        await flushPendingCandidates(peer);
      } catch {
        // Ignore signaling race
      }
    }
  });

  socket.on('ice-candidate', async ({ from, candidate }) => {
    const peer = peers.get(from);
    if (!peer || !candidate) return;
    if (!peer.pc.remoteDescription || !peer.pc.remoteDescription.type) {
      peer.pendingCandidates.push(candidate);
      return;
    }
    try {
      await peer.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch {
      // Ignore stale candidate
    }
  });

  socket.on('user-voice-state', ({ id, muted, deafened, sharingScreen, cameraOn }) => {
    const peer = peers.get(id);
    if (peer) {
      peer.muted = muted;
      peer.deafened = deafened;
      peer.sharingScreen = sharingScreen;
      peer.cameraOn = cameraOn;
      if (!sharingScreen && !cameraOn) {
        peer.videoStream = null;
        renderVideoStage();
      }
      renderParticipants();
    }
  });

  socket.on('user-left', ({ id }) => {
    const peer = peers.get(id);
    if (peer) {
      playSfx('leave');
      peer.pc.close();
      if (peer.audioEl) peer.audioEl.srcObject = null;
      peers.delete(id);
      analysers.delete(id);
      typingUsers.delete(id);
      renderTypingIndicator();
      renderVideoStage();
      renderParticipants();
    }
  });

  socket.on('user-typing', ({ id, username, isTyping }) => {
    if (isTyping) typingUsers.set(id, username);
    else typingUsers.delete(id);
    renderTypingIndicator();
  });

  socket.on('chat-message', (msg) => {
    if (msg.id !== socket.id) {
      playSfx('message');
      if (window.innerWidth <= 768 && document.body.getAttribute('data-mobile-tab') !== 'chat') {
        mobileUnreadCount += 1;
        updateMobileChatBadge();
      }
    }
    appendChatMessage(msg);
  });
}

async function joinRoom(roomId) {
  if (!socket || !socket.connected) {
    showToast('Önce sunucuya bağlanılmasını bekle.');
    return;
  }

  if (!localStream) {
    try {
      localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: selectedMicId ? { exact: selectedMicId } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });
      applyMicTrackState();
      setupSpeakingDetector('local', localStream);
      populateAudioDevices();
    } catch (err) {
      alert('Mikrofon erişimi alınamadı: ' + err.message);
      return;
    }
  }

  cleanupPeers();
  chatMessages.innerHTML = '';
  typingUsers.clear();
  renderTypingIndicator();

  const username = usernameInput.value.trim() || 'Oyuncu';
  currentRoom = roomId;
  currentRoomLabel.textContent = roomId;
  connRoomName.textContent = `#${roomId}`;
  voiceConnBar.classList.remove('hidden');
  chatInput.disabled = false;
  sendBtn.disabled = false;
  attachImgBtn.disabled = false;
  emojiBtn.disabled = false;

  socket.emit('join-room', {
    roomId,
    username,
    status: statusSelect.value || 'online',
    activity: activityInput.value.trim(),
    muted: isMuted,
    deafened: isDeafened
  });

  playSfx('join');
  startVoiceStats();
  updateMeUI();
  renderRoomList();
  renderParticipants();
  if (window.innerWidth <= 768) setMobileTab('voice');
}

function leaveRoom() {
  if (screenStream) toggleScreenShare();
  if (cameraStream) toggleCamera();

  if (socket && currentRoom) {
    socket.emit('leave-room');
    playSfx('leave');
  }
  if (localStream) {
    localStream.getTracks().forEach((t) => t.stop());
    localStream = null;
  }
  cleanupPeers();
  analysers.clear();
  typingUsers.clear();
  renderTypingIndicator();
  stopVoiceStats();

  currentRoom = null;
  currentRoomLabel.textContent = 'Oda seçilmedi';
  voiceConnBar.classList.add('hidden');
  chatInput.disabled = true;
  sendBtn.disabled = true;
  attachImgBtn.disabled = true;
  emojiBtn.disabled = true;
  emojiPicker.classList.add('hidden');
  updateMeUI();
  renderRoomList();
  renderParticipants();
}

function toggleMute() {
  isMuted = !isMuted;
  applyMicTrackState();
  muteBtn.classList.toggle('active-off', isMuted);
  playSfx(isMuted ? 'mute' : 'unmute');
  emitVoiceState();
  updateMeUI();
  renderParticipants();
}

function toggleDeafen() {
  isDeafened = !isDeafened;
  for (const peer of peers.values()) {
    if (peer.audioEl) {
      peer.audioEl.volume = isDeafened ? 0 : peer.volume;
    }
  }
  deafenBtn.classList.toggle('active-off', isDeafened);
  playSfx(isDeafened ? 'mute' : 'unmute');
  emitVoiceState();
  updateMeUI();
  renderParticipants();
}

// --- Event Listeners ---
toggleCreateRoomBtn.addEventListener('click', () => {
  createRoomForm.classList.toggle('hidden');
  if (!createRoomForm.classList.contains('hidden')) newRoomInput.focus();
});

createRoomForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const roomName = newRoomInput.value.trim();
  if (!roomName || !socket) return;
  socket.emit('create-room', { roomId: roomName });
  newRoomInput.value = '';
  createRoomForm.classList.add('hidden');
});

inviteBtn.addEventListener('click', async () => {
  const base = (serverUrlInput.value.trim() || window.location.origin).replace(/\/$/, '');
  const link = currentRoom ? `${base}/?room=${encodeURIComponent(currentRoom)}` : base;
  try {
    await navigator.clipboard.writeText(link);
    showToast(`Davet linki kopyalandı! (${link})`);
  } catch {
    prompt('Davet linkini kopyala:', link);
  }
});

function openAudioModal() {
  audioModal.classList.remove('hidden');
  populateAudioDevices();
  syncInputModeUI();
}

audioSettingsBtn.addEventListener('click', openAudioModal);
openAudioTestTopBtn.addEventListener('click', openAudioModal);

function openUsersModal() {
  usersModal.classList.remove('hidden');
  fetchFriendsAndRequests();
  searchRegisteredUsers(userSearchInput.value.trim());
}

usersModalBtn.addEventListener('click', openUsersModal);
if (sidebarAddFriendBtn) sidebarAddFriendBtn.addEventListener('click', openUsersModal);

document.querySelectorAll('.modal-close').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-close');
    document.getElementById(targetId).classList.add('hidden');
    if (targetId === 'audioModal' && micTestActive) stopMicTest();
    recordingPttKey = false;
  });
});

toggleMicTestBtn.addEventListener('click', () => {
  if (micTestActive) stopMicTest();
  else startMicTest();
});

speakerTestBtn.addEventListener('click', () => {
  playSfx('chime');
  showToast('Hoparlör test sesi çalındı 🔊');
});

document.querySelectorAll('input[name="inputMode"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    inputMode = radio.value;
    localStorage.setItem('sv_input_mode', inputMode);
    syncInputModeUI();
  });
});

recordPttKeyBtn.addEventListener('click', () => {
  recordingPttKey = true;
  recordPttKeyBtn.textContent = 'Bir tuşa bas...';
});

sfxToggle.addEventListener('change', () => {
  sfxEnabled = sfxToggle.checked;
  localStorage.setItem('sv_sfx', String(sfxEnabled));
});

micSelect.addEventListener('change', () => {
  selectedMicId = micSelect.value;
  if (micTestActive) {
    stopMicTest();
    startMicTest();
  }
});

speakerSelect.addEventListener('change', async () => {
  selectedSpeakerId = speakerSelect.value;
  for (const peer of peers.values()) {
    if (peer.audioEl) await applySinkId(peer.audioEl);
  }
  if (micTestAudio) await applySinkId(micTestAudio);
});

userSearchBtn.addEventListener('click', () => {
  searchRegisteredUsers(userSearchInput.value.trim());
});

userSearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    searchRegisteredUsers(userSearchInput.value.trim());
  }
});

reconnectBtn.addEventListener('click', connectSocket);
leaveBtn.addEventListener('click', leaveRoom);
screenShareBtn.addEventListener('click', toggleScreenShare);
cameraBtn.addEventListener('click', toggleCamera);
muteBtn.addEventListener('click', toggleMute);
deafenBtn.addEventListener('click', toggleDeafen);

// Emoji & Image Upload
emojiBtn.addEventListener('click', () => {
  emojiPicker.classList.toggle('hidden');
});

emojiPicker.querySelectorAll('button').forEach((btn) => {
  btn.addEventListener('click', () => {
    chatInput.value += btn.textContent;
    emojiPicker.classList.add('hidden');
    chatInput.focus();
  });
});

attachImgBtn.addEventListener('click', () => {
  imageFileInput.click();
});

imageFileInput.addEventListener('change', () => {
  const file = imageFileInput.files && imageFileInput.files[0];
  imageFileInput.value = '';
  if (!file || !socket || !currentRoom) return;
  if (file.size > 2 * 1024 * 1024) {
    showToast('Görsel en fazla 2 MB olabilir.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    socket.emit('chat-message', { text: chatInput.value.trim(), imageData: reader.result });
    chatInput.value = '';
  };
  reader.readAsDataURL(file);
});

// Typing indicator
let typingTimer = null;
chatInput.addEventListener('input', () => {
  if (!socket || !currentRoom) return;
  socket.emit('typing', { isTyping: true });
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    if (socket && currentRoom) socket.emit('typing', { isTyping: false });
  }, 1500);
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text || !socket || !currentRoom) return;
  socket.emit('chat-message', { text });
  socket.emit('typing', { isTyping: false });
  chatInput.value = '';
});

// Profile persistence & sync
let profileTimer = null;
function scheduleProfileSync() {
  localStorage.setItem('sv_username', usernameInput.value.trim() || 'Oyuncu');
  localStorage.setItem('sv_status', statusSelect.value);
  localStorage.setItem('sv_activity', activityInput.value.trim());
  updateMeUI();
  renderParticipants();
  clearTimeout(profileTimer);
  profileTimer = setTimeout(registerProfile, 300);
}

usernameInput.addEventListener('input', scheduleProfileSync);
statusSelect.addEventListener('change', scheduleProfileSync);
activityInput.addEventListener('input', scheduleProfileSync);

// Global Keyboard Shortcuts & Push-to-Talk
window.addEventListener('keydown', (e) => {
  if (recordingPttKey) {
    e.preventDefault();
    pttKey = e.code;
    pttKeyLabel = e.key.length === 1 ? e.key.toUpperCase() : e.code.replace('Key', '');
    localStorage.setItem('sv_ptt_key', pttKey);
    localStorage.setItem('sv_ptt_key_label', pttKeyLabel);
    recordingPttKey = false;
    syncInputModeUI();
    return;
  }

  // Ctrl+M -> Mute, Ctrl+D -> Deafen
  if (e.ctrlKey && e.code === 'KeyM') {
    e.preventDefault();
    toggleMute();
    return;
  }
  if (e.ctrlKey && e.code === 'KeyD') {
    e.preventDefault();
    toggleDeafen();
    return;
  }

  // Push-to-Talk hold
  const tag = document.activeElement && document.activeElement.tagName;
  if (inputMode === 'ptt' && e.code === pttKey && tag !== 'INPUT' && tag !== 'TEXTAREA') {
    if (!pttPressed) {
      pttPressed = true;
      applyMicTrackState();
      updateMeUI();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (inputMode === 'ptt' && e.code === pttKey && pttPressed) {
    pttPressed = false;
    applyMicTrackState();
    updateMeUI();
  }
});

// --- Resizable Chat Panel ---
(function initChatResizer() {
  const savedHeight = parseInt(localStorage.getItem('squadvoice_chat_height'), 10);
  if (savedHeight && savedHeight >= 110) {
    chatPanel.style.height = `${savedHeight}px`;
  }

  let isDragging = false;
  let startY = 0;
  let startHeight = 0;

  function onStart(clientY) {
    isDragging = true;
    startY = clientY;
    startHeight = chatPanel.getBoundingClientRect().height;
    chatResizer.classList.add('dragging');
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
  }

  function onMove(clientY) {
    if (!isDragging) return;
    const mainEl = chatPanel.parentElement;
    const maxHeight = Math.max(180, mainEl.clientHeight - 150);
    const deltaY = startY - clientY;
    const nextHeight = Math.min(maxHeight, Math.max(110, startHeight + deltaY));
    chatPanel.style.height = `${Math.round(nextHeight)}px`;
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;
    chatResizer.classList.remove('dragging');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    const finalHeight = Math.round(chatPanel.getBoundingClientRect().height);
    localStorage.setItem('squadvoice_chat_height', String(finalHeight));
  }

  chatResizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    onStart(e.clientY);
  });
  window.addEventListener('mousemove', (e) => onMove(e.clientY));
  window.addEventListener('mouseup', onEnd);

  chatResizer.addEventListener('touchstart', (e) => {
    if (e.touches[0]) onStart(e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) onMove(e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', onEnd);
})();

syncInputModeUI();
updateMeUI();
renderParticipants();

// --- Persistent Auth Flow ---
function setAuthMode(mode) {
  authMode = mode;
  authTabLogin.classList.toggle('active', mode === 'login');
  authTabRegister.classList.toggle('active', mode === 'register');
  authSubmitBtn.textContent = mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol ve Giriş Yap';
  authError.classList.add('hidden');
}

function showAuthError(msg) {
  authError.textContent = msg;
  authError.classList.remove('hidden');
}

function onAuthenticated(username, token, serverBase) {
  authToken = token;
  localStorage.setItem('sv_auth_token', token);
  localStorage.setItem('sv_username', username);
  localStorage.setItem('sv_server_url', serverBase);

  serverUrlInput.value = serverBase;
  authServerUrl.value = serverBase;
  usernameInput.value = username;
  authPassword.value = '';
  authError.classList.add('hidden');
  authOverlay.classList.add('hidden');

  updateMeUI();
  connectSocket();
  fetchFriendsAndRequests();
}

async function restoreSession() {
  const base = (serverUrlInput.value.trim() || window.location.origin).replace(/\/$/, '');
  if (!authToken) {
    authOverlay.classList.remove('hidden');
    authUsername.focus();
    return;
  }

  try {
    const res = await fetch(`${base}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Oturum geçersiz');
    const data = await res.json();
    onAuthenticated(data.username, authToken, base);
  } catch {
    localStorage.removeItem('sv_auth_token');
    authToken = '';
    authOverlay.classList.remove('hidden');
    authUsername.focus();
  }
}

authTabLogin.addEventListener('click', () => setAuthMode('login'));
authTabRegister.addEventListener('click', () => setAuthMode('register'));

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const base = (authServerUrl.value.trim() || window.location.origin).replace(/\/$/, '');
  const username = authUsername.value.trim();
  const password = authPassword.value;
  authError.classList.add('hidden');

  const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
  try {
    const res = await fetch(`${base}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      showAuthError(data.error || 'İşlem başarısız.');
      return;
    }
    onAuthenticated(data.username, data.token, base);
    showToast(`Hoş geldin, ${data.username}!`);
  } catch {
    showAuthError('Sunucuya ulaşılamadı. Sunucu adresini kontrol et.');
  }
});

logoutBtn.addEventListener('click', async () => {
  const base = (serverUrlInput.value.trim() || window.location.origin).replace(/\/$/, '');
  if (authToken) {
    try {
      await fetch(`${base}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
    } catch {
      // Ignore network errors on logout
    }
  }
  localStorage.removeItem('sv_auth_token');
  authToken = '';
  leaveRoom();
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  setStatus(false, 'Çıkış yapıldı');
  setAuthMode('login');
  authOverlay.classList.remove('hidden');
  authUsername.focus();
});

restoreSession();

// --- Mobile Navigation Tabs ---
const mobileNavBtns = document.querySelectorAll('.mobile-nav-btn');
const mobileChatBadge = document.getElementById('mobileChatBadge');
let mobileUnreadCount = 0;

function updateMobileChatBadge() {
  if (!mobileChatBadge) return;
  if (mobileUnreadCount > 0) {
    mobileChatBadge.textContent = String(mobileUnreadCount);
    mobileChatBadge.classList.remove('hidden');
  } else {
    mobileChatBadge.classList.add('hidden');
  }
}

function setMobileTab(tab) {
  document.body.setAttribute('data-mobile-tab', tab);
  mobileNavBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-mobile-tab') === tab);
  });
  if (tab === 'chat') {
    mobileUnreadCount = 0;
    updateMobileChatBadge();
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

mobileNavBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    setMobileTab(btn.getAttribute('data-mobile-tab'));
  });
});

setMobileTab('rooms');
