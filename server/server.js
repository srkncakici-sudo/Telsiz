// Telsiz (Push-to-Talk) - WebSocket Sinyalleşme Sunucusu
// Bu sunucu ses verisini TAŞIMAZ. Sadece telefonların birbirini bulup
// doğrudan (WebRTC ile) bağlanmasını sağlar (sinyalleşme).

const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const INDEX_PATH = path.join(__dirname, '..', 'public', 'index.html');

// Aynı adresten hem uygulama sayfasını (/) hem WebSocket'i sunar.
// Böylece tek bir yayınla hem https sayfa hem wss bağlantı hazır olur.
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    fs.readFile(INDEX_PATH, (err, html) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Uygulama sayfası bulunamadı.\n');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Bulunamadı.\n');
});

const wss = new WebSocket.Server({ server });

// odalar: { kanalAdi: Map(clientId -> ws) }
const rooms = new Map();

function getRoom(channel) {
  if (!rooms.has(channel)) rooms.set(channel, new Map());
  return rooms.get(channel);
}

function broadcastUserList(channel) {
  const room = getRoom(channel);
  const users = [...room.entries()].map(([id, c]) => ({ id, name: c.name }));
  const msg = JSON.stringify({ type: 'user-list', users });
  for (const client of room.values()) {
    if (client.ws.readyState === WebSocket.OPEN) client.ws.send(msg);
  }
}

wss.on('connection', (ws) => {
  let currentChannel = null;
  let clientId = null;

  ws.on('message', (raw) => {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }

    if (data.type === 'join') {
      // Bu kurulumda tek kanal var: idare
      currentChannel = 'idare';
      clientId = Math.random().toString(36).slice(2, 10);
      const room = getRoom(currentChannel);
      room.set(clientId, { ws, name: String(data.name || 'Kullanıcı').slice(0, 30) });

      ws.send(JSON.stringify({ type: 'joined', id: clientId, channel: currentChannel }));

      // Yeni katılan kişiye, odadaki mevcut herkesin listesini gönder
      // (kimin kiminle WebRTC bağlantısı kuracağını client tarafı yönetir)
      broadcastUserList(currentChannel);
      return;
    }

    // WebRTC sinyalleşme mesajlarını (offer/answer/ice) hedef kişiye ilet
    if (['offer', 'answer', 'ice-candidate'].includes(data.type)) {
      if (!currentChannel) return;
      const room = getRoom(currentChannel);
      const target = room.get(data.to);
      if (target && target.ws.readyState === WebSocket.OPEN) {
        target.ws.send(JSON.stringify({ ...data, from: clientId }));
      }
      return;
    }

    // Bas-konuş durumu (kim konuşuyor) - herkese bildir
    if (data.type === 'ptt-state') {
      if (!currentChannel) return;
      const room = getRoom(currentChannel);
      const msg = JSON.stringify({ type: 'ptt-state', from: clientId, speaking: !!data.speaking });
      for (const [id, client] of room.entries()) {
        if (id !== clientId && client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(msg);
        }
      }
      return;
    }
  });

  ws.on('close', () => {
    if (currentChannel && clientId) {
      const room = getRoom(currentChannel);
      room.delete(clientId);
      broadcastUserList(currentChannel);
      if (room.size === 0) rooms.delete(currentChannel);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Telsiz sinyalleşme sunucusu ${PORT} portunda çalışıyor.`);
});
