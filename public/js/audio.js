import * as Tone from 'https://unpkg.com/tone';

// Global state for the audio engine
const AudioEngine = {
    synth: null,
    currentInstrument: 'synth', // Default synth
    isPreviewMode: true,         // If true, doesn't play via network (local only)
    
    init() {
        // Create a high-quality FM Synth as the default
        this.synth = new Tone.PolySynth(Tone.Synth).toDestination();
        console.log("Audio Engine Initialized");
    },

    // Play a note locally
    playNote(note, duration = "8n") {
        if (this.isPreviewMode) {
            // Only play if the user is in preview mode
            Tone.loadedPromises.then(() => {
                this.synth.triggerAttackRelease(note, duration);
            });
        } else {
            // If not in preview, you'd trigger the network broadcast here
            // For now, we just play it locally for testing
            this.synth.triggerAttackRelease(note, duration);
        }
    },

    // Create a preset from an uploaded file (Sample logic)
    createPresetFromFile(file) {
        const url = URL.createObjectURL(file);
        const sampler = new Tone.Sampler(url, '', 'C4').toDestination();
        sampler.buffer_1 = url; // Simplified for demo
        return sampler;
    }
};

// Export to global so other scripts can call it
window.AudioEngine = AudioEngine;

// Start engine on first click (browser security requirement)
document.addEventListener('click', () => {
    if (Tone.context.state !== 'running') {
        Tone.start();
        AudioEngine.init();
    }
}, { once: true });

export default AudioEngine;
