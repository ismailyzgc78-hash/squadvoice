const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 4 * 1024 * 1024, // up to 4MB for chat image attachments
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Block direct HTTP access to auth data files
app.use((req, res, next) => {
  const lower = req.path.toLowerCase();
  if (
    lower.endsWith('users.json') ||
    lower.endsWith('sessions.json') ||
    lower.endsWith('friends.json') ||
    lower.endsWith('friend_requests.json')
  ) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
});

app.use(express.json());
app.use(express.static(__dirname));

// --- Persistent User Accounts, Sessions & Friends (PostgreSQL on Render, JSON fallback locally) ---
const USERS_FILE = path.join(__dirname, 'users.json');
const SESSIONS_FILE = path.join(__dirname, 'sessions.json');
const FRIENDS_FILE = path.join(__dirname, 'friends.json');
const FRIEND_REQS_FILE = path.join(__dirname, 'friend_requests.json');

let pool = null;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  const needsSsl =
    /\.render\.com/i.test(process.env.DATABASE_URL) ||
    /sslmode=require/i.test(process.env.DATABASE_URL);
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: needsSsl ? { rejectUnauthorized: false } : false
  });
}

async function initDatabase() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_key TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      salt TEXT NOT NULL,
      hash TEXT NOT NULL,
      created_at BIGINT NOT NULL
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      created_at BIGINT NOT NULL
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS friends (
      user_key TEXT NOT NULL,
      friend_key TEXT NOT NULL,
      friend_username TEXT NOT NULL,
      created_at BIGINT NOT NULL,
      PRIMARY KEY (user_key, friend_key)
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS friend_requests (
      id TEXT PRIMARY KEY,
      from_key TEXT NOT NULL,
      from_username TEXT NOT NULL,
      to_key TEXT NOT NULL,
      to_username TEXT NOT NULL,
      created_at BIGINT NOT NULL
    );
  `);
  console.log('PostgreSQL users, sessions & friends tablolari hazir.');
}

function loadJson(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    // fallback if corrupt
  }
  return fallback;
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Local JSON fallback stores
const usersDb = pool ? {} : loadJson(USERS_FILE, {});
const sessionsDb = pool ? {} : loadJson(SESSIONS_FILE, {});
const friendsDb = pool ? {} : loadJson(FRIENDS_FILE, {}); // { [userKey]: [{ friendKey, friendUsername }] }
const friendReqsDb = pool ? [] : loadJson(FRIEND_REQS_FILE, []); // [{ id, fromKey, fromUsername, toKey, toUsername }]

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password, salt, storedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

async function findUserByKey(key) {
  if (pool) {
    const res = await pool.query('SELECT username, salt, hash FROM users WHERE user_key = $1', [key]);
    return res.rows[0] || null;
  }
  return usersDb[key] || null;
}

async function saveUser(key, username, salt, hash) {
  const now = Date.now();
  if (pool) {
    await pool.query(
      'INSERT INTO users (user_key, username, salt, hash, created_at) VALUES ($1, $2, $3, $4, $5)',
      [key, username, salt, hash, now]
    );
    return;
  }
  usersDb[key] = { username, salt, hash, createdAt: now };
  saveJson(USERS_FILE, usersDb);
}

async function createSession(username) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  if (pool) {
    await pool.query(
      'INSERT INTO sessions (token, username, created_at) VALUES ($1, $2, $3)',
      [token, username, now]
    );
    return token;
  }
  sessionsDb[token] = { username, createdAt: now };
  saveJson(SESSIONS_FILE, sessionsDb);
  return token;
}

async function findSession(token) {
  if (!token) return null;
  if (pool) {
    const res = await pool.query('SELECT username FROM sessions WHERE token = $1', [token]);
    return res.rows[0] || null;
  }
  return sessionsDb[token] || null;
}

async function deleteSession(token) {
  if (!token) return;
  if (pool) {
    await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
    return;
  }
  if (sessionsDb[token]) {
    delete sessionsDb[token];
    saveJson(SESSIONS_FILE, sessionsDb);
  }
}

function getTokenFromReq(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
}

function normalizeUserKey(raw) {
  return String(raw || '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '');
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const rawUser = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (rawUser.length < 3 || rawUser.length > 24) {
      return res.status(400).json({ error: 'Kullanıcı adı 3 ile 24 karakter arasında olmalıdır.' });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: 'Şifre en az 4 karakter olmalıdır.' });
    }

    const key = normalizeUserKey(rawUser);
    const existing = await findUserByKey(key);
    if (existing) {
      return res.status(409).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    await saveUser(key, rawUser, salt, hash);

    const token = await createSession(rawUser);
    res.json({ token, username: rawUser });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Sunucu hatası oluştu.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const rawUser = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    const key = normalizeUserKey(rawUser);
    const user = await findUserByKey(key);

    if (!user || !verifyPassword(password, user.salt, user.hash)) {
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    const token = await createSession(user.username);
    res.json({ token, username: user.username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Sunucu hatası oluştu.' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const token = getTokenFromReq(req);
    const sess = await findSession(token);
    if (!sess) {
      return res.status(401).json({ error: 'Oturum geçersiz.' });
    }
    res.json({ username: sess.username });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ error: 'Sunucu hatası oluştu.' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    const token = getTokenFromReq(req);
    await deleteSession(token);
    res.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Sunucu hatası oluştu.' });
  }
});

// --- Persistent Friends & Friend Requests Helpers + REST API ---
async function requireAuth(req, res) {
  const token = getTokenFromReq(req);
  const sess = await findSession(token);
  if (!sess) {
    res.status(401).json({ error: 'Oturum geçersiz.' });
    return null;
  }
  return { username: sess.username, userKey: normalizeUserKey(sess.username) };
}

function getOnlineUserByKey(userKey) {
  for (const u of onlineUsers.values()) {
    if (normalizeUserKey(u.username) === userKey) return u;
  }
  return null;
}

async function listFriendsForUser(userKey) {
  let rows = [];
  if (pool) {
    const res = await pool.query(
      'SELECT friend_key, friend_username FROM friends WHERE user_key = $1 ORDER BY friend_username ASC',
      [userKey]
    );
    rows = res.rows.map((r) => ({ friendKey: r.friend_key, friendUsername: r.friend_username }));
  } else {
    rows = friendsDb[userKey] || [];
  }

  return rows.map((f) => {
    const live = getOnlineUserByKey(f.friendKey);
    return {
      username: f.friendUsername,
      online: Boolean(live),
      socketId: live ? live.id : null,
      status: live ? live.status : 'offline',
      activity: live ? live.activity : '',
      roomId: live ? live.roomId : null
    };
  });
}

async function listIncomingFriendRequests(userKey) {
  if (pool) {
    const res = await pool.query(
      'SELECT id, from_key, from_username, created_at FROM friend_requests WHERE to_key = $1 ORDER BY created_at DESC',
      [userKey]
    );
    return res.rows.map((r) => ({
      requestId: r.id,
      fromUsername: r.from_username,
      type: 'friend'
    }));
  }
  return friendReqsDb
    .filter((r) => r.toKey === userKey)
    .map((r) => ({ requestId: r.id, fromUsername: r.fromUsername, type: 'friend' }));
}

async function addBidirectionalFriend(keyA, nameA, keyB, nameB) {
  const now = Date.now();
  if (pool) {
    await pool.query(
      'INSERT INTO friends (user_key, friend_key, friend_username, created_at) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
      [keyA, keyB, nameB, now]
    );
    await pool.query(
      'INSERT INTO friends (user_key, friend_key, friend_username, created_at) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
      [keyB, keyA, nameA, now]
    );
    return;
  }
  friendsDb[keyA] = friendsDb[keyA] || [];
  if (!friendsDb[keyA].some((f) => f.friendKey === keyB)) {
    friendsDb[keyA].push({ friendKey: keyB, friendUsername: nameB });
  }
  friendsDb[keyB] = friendsDb[keyB] || [];
  if (!friendsDb[keyB].some((f) => f.friendKey === keyA)) {
    friendsDb[keyB].push({ friendKey: keyA, friendUsername: nameA });
  }
  saveJson(FRIENDS_FILE, friendsDb);
}

async function removeBidirectionalFriend(keyA, keyB) {
  if (pool) {
    await pool.query(
      'DELETE FROM friends WHERE (user_key = $1 AND friend_key = $2) OR (user_key = $2 AND friend_key = $1)',
      [keyA, keyB]
    );
    return;
  }
  if (friendsDb[keyA]) friendsDb[keyA] = friendsDb[keyA].filter((f) => f.friendKey !== keyB);
  if (friendsDb[keyB]) friendsDb[keyB] = friendsDb[keyB].filter((f) => f.friendKey !== keyA);
  saveJson(FRIENDS_FILE, friendsDb);
}

app.get('/api/friends', async (req, res) => {
  try {
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const friends = await listFriendsForUser(auth.userKey);
    const incomingRequests = await listIncomingFriendRequests(auth.userKey);
    res.json({ friends, incomingRequests });
  } catch (err) {
    console.error('Get friends error:', err);
    res.status(500).json({ error: 'Arkadaş listesi alınamadı.' });
  }
});

app.get('/api/users/search', async (req, res) => {
  try {
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const q = normalizeUserKey(req.query.q || '');
    let allUsers = [];
    if (pool) {
      const r = q
        ? await pool.query('SELECT user_key, username FROM users WHERE user_key LIKE $1 ORDER BY username ASC LIMIT 30', [`%${q}%`])
        : await pool.query('SELECT user_key, username FROM users ORDER BY username ASC LIMIT 30');
      allUsers = r.rows.map((x) => ({ userKey: x.user_key, username: x.username }));
    } else {
      allUsers = Object.entries(usersDb)
        .filter(([k]) => !q || k.includes(q))
        .map(([k, v]) => ({ userKey: k, username: v.username }))
        .slice(0, 30);
    }

    const myFriends = await listFriendsForUser(auth.userKey);
    const friendKeys = new Set(myFriends.map((f) => normalizeUserKey(f.username)));

    const results = allUsers
      .filter((u) => u.userKey !== auth.userKey)
      .map((u) => {
        const live = getOnlineUserByKey(u.userKey);
        return {
          username: u.username,
          online: Boolean(live),
          socketId: live ? live.id : null,
          status: live ? live.status : 'offline',
          roomId: live ? live.roomId : null,
          isFriend: friendKeys.has(u.userKey)
        };
      });

    res.json({ results });
  } catch (err) {
    console.error('Search users error:', err);
    res.status(500).json({ error: 'Arama yapılamadı.' });
  }
});

app.post('/api/friends/request', async (req, res) => {
  try {
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const targetKey = normalizeUserKey(req.body?.targetUsername || '');
    if (!targetKey || targetKey === auth.userKey) {
      return res.status(400).json({ error: 'Geçersiz kullanıcı adı.' });
    }
    const targetUser = await findUserByKey(targetKey);
    if (!targetUser) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
    }

    const myFriends = await listFriendsForUser(auth.userKey);
    if (myFriends.some((f) => normalizeUserKey(f.username) === targetKey)) {
      return res.status(409).json({ error: 'Zaten arkadaşsınız.' });
    }

    const reqId = crypto.randomBytes(12).toString('hex');
    const now = Date.now();
    if (pool) {
      const existing = await pool.query(
        'SELECT id FROM friend_requests WHERE from_key = $1 AND to_key = $2',
        [auth.userKey, targetKey]
      );
      if (existing.rows.length) {
        return res.status(409).json({ error: 'Zaten bekleyen bir isteğin var.' });
      }
      await pool.query(
        'INSERT INTO friend_requests (id, from_key, from_username, to_key, to_username, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
        [reqId, auth.userKey, auth.username, targetKey, targetUser.username, now]
      );
    } else {
      if (friendReqsDb.some((r) => r.fromKey === auth.userKey && r.toKey === targetKey)) {
        return res.status(409).json({ error: 'Zaten bekleyen bir isteğin var.' });
      }
      friendReqsDb.push({
        id: reqId,
        fromKey: auth.userKey,
        fromUsername: auth.username,
        toKey: targetKey,
        toUsername: targetUser.username,
        createdAt: now
      });
      saveJson(FRIEND_REQS_FILE, friendReqsDb);
    }

    // Notify target in real time if currently online
    const liveTarget = getOnlineUserByKey(targetKey);
    if (liveTarget) {
      io.to(liveTarget.id).emit('incoming-request', {
        requestId: reqId,
        fromUsername: auth.username,
        type: 'friend'
      });
    }

    res.json({ ok: true, message: `${targetUser.username} kullanıcısına arkadaşlık isteği gönderildi.` });
  } catch (err) {
    console.error('Friend request error:', err);
    res.status(500).json({ error: 'İstek gönderilemedi.' });
  }
});

app.post('/api/friends/respond', async (req, res) => {
  try {
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const requestId = String(req.body?.requestId || '');
    const accepted = Boolean(req.body?.accepted);

    let reqRow = null;
    if (pool) {
      const r = await pool.query('SELECT * FROM friend_requests WHERE id = $1 AND to_key = $2', [requestId, auth.userKey]);
      reqRow = r.rows[0]
        ? {
            id: r.rows[0].id,
            fromKey: r.rows[0].from_key,
            fromUsername: r.rows[0].from_username,
            toKey: r.rows[0].to_key,
            toUsername: r.rows[0].to_username
          }
        : null;
      if (reqRow) {
        await pool.query('DELETE FROM friend_requests WHERE id = $1', [requestId]);
      }
    } else {
      const idx = friendReqsDb.findIndex((r) => r.id === requestId && r.toKey === auth.userKey);
      if (idx !== -1) {
        reqRow = friendReqsDb.splice(idx, 1)[0];
        saveJson(FRIEND_REQS_FILE, friendReqsDb);
      }
    }

    if (!reqRow) {
      return res.status(404).json({ error: 'İstek bulunamadı.' });
    }

    if (accepted) {
      await addBidirectionalFriend(auth.userKey, auth.username, reqRow.fromKey, reqRow.fromUsername);
    }

    const liveSender = getOnlineUserByKey(reqRow.fromKey);
    if (liveSender) {
      io.to(liveSender.id).emit('request-response', {
        fromUsername: auth.username,
        accepted,
        type: 'friend'
      });
      io.to(liveSender.id).emit('friends-updated');
    }
    const liveMe = getOnlineUserByKey(auth.userKey);
    if (liveMe) io.to(liveMe.id).emit('friends-updated');

    res.json({ ok: true, accepted, friendUsername: reqRow.fromUsername });
  } catch (err) {
    console.error('Respond friend request error:', err);
    res.status(500).json({ error: 'İstek yanıtlanamadı.' });
  }
});

app.delete('/api/friends/:username', async (req, res) => {
  try {
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const targetKey = normalizeUserKey(req.params.username || '');
    if (!targetKey) return res.status(400).json({ error: 'Geçersiz kullanıcı.' });
    await removeBidirectionalFriend(auth.userKey, targetKey);

    const liveTarget = getOnlineUserByKey(targetKey);
    if (liveTarget) io.to(liveTarget.id).emit('friends-updated');

    res.json({ ok: true });
  } catch (err) {
    console.error('Remove friend error:', err);
    res.status(500).json({ error: 'Arkadaş silinemedi.' });
  }
});

const PORT = process.env.PORT || 3000;

// rooms: Map<roomId, Map<socketId, UserVoiceState>>
const rooms = new Map([
  ['genel', new Map()],
  ['oyun-1', new Map()],
  ['muhabbet', new Map()]
]);

// onlineUsers: Map<socketId, { id, username, status, activity, roomId }>
const onlineUsers = new Map();

const DEFAULT_ROOMS = new Set(['genel', 'oyun-1', 'muhabbet']);

function getRoomList() {
  return Array.from(rooms.entries()).map(([id, users]) => ({
    id,
    count: users.size,
    users: Array.from(users.values()).map((u) => ({
      id: u.id,
      username: u.username,
      muted: u.muted,
      deafened: u.deafened,
      sharingScreen: u.sharingScreen,
      cameraOn: u.cameraOn,
      status: u.status,
      activity: u.activity
    }))
  }));
}

function broadcastRooms() {
  io.emit('rooms-updated', getRoomList());
  io.emit('friends-updated');
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', db: pool ? 'postgres' : 'json', rooms: rooms.size, onlineUsers: onlineUsers.size });
});

// One-click desktop launcher download pre-configured with this server's public URL
app.get('/api/download-app', (req, res) => {
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  const appUrl = `${proto}://${host}`;
  const cmdContent = [
    '@echo off',
    'title SquadVoice',
    `start "" msedge.exe --app=${appUrl} --window-size=1120,740`,
    'if errorlevel 1 (',
    `  start "" chrome.exe --app=${appUrl} --window-size=1120,740`,
    ')',
    'if errorlevel 1 (',
    `  start "" ${appUrl}`,
    ')',
    'exit'
  ].join('\r\n');

  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', 'attachment; filename="SquadVoice.cmd"');
  res.send(cmdContent);
});

