/**
 * Lipsync utility for analyzing audio and driving mouth animations
 * Uses Web Audio API to analyze frequency data and calculate mouth openness
 */

export interface LipsyncOptions {
  smoothingTimeConstant?: number // 0-1, higher = smoother but less responsive
  fftSize?: number // Power of 2, higher = more precise but more CPU intensive
  minDecibels?: number // Minimum dB level
  maxDecibels?: number // Maximum dB level
  frequencyRange?: [number, number] // [min, max] frequency range to analyze
}

export interface LipsyncAnalyzer {
  connect: (audioElement: HTMLAudioElement) => Promise<void>
  disconnect: () => void
  getMouthOpenness: () => number
  getVolume: () => number
  isConnected: () => boolean
}

export class AudioLipsyncAnalyzer implements LipsyncAnalyzer {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private source: MediaElementAudioSourceNode | null = null
  private dataArray: Uint8Array | null = null
  private connected = false
  private animationFrameId: number | null = null
  
  private currentMouthOpenness = 0
  private currentVolume = 0
  
  private readonly options: Required<LipsyncOptions>

  constructor(options: LipsyncOptions = {}) {
    this.options = {
      smoothingTimeConstant: options.smoothingTimeConstant ?? 0.8,
      fftSize: options.fftSize ?? 256,
      minDecibels: options.minDecibels ?? -90,
      maxDecibels: options.maxDecibels ?? -10,
      frequencyRange: options.frequencyRange ?? [200, 2000], // Human speech range
    }
  }

  async connect(audioElement: HTMLAudioElement): Promise<void> {
    try {
      // Create audio context if it doesn't exist
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      }

      // Resume context if it's suspended (browser autoplay policy)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }

      // Create analyzer
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.smoothingTimeConstant = this.options.smoothingTimeConstant
      this.analyser.fftSize = this.options.fftSize
      this.analyser.minDecibels = this.options.minDecibels
      this.analyser.maxDecibels = this.options.maxDecibels

      // Create source and connect to analyzer
      this.source = this.audioContext.createMediaElementSource(audioElement)
      this.source.connect(this.analyser)
      this.analyser.connect(this.audioContext.destination)

      // Initialize data array
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)

      this.connected = true
      this.startAnalysis()

      console.log('🎤 Lipsync analyzer connected successfully')
    } catch (error) {
      console.error('❌ Failed to connect lipsync analyzer:', error)
      throw error
    }
  }

  disconnect(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }

    if (this.source) {
      this.source.disconnect()
      this.source = null
    }

    if (this.analyser) {
      this.analyser.disconnect()
      this.analyser = null
    }

    this.connected = false
    this.currentMouthOpenness = 0
    this.currentVolume = 0

    console.log('🔇 Lipsync analyzer disconnected')
  }

  private startAnalysis(): void {
    if (!this.analyser || !this.dataArray || !this.connected) return

    const analyze = () => {
      if (!this.connected || !this.analyser || !this.dataArray) return

      // Get frequency data
      this.analyser.getByteFrequencyData(this.dataArray)

      // Calculate volume and mouth openness
      this.currentVolume = this.calculateVolume(this.dataArray)
      this.currentMouthOpenness = this.calculateMouthOpenness(this.dataArray)

      this.animationFrameId = requestAnimationFrame(analyze)
    }

    analyze()
  }

  private calculateVolume(dataArray: Uint8Array): number {
    let sum = 0
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i]
    }
    const average = sum / dataArray.length
    return Math.min(average / 128, 1) // Normalize to 0-1
  }

  private calculateMouthOpenness(dataArray: Uint8Array): number {
    if (!this.analyser) return 0

    const nyquist = this.audioContext!.sampleRate / 2
    const [minFreq, maxFreq] = this.options.frequencyRange
    
    // Convert frequency range to bin indices
    const minBin = Math.floor((minFreq / nyquist) * this.analyser.frequencyBinCount)
    const maxBin = Math.floor((maxFreq / nyquist) * this.analyser.frequencyBinCount)

    // Calculate average amplitude in the speech frequency range
    let sum = 0
    let count = 0
    
    for (let i = minBin; i < maxBin && i < dataArray.length; i++) {
      sum += dataArray[i]
      count++
    }

    if (count === 0) return 0

    const average = sum / count
    
    // Apply some processing to make mouth movement more natural
    const normalized = Math.min(average / 100, 1) // Normalize
    const smoothed = Math.pow(normalized, 0.7) // Apply curve for more natural movement
    
    // Add some randomness for more organic feel
    const jitter = (Math.random() - 0.5) * 0.1
    const result = Math.max(0, Math.min(1, smoothed + jitter))
    
    return result
  }

  getMouthOpenness(): number {
    return this.currentMouthOpenness
  }

  getVolume(): number {
    return this.currentVolume
  }

  isConnected(): boolean {
    return this.connected
  }
}

/**
 * Factory function to create a new lipsync analyzer
 */
export function createLipsyncAnalyzer(options?: LipsyncOptions): LipsyncAnalyzer {
  return new AudioLipsyncAnalyzer(options)
}



