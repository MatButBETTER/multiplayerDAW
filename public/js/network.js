// Use a module to keep it clean for other scripts
const socket = io(); // Connects to the Node.js server

let currentRoom = null;
let remoteCursors = {}; // Stores { [socketId]: {x, y} }
let remoteSelections = {}; // Stores { [socketId]: {noteId} }

// 1. ROOM JOIN LOGIC
window.joinRoom = (code) => {
    currentRoom = code.toString().padStart(4, '0');
    socket.emit('joinRoom', currentRoom);
    document.getElementById('displayRoom').innerText = currentRoom;
};

// 2. CURSOR SYNCHRONIZATION
// Send your cursor position to the room
window.updateLocalCursor = (x, y) => {
    if (currentRoom) {
        socket.emit('moveCursor', { x, y, roomId: currentRoom });
    }
};

// Receive other people's cursors
socket.on('cursorUpdate', (data) => {
    // data = { id, x, y }
    remoteCursors[data.id] = { x: data.x, y: data.y };
});

// 3. SELECTION HIGHLIGHTS (The "Outline" logic)
// Tell others that you are interacting with a specific note
window.updateSelection = (noteId) => {
    if (currentRoom) {
        socket.emit('objectSelected', { objectId: noteId, roomId: currentRoom });
    }
};

// Receive selection updates from others
socket.on('objectSelectedUpdate', (data) => {
    // data = { id, objId }
    remoteSelections[data.id] = data.objId;
});

/**
 * RENDERING LOOP FOR NETWORK DATA
 * This will be called by the main loop in editor.js to draw 
 * remote cursors and highlights on the canvas.
 */
export const getNetworkData = () => {
    return {
        cursors: remoteCursors,
        selections: remoteSelections
    };
};

// Handle initialization
window.onload = () => {
    console.log("Networking module loaded.");
};
