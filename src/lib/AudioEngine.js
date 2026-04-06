import * as Tone from 'tone';

let synth = null;
export let analyser = null;

export const initAudio = async () => {
  await Tone.start();
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth).toDestination();
    
    // Warm, ambient pad config for an extremely relaxing swell
    synth.set({
      oscillator: { type: 'amtriangle', harmonicity: 0.5, modulationType: 'sine' },
      envelope: { attack: 2.0, decay: 0.5, sustain: 1, release: 5 } // 2-second long gentle fade-in
    });
    
    // Environmental space
    const chorus = new Tone.Chorus(4, 2.5, 0.4).start();
    const reverb = new Tone.Reverb({ decay: 5, preDelay: 0.1 });
    
    analyser = new Tone.Analyser("waveform", 256);
    analyser.smoothing = 0.8; // Heavily smoothed for the relaxing visualizer
    
    // Connect synt -> chorus -> reverb -> visualizer -> output
    synth.chain(chorus, reverb, analyser, Tone.Destination);
  }
};

export const startNote = async (noteArray) => {
  if (!synth) {
    await initAudio();
  }
  synth.triggerAttack(noteArray);
};

export const stopNote = (noteArray) => {
  if (synth) synth.triggerRelease(noteArray);
};
