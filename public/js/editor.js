import AudioEngine from './audio.js';
import * as Network from './network.js';

const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');

// State Management
let notes = []; // Array of {id, x, y, duration, color}
let activeNoteId = null; 
let grabbedNote = null;
let mouse = { x: 0, y: 0 };

// Setup Canvas Size
function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
}
window.addEventListener('resize', resize);
resize();

// Initialize Data
function init() {
    // Example: Add a few dummy notes
    notes.push({ id: 1, x: 100, y: 200, duration: 100, color: '#00ff88' });
    render();
}

/**
 * CORE RENDERING LOOP
 * Handles drawing the grid, your notes, and others' cursors.
 */
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Grid (Simplified)
    ctx.strokeStyle = '#222';
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
        ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
    }

    // 2. Draw Notes
    notes.forEach(note => {
        const isGrabbed = note.id === activeNoteId;
        
        ctx.fillStyle = note.color;
        ctx.fillRect(note.x, note.y, note.duration, 30);

        // THE "OUTLINE" FEATURE:
        // If a user (you or someone else) is grabbing it, draw an outline.
        if (isGrabbed) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.strokeRect(note.x, note.y, note.duration, 30);
        }
    });

    // 3. Draw Remote Cursors & Outlines (from network_js)
    const { cursors, selections } = Network.getNetworkData();
    
    Object.keys(cursors).forEach(id => {
        const pos = cursors[id];
        // Draw cursor dot
        ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw outlines for notes being grabbed by others
    Object.values(selections).forEach((noteId, ownerId) => {
        const note = notes.find(n => n.id == noteId);
        if (note) {
            ctx.strokeStyle = '#ff00ff'; // Different color for remote users
            ctx.lineWidth = 3;
            ctx.strokeRect(note.x, note.y, note.duration, 30);
        }
    });

    requestAnimationFrame(render);
}

/**
 * INPUT HANDLING
 */
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;

    // Update our cursor on the network
    Network.updateLocalCursor(mouse.x, mouse.y);
});

canvas.addEventListener('mousedown', (e) => {
    const clickedNote = notes.find(n => 
        mouse.x > n.x && mouse.x < n.x + n.duration &&
        mouse.y > n.y && mouse.y < n.y + 30
    );

    if (clickedNote) {
        activeNoteId = clickedNote.id;
        grabbedNote = clickedNote;
        // Inform others via network that we grabbed this ID
        Network.updateSelection(activeNoteId);
    } else {
        activeNoteId = null;
    }
});

canvas.addEventListener('mouseup', () => {
    grabbedNote = null;
    // You can keep activeNoteId as your "local" selection highlight if desired
});

/**
 * EXPORT FEATURES
 */
window.exportProject = function() {
    const data = JSON.stringify(notes);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my_project.json';
    a.click();
};

window.exportAudio = function() {
    // Use the MediaRecorder API to capture Tone.js output
    // This is a simplified "instant" capture trigger
    const recorder = new MediaRecorder(Tone.context.destination); // Note: In production use a dedicated buffer
    const chunks = [];
    recorder.ondata10(e => chunks.push(e.data));
    recorder.start();
    
    setTimeout(() => {
        recorder.stop();
        const blob = new Blob(chunks, { type: 'audio/mp3' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'composition.mp3';
        a.click();
    }, 5000); // Example: Records for 5 seconds of preview
};

// Start the engine
init();
