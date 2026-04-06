import * as Tone from 'tone';

let synth = null;

export const initAudio = async () => {
  await Tone.start();
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth).toDestination();
    // Make it sound premium, rich and pleasant
    synth.set({
      oscillator: { type: 'fmsine', modulationType: 'sine', modulationIndex: 2, harmonicity: 3 },
      envelope: { attack: 0.02, decay: 0.2, sustain: 0.2, release: 1.2 }
    });
    // Reverb for atmosphere
    const reverb = new Tone.Reverb({ decay: 2.5, preDelay: 0.01 }).toDestination();
    synth.connect(reverb);
  }
};

export const playNote = async (note) => {
  if (!synth) {
    await initAudio();
  }
  synth.triggerAttackRelease(note, "8n");
};

export const getRandomNote = (availableNotes, octave = 4) => {
  const noteContent = availableNotes[Math.floor(Math.random() * availableNotes.length)];
  return `${noteContent}${octave}`;
};
