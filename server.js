const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const io = require('socket.io')(server);

app.use(express.static('public'));

let rooms = {}; // Structure: { "1234": [socketId1, socketId2] }

io.on('connection', (socket) => {
    socket.on('joinRoom', (roomCode) => {
        const code = roomCode.toString().padStart(4, '0');
        if (!rooms[code]) rooms[code] = [];
        
        rooms[code].push(socket.id);
        socket.join(code);
        console.log(`User joined room: ${code}`);
    });

    // Relay cursor movement to others in the same room
    socket.on('moveCursor', (data) => {
        // data = { x, y, roomId }
        socket.to(data.roomId).emit('cursorUpdate', { id: socket.id, x: data.x, y: data.y });
    });

    // Relay "Selection" state (the highlight outline)
    socket.on('objectSelected', (data) => {
        // data = { objectId, roomId }
        socket.to(data.roomId).emit('objectSelectedUpdate', { id: socket.id, objId: data.objectId });
    });

    socket.on('disconnect', () => {
        // Cleanup logic here
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
