const fs = require("fs");
const path = require("path");

const OUTPUT_DIR = path.join(__dirname, "..", "media");
const SAMPLE_RATE = 44100;
const DURATION_SECONDS = 8;

const tracks = [
  { file: "ocean-lights.wav", frequencies: [261.63, 329.63, 392.0] },
  { file: "city-drive.wav", frequencies: [293.66, 369.99, 440.0] },
  { file: "morning-signal.wav", frequencies: [246.94, 311.13, 415.3] }
];

function writeString(buffer, offset, value) {
  buffer.write(value, offset, value.length, "ascii");
}

function createWave(track) {
  const numSamples = SAMPLE_RATE * DURATION_SECONDS;
  const bytesPerSample = 2;
  const dataSize = numSamples * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  writeString(buffer, 0, "RIFF");
  buffer.writeUInt32LE(36 + dataSize, 4);
  writeString(buffer, 8, "WAVE");
  writeString(buffer, 12, "fmt ");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  writeString(buffer, 36, "data");
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const envelope = Math.min(1, i / (SAMPLE_RATE * 0.2)) * Math.min(1, (numSamples - i) / (SAMPLE_RATE * 0.5));
    const signal = track.frequencies.reduce((sum, frequency, index) => {
      return sum + Math.sin(2 * Math.PI * frequency * t) * (0.22 / (index + 1));
    }, 0);
    const sample = Math.max(-1, Math.min(1, signal * envelope));
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + i * bytesPerSample);
  }

  return buffer;
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

for (const track of tracks) {
  fs.writeFileSync(path.join(OUTPUT_DIR, track.file), createWave(track));
  console.log(`Generated ${track.file}`);
}
