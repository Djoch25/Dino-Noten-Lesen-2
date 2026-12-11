let currentMidiPitch = -1;

let audioContext;
let stream;
let analyser;
let source;
let sampleRate;

const BUFFER_SIZE = 2048;

let AUDIO_ID;
const startMic = async() => {
  if (stream || ignoreMic) return;

  stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      autoGainControl: false,
      noiseSuppression: false,
      channelCount: 1
    }
  });

  audioContext = new AudioContext();
  
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
  
  sampleRate = audioContext.sampleRate;
  source = audioContext.createMediaStreamSource(stream);
  analyser = audioContext.createAnalyser();
  analyser.fftSize = BUFFER_SIZE;
  source.connect(analyser);

  AUDIO_ID = setInterval(updatePitch, 50);
}

const audioBuffer = new Float32Array(BUFFER_SIZE);
const MIDI_DELAY_LENGTH = 2;

let allowVolumeDetection = true;
let allowPitchDetection = false;
let prevVolume = 1;
const volumeThreshold = 0.0001 / 4;

let midiDelay = 0;
let midiCertificate = false;

const updatePitch = () => {
  analyser.getFloatTimeDomainData(audioBuffer);

  //const frequencyTest = yin(audioBuffer, sampleRate).frequency;
  //const midiTest = (Math.round(12 * Math.log2(frequencyTest / 440)) + 69) || -1;
  //const volumeTest = Math.floor(getVolume(audioBuffer) * 10000);

  //animeCtx.clearRect(200, 200, 400, 200);
  //animeCtx.fillText(currentMidiPitch + " " + midiTest + " " + volumeTest, 250, 250);
  

  if (allowVolumeDetection) {
    const volume = getVolume(audioBuffer);

    if (prevVolume < volumeThreshold && volume > volumeThreshold) {
        allowVolumeDetection = false;
        allowPitchDetection = true;
        prevVolume = 1;
    } else {
        prevVolume = volume;
    }
  }

  if (allowPitchDetection) {
    const frequency = yin(audioBuffer, sampleRate).frequency;
    const midi = (Math.round(12 * Math.log2(frequency / 440)) + 69) || -1;
	  
    midiDelay++;

    if (midiDelay >= MIDI_DELAY_LENGTH) {

        currentMidiPitch = midi;

        midiDelay = 0;
        midiCertificate = true;
        allowPitchDetection = false;
    }
  }
}

const stopMic = async () => {
    stream?.getTracks().forEach((track) => track.stop());

    source?.disconnect();

    if (audioContext) {
        await audioContext.close();
    }

    stream = null;
    source = null;
    audioContext = null;
    currentMidiPitch = -1;
    prevVolume = 1;

    allowVolumeDetection = true;
    allowPitchDetection = false;

    midiDelay = 0;
    midiCertificate = false;

    clearInterval(AUDIO_ID);
};

const yin = (buffer, sampleRate, maxLag = 1000, threshold = 0.1) => {
    const len = buffer.length;

    // 1. Difference Function
    const df = new Float32Array(maxLag + 1);

    for (let tau = 0; tau <= maxLag; tau++) {
        let sum = 0;

        for (let i = 0; i < len - tau; i++) {
            const diff = (buffer[i] - buffer[i + tau]);
            sum += diff * diff;
        }

        df[tau] = sum;
    }

    // 2. CMNDF
    const cmndf = new Float32Array(maxLag + 1);
    cmndf[0] = 1;

    let runningSum = 0;

    for (let tau = 1; tau <= maxLag; tau++) {
        runningSum += df[tau];

        cmndf[tau] = runningSum === 0 ? 1 : (df[tau] * tau) / runningSum;
    }

    // 3. Absolute threshold
    let tau = -1;

    for (let i = 2; i <= maxLag; i++) {
        if (cmndf[i] < threshold) {

            // cerca il minimo locale
            while (i + 1 <= maxLag && cmndf[i + 1] < cmndf[i]) {
                i++;
            }

            tau = i;
            break;
        }
    }

    if (tau === -1) {
        return {
            frequency: -1,
            confidence: -1
        }
    }

    // 4. Interpolazione parabolica
    let betterTau = tau;

    if (tau > 0 && tau < maxLag) {
        const s0 = cmndf[tau - 1];
        const s1 = cmndf[tau];
        const s2 = cmndf[tau + 1];

        const denominator = 2 * (2 * s1 - s2 - s0);

        if (Math.abs(denominator) > 1e-12) {
            betterTau += (s2 - s0) / denominator;
        }
    }

    // 5. Frequenza fondamentale
    const frequency = sampleRate / betterTau;

    return {
        frequency,
        confidence: 1 - cmndf[tau],
    };
}

const getVolume = (buffer) => {
    const len = buffer.length;
    let sum = 0;

    for (let i = 0; i < len; i++) {
        const sample = buffer[i];
        sum += sample * sample;
    }

    return sum / len;
}
