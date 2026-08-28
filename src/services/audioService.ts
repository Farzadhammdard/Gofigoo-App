export class AudioService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private recordingInterval: any = null;
  private currentWaveform: number[] = [];

  // Start Voice Recording with Live Waveform Sampling
  public async startRecording(onWaveformSample?: (amplitude: number) => void): Promise<boolean> {
    try {
      this.audioChunks = [];
      this.currentWaveform = [];

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.mediaRecorder = new MediaRecorder(stream);

        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this.audioChunks.push(event.data);
          }
        };

        // Web Audio Analyser for live visualizer
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.audioContext = new AudioCtx();
          const source = this.audioContext.createMediaStreamSource(stream);
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 64;
          source.connect(this.analyser);

          const bufferLength = this.analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          this.recordingInterval = setInterval(() => {
            if (this.analyser) {
              this.analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
              }
              const average = Math.min(100, Math.max(10, Math.round((sum / bufferLength / 255) * 100)));
              this.currentWaveform.push(average);
              if (onWaveformSample) onWaveformSample(average);
            }
          }, 150);
        }

        this.mediaRecorder.start();
        return true;
      }
      return false;
    } catch (err) {
      console.warn('Microphone access denied or unavailable, using simulation:', err);
      // Synthetic fallback generator
      this.recordingInterval = setInterval(() => {
        const simAmp = Math.floor(20 + Math.random() * 75);
        this.currentWaveform.push(simAmp);
        if (onWaveformSample) onWaveformSample(simAmp);
      }, 150);
      return true;
    }
  }

  // Stop Recording and Return Audio Blob & Waveform array
  public async stopRecording(): Promise<{ audioUrl: string; durationSeconds: number; waveform: number[] }> {
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    return new Promise((resolve) => {
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.onstop = () => {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          const duration = Math.max(1, Math.round(this.currentWaveform.length * 0.15));
          resolve({
            audioUrl,
            durationSeconds: duration,
            waveform: this.currentWaveform.length > 0 ? this.currentWaveform : [30, 60, 80, 50, 70, 40, 20],
          });
        };
        this.mediaRecorder.stop();
        this.mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      } else {
        // Return synthetic audio wave
        const duration = Math.max(1, Math.round(this.currentWaveform.length * 0.15));
        resolve({
          audioUrl: '',
          durationSeconds: duration,
          waveform: this.currentWaveform.length > 0 ? this.currentWaveform : [35, 75, 90, 60, 80, 45, 25],
        });
      }
    });
  }

  // Play Beep Tone / Ringtone for Voice Calls & Audio Feedback
  public static playTone(frequency: number = 440, durationMs: number = 200): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch (e) {
      // ignore
    }
  }
}

export const audioService = new AudioService();