io.on('connection', (socket) => {
  let currentRoom = null;

  onlineUsers.set(socket.id, {
    id: socket.id,
    username: 'Oyuncu',
    status: 'online',
    activity: '',
    roomId: null
  });

  socket.emit('rooms-updated', getRoomList());

  // Ping measurement
  socket.on('ping-check', (sentAt, cb) => {
    if (typeof cb === 'function') cb(sentAt);
  });

  socket.on('register-user', ({ username, status, activity }) => {
    const cleanName = String(username || 'Oyuncu').trim().slice(0, 24) || 'Oyuncu';
    const cleanStatus = ['online', 'idle', 'dnd'].includes(status) ? status : 'online';
    const cleanActivity = String(activity || '').trim().slice(0, 40);

    const record = onlineUsers.get(socket.id) || { id: socket.id, roomId: currentRoom };
    record.username = cleanName;
    record.status = cleanStatus;
    record.activity = cleanActivity;
    onlineUsers.set(socket.id, record);
    io.emit('friends-updated');

    if (currentRoom && rooms.has(currentRoom)) {
      const roomUser = rooms.get(currentRoom).get(socket.id);
      if (roomUser) {
        roomUser.username = cleanName;
        roomUser.status = cleanStatus;
        roomUser.activity = cleanActivity;
        socket.to(currentRoom).emit('user-profile-updated', {
          id: socket.id,
          username: cleanName,
          status: cleanStatus,
          activity: cleanActivity
        });
        broadcastRooms();
      }
    }
  });

  socket.on('search-users', ({ query }) => {
    const q = String(query || '').trim().toLowerCase();
    const results = [];
    for (const user of onlineUsers.values()) {
      if (user.id === socket.id) continue;
      if (!q || user.username.toLowerCase().includes(q)) {
        results.push({
          id: user.id,
          username: user.username,
          status: user.status,
          activity: user.activity,
          roomId: user.roomId
        });
      }
    }
    socket.emit('search-results', { query: q, results });
  });

  socket.on('send-request', ({ to, type, roomId }) => {
    const sender = onlineUsers.get(socket.id);
    const target = onlineUsers.get(to);
    if (!sender || !target) {
      socket.emit('request-feedback', { ok: false, message: 'Kullanıcı çevrimdışı.' });
      return;
    }

    const reqType = type === 'room-invite' ? 'room-invite' : 'friend';
    io.to(to).emit('incoming-request', {
      requestId: `${socket.id}-${Date.now()}`,
      fromId: socket.id,
      fromUsername: sender.username,
      type: reqType,
      roomId: reqType === 'room-invite' ? (roomId || currentRoom) : null
    });

    socket.emit('request-feedback', {
      ok: true,
      message: `${target.username} kullanıcısına ${reqType === 'room-invite' ? 'oda daveti' : 'arkadaşlık isteği'} gönderildi.`
    });
  });

  socket.on('respond-request', ({ to, accepted, type, roomId }) => {
    const responder = onlineUsers.get(socket.id);
    if (!responder) return;
    io.to(to).emit('request-response', {
      fromId: socket.id,
      fromUsername: responder.username,
      accepted: Boolean(accepted),
      type,
      roomId
    });
  });

  socket.on('create-room', ({ roomId }) => {
    const cleanRoom = String(roomId || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9çğıöşü\-_ ]/gi, '')
      .replace(/\s+/g, '-')
      .slice(0, 32);

    if (!cleanRoom) return;
    if (!rooms.has(cleanRoom)) {
      rooms.set(cleanRoom, new Map());
    }
    broadcastRooms();
    socket.emit('room-created', { roomId: cleanRoom });
  });

  socket.on('join-room', ({ roomId, username, status, activity, muted, deafened }) => {
    const cleanRoom = String(roomId || 'genel').trim().toLowerCase();
    const cleanName = String(username || 'Oyuncu').trim().slice(0, 24) || 'Oyuncu';
    const cleanStatus = ['online', 'idle', 'dnd'].includes(status) ? status : 'online';
    const cleanActivity = String(activity || '').trim().slice(0, 40);

    if (currentRoom) {
      leaveCurrentRoom(false);
    }

    currentRoom = cleanRoom;
    socket.join(cleanRoom);

    const userRec = onlineUsers.get(socket.id);
    if (userRec) {
      userRec.username = cleanName;
      userRec.status = cleanStatus;
      userRec.activity = cleanActivity;
      userRec.roomId = cleanRoom;
    }

    if (!rooms.has(cleanRoom)) {
      rooms.set(cleanRoom, new Map());
    }

    const roomUsers = rooms.get(cleanRoom);
    const existingUsers = Array.from(roomUsers.values());

    const userInfo = {
      id: socket.id,
      username: cleanName,
      status: cleanStatus,
      activity: cleanActivity,
      muted: Boolean(muted),
      deafened: Boolean(deafened),
      sharingScreen: false,
      cameraOn: false
    };
    roomUsers.set(socket.id, userInfo);

    socket.emit('room-users', {
      roomId: cleanRoom,
      users: existingUsers
    });

    socket.to(cleanRoom).emit('user-joined', userInfo);
    broadcastRooms();
  });

  // WebRTC signaling (supports audio + screen/camera renegotiation)
  socket.on('offer', ({ to, offer }) => {
    io.to(to).emit('offer', { from: socket.id, offer });
  });

  socket.on('answer', ({ to, answer }) => {
    io.to(to).emit('answer', { from: socket.id, answer });
  });

  socket.on('ice-candidate', ({ to, candidate }) => {
    io.to(to).emit('ice-candidate', { from: socket.id, candidate });
  });

  // Voice & media state updates
  socket.on('voice-state', ({ muted, deafened, sharingScreen, cameraOn }) => {
    if (!currentRoom || !rooms.has(currentRoom)) return;
    const roomUsers = rooms.get(currentRoom);
    const user = roomUsers.get(socket.id);
    if (!user) return;
    if (typeof muted === 'boolean') user.muted = muted;
    if (typeof deafened === 'boolean') user.deafened = deafened;
    if (typeof sharingScreen === 'boolean') user.sharingScreen = sharingScreen;
    if (typeof cameraOn === 'boolean') user.cameraOn = cameraOn;

    socket.to(currentRoom).emit('user-voice-state', {
      id: socket.id,
      muted: user.muted,
      deafened: user.deafened,
      sharingScreen: user.sharingScreen,
      cameraOn: user.cameraOn
    });
    broadcastRooms();
  });

  // Typing indicator
  socket.on('typing', ({ isTyping }) => {
    if (!currentRoom || !rooms.has(currentRoom)) return;
    const user = rooms.get(currentRoom).get(socket.id);
    if (!user) return;
    socket.to(currentRoom).emit('user-typing', {
      id: socket.id,
      username: user.username,
      isTyping: Boolean(isTyping)
    });
  });

  // Rich text & image chat inside room
  socket.on('chat-message', ({ text, imageData }) => {
    if (!currentRoom || !rooms.has(currentRoom)) return;
    const user = rooms.get(currentRoom).get(socket.id);
    if (!user) return;
    const cleanText = String(text || '').trim().slice(0, 1000);
    const cleanImage =
      typeof imageData === 'string' && imageData.startsWith('data:image/') && imageData.length < 3 * 1024 * 1024
        ? imageData
        : null;

    if (!cleanText && !cleanImage) return;

    io.to(currentRoom).emit('chat-message', {
      id: socket.id,
      username: user.username,
      text: cleanText,
      imageData: cleanImage,
      timestamp: Date.now()
    });
  });

  function leaveCurrentRoom(shouldBroadcast = true) {
    if (!currentRoom || !rooms.has(currentRoom)) return;
    const roomUsers = rooms.get(currentRoom);
    roomUsers.delete(socket.id);
    socket.to(currentRoom).emit('user-left', { id: socket.id });
    socket.leave(currentRoom);
    if (roomUsers.size === 0 && !DEFAULT_ROOMS.has(currentRoom)) {
      rooms.delete(currentRoom);
    }
    const userRec = onlineUsers.get(socket.id);
    if (userRec) userRec.roomId = null;
    currentRoom = null;
    if (shouldBroadcast) broadcastRooms();
  }

  socket.on('leave-room', () => leaveCurrentRoom(true));
  socket.on('disconnect', () => {
    leaveCurrentRoom(true);
    onlineUsers.delete(socket.id);
    io.emit('friends-updated');
  });
});

initDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Sesli sohbet sinyalleşme sunucusu http://localhost:${PORT} üzerinde çalışıyor (db: ${pool ? 'postgres' : 'json'})`);
    });
  })
  .catch((err) => {
    console.error('Veritabani baslatma hatasi:', err);
    process.exit(1);
  });
