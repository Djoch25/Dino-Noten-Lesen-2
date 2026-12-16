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

  AUDIO_ID = setInterval(onAudioProcess, 35);
}

const audioBuffer = new Float32Array(BUFFER_SIZE);
const MIDI_DELAY_LENGTH = 5;
const midiDelayBuffer = new Int8Array(MIDI_DELAY_LENGTH);

let allowVolumeDetection = true;
let allowPitchDetection = false;
let prevVolume = 1;
let volumeThreshold = 0.000001;

let midiDelay = 0;
let midiCertificate = false;

const updatePitch = () => {
  analyser.getFloatTimeDomainData(audioBuffer);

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

    midiDelayBuffer[midiDelay++] = midi;

    currentMidiPitch = -1;

    if (midiDelay >= MIDI_DELAY_LENGTH) {

      /*    for (let i = 0; i < MIDI_DELAY_LENGTH; i++) {
            if (midiDelayBuffer[i] > 0) {
                currentMidiPitch = midi;
                break;
            }
        }
    */
        currentMidiPitch = midiDelayBuffer[4];

        midiDelay = 0;
        midiCertificate = true;
        allowPitchDetection = false;
    }
  }
}

const updateVolumeForThreshold = () => {
    analyser.getFloatTimeDomainData(audioBuffer);

    const volume = getVolume(audioBuffer);
    const db = 10 * Math.log10(volume);
    const barHeight = HEIGHT * 0.7;
    const volumeBarHeight = Math.max(0, (1 + db / 60) * barHeight);

    const sliderNormalized = +slider.value / 100 - 1;
    const sliderHeight = -sliderNormalized * barHeight;

    const dbThreshold = sliderNormalized * 60;
    volumeThreshold = 10 ** (dbThreshold / 10);

    const frequency = yin(audioBuffer, sampleRate).frequency;
    const midi = (Math.round(12 * Math.log2(frequency / 440)) + 69) || -1;

    mainCtx.fillStyle = BACKGROUND_COLOR;
    mainCtx.fillRect(WIDTH * 0.6, HEIGHT * 0.25, WIDTH * 0.4, HEIGHT);
    mainCtx.fillStyle = COLOR;
    mainCtx.fillRect(WIDTH * 0.77, HEIGHT * 0.25, WIDTH * 0.16, barHeight);
    mainCtx.fillStyle = "#ff0033";
    mainCtx.fillRect(WIDTH * 0.77, HEIGHT * 0.95, WIDTH * 0.16, -volumeBarHeight);
    mainCtx.fillText(volumeThreshold.toFixed(6), WIDTH * 0.85, HEIGHT * 0.3);
    mainCtx.fillText(volume.toFixed(6), WIDTH * 0.85, HEIGHT * 0.35);
    mainCtx.fillText(midi, WIDTH * 0.85, HEIGHT * 0.4);
    mainCtx.fillStyle = "#0033ff";
    mainCtx.fillRect(WIDTH * 0.75, sliderHeight + HEIGHT * 0.25, WIDTH * 0.2, 15);
}

let onAudioProcess = updatePitch;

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

const yin = (buffer, sampleRate, maxLag = 1024, threshold = 0.075) => {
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
