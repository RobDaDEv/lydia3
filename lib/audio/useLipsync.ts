'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { createLipsyncAnalyzer, type LipsyncAnalyzer, type LipsyncOptions } from './lipsync'

/**
 * React hook for lipsync functionality
 * Client-side only hook for audio analysis and mouth animation
 */
export function useLipsync(options?: LipsyncOptions) {
  const analyzerRef = useRef<LipsyncAnalyzer | null>(null)
  const [mouthOpenness, setMouthOpenness] = useState(0)
  const [volume, setVolume] = useState(0)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!analyzerRef.current) {
      analyzerRef.current = createLipsyncAnalyzer(options)
    }

    return () => {
      if (analyzerRef.current) {
        analyzerRef.current.disconnect()
      }
    }
  }, [options])

  useEffect(() => {
    if (!analyzerRef.current) return

    const updateValues = () => {
      if (analyzerRef.current) {
        setMouthOpenness(analyzerRef.current.getMouthOpenness())
        setVolume(analyzerRef.current.getVolume())
        setIsConnected(analyzerRef.current.isConnected())
      }
    }

    const intervalId = setInterval(updateValues, 16) // ~60fps

    return () => clearInterval(intervalId)
  }, [])

  const connect = useCallback(async (audioElement: HTMLAudioElement) => {
    if (analyzerRef.current) {
      await analyzerRef.current.connect(audioElement)
    }
  }, [])

  const disconnect = useCallback(() => {
    if (analyzerRef.current) {
      analyzerRef.current.disconnect()
    }
  }, [])

  return {
    connect,
    disconnect,
    mouthOpenness,
    volume,
    isConnected,
  }
}