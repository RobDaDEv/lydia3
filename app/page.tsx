'use client'

import React, { useState, useRef, useCallback } from 'react'
import MatrixCanvas from '@/components/MatrixCanvas'
import LydiaAvatar from '@/components/LydiaAvatar'
import { createLipsyncAnalyzer, type LipsyncAnalyzer } from '@/lib/audio/lipsync'

interface ConversationState {
  isConnecting: boolean
  isConnected: boolean
  error: string | null
  hasPermission: boolean
}

export default function HomePage() {
  const [mouthOpen, setMouthOpen] = useState(0)
  const [conversationState, setConversationState] = useState<ConversationState>({
    isConnecting: false,
    isConnected: false,
    error: null,
    hasPermission: false,
  })

  const audioRef = useRef<HTMLAudioElement>(null)
  const lipsyncAnalyzerRef = useRef<LipsyncAnalyzer | null>(null)
  const conversationRef = useRef<any>(null)
  const animationFrameRef = useRef<number>()

  // Animation loop for mouth updates
  const updateMouthAnimation = useCallback(() => {
    if (lipsyncAnalyzerRef.current?.isConnected()) {
      setMouthOpen(lipsyncAnalyzerRef.current.getMouthOpenness())
    }
    animationFrameRef.current = requestAnimationFrame(updateMouthAnimation)
  }, [])

  const startMouthAnimation = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    updateMouthAnimation()
  }, [updateMouthAnimation])

  const stopMouthAnimation = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    setMouthOpen(0)
  }, [])

  const requestMicrophonePermission = async (): Promise<MediaStream> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      setConversationState(prev => ({ ...prev, hasPermission: true }))
      return stream
    } catch (error) {
      throw new Error('Microphone permission denied. Please enable microphone access and try again.')
    }
  }

  const startElevenLabsConversation = async () => {
    const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID
    
    if (!agentId) {
      throw new Error('ElevenLabs agent not configured')
    }

    try {
      // Try to lazy import ElevenLabs client
      let ElevenLabsClient
      try {
        ElevenLabsClient = await import('@elevenlabs/client')
      } catch (importError) {
        // Fallback if ElevenLabs package not available
        throw new Error('ElevenLabs package not available - using demo mode')
      }
      
      const { Conversation } = ElevenLabsClient
      
      // Try to get token for private agents
      let token: string | undefined
      try {
        const tokenResponse = await fetch(`/api/elevenlabs/token?agentId=${agentId}`)
        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json()
          token = tokenData.token
        }
      } catch (error) {
        console.log('Token fetch failed, assuming public agent:', error)
      }

      // Start conversation session
      const conversation = await Conversation.startSession({
        agentId,
        connectionType: 'webrtc',
        ...(token && { token }),
      })

      conversationRef.current = conversation

      // Get microphone stream
      const micStream = await requestMicrophonePermission()
      
      // Connect microphone to conversation
      conversation.setInputMediaStream(micStream)

      // Set up audio output
      const remoteStream = conversation.getRemoteMediaStream()
      if (audioRef.current && remoteStream) {
        audioRef.current.srcObject = remoteStream
        audioRef.current.muted = false
        await audioRef.current.play()

        // Connect lipsync analyzer
        if (!lipsyncAnalyzerRef.current) {
          lipsyncAnalyzerRef.current = createLipsyncAnalyzer()
        }
        
        await lipsyncAnalyzerRef.current.connect(audioRef.current)
        startMouthAnimation()
      }

      setConversationState({
        isConnecting: false,
        isConnected: true,
        error: null,
        hasPermission: true,
      })

      console.log('🎙️ ElevenLabs conversation started successfully')

    } catch (error) {
      console.error('❌ ElevenLabs conversation failed:', error)
      throw error
    }
  }

  const startDemoConversation = async () => {
    try {
      await requestMicrophonePermission()

      // Use browser speech synthesis for demo
      const utterance = new SpeechSynthesisUtterance(
        "Hello! I'm Lydia, your AI meme coin concierge. I'm currently in demo mode. To experience my full capabilities, ask the developer to configure the ElevenLabs integration."
      )
      
      utterance.rate = 0.9
      utterance.pitch = 1.1

      // Create a temporary audio element for the demo
      const audioContext = new AudioContext()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      // Simulate mouth movement during speech
      let animationActive = true
      const demoAnimation = () => {
        if (!animationActive) return
        
        // Generate random mouth movement during speech
        const randomOpen = Math.random() * 0.8 + 0.2
        setMouthOpen(randomOpen)
        
        setTimeout(() => {
          if (animationActive) {
            requestAnimationFrame(demoAnimation)
          }
        }, 100)
      }

      utterance.onstart = () => {
        console.log('🗣️ Demo speech started')
        animationActive = true
        demoAnimation()
      }

      utterance.onend = () => {
        console.log('🔇 Demo speech ended')
        animationActive = false
        setMouthOpen(0)
        
        setConversationState({
          isConnecting: false,
          isConnected: false,
          error: null,
          hasPermission: true,
        })
      }

      speechSynthesis.speak(utterance)

      setConversationState({
        isConnecting: false,
        isConnected: true,
        error: null,
        hasPermission: true,
      })

    } catch (error) {
      throw error
    }
  }

  const handleTalkToLydia = async () => {
    setConversationState(prev => ({ ...prev, isConnecting: true, error: null }))

    try {
      const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID
      
      if (agentId) {
        await startElevenLabsConversation()
      } else {
        console.log('🎭 No ElevenLabs agent configured, using demo mode')
        await startDemoConversation()
      }
    } catch (error: any) {
      console.error('❌ Conversation failed:', error)
      setConversationState({
        isConnecting: false,
        isConnected: false,
        error: error.message || 'Failed to start conversation',
        hasPermission: false,
      })
    }
  }

  const stopConversation = () => {
    if (conversationRef.current) {
      conversationRef.current.disconnect()
      conversationRef.current = null
    }

    if (lipsyncAnalyzerRef.current) {
      lipsyncAnalyzerRef.current.disconnect()
    }

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.srcObject = null
    }

    stopMouthAnimation()
    speechSynthesis.cancel()

    setConversationState({
      isConnecting: false,
      isConnected: false,
      error: null,
      hasPermission: false,
    })
  }

  const currentYear = new Date().getFullYear()

  return (
    <div className="min-h-screen bg-matrix-darker text-white overflow-x-hidden">
      {/* Matrix Background */}
      <MatrixCanvas />
      
      {/* Hidden audio element for ElevenLabs playback */}
      <audio ref={audioRef} style={{ display: 'none' }} />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div className="text-center lg:text-left space-y-8">
              <div className="space-y-4">
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold matrix-text">
                  LYDIA AI
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 font-light">
                  Matrix-born meme coin concierge on Solana.
                </p>
              </div>

              {/* CTA Button */}
              <div className="space-y-4">
                <button
                  onClick={conversationState.isConnected ? stopConversation : handleTalkToLydia}
                  disabled={conversationState.isConnecting}
                  className="glow-button text-lg md:text-xl"
                  aria-label={conversationState.isConnected ? "Stop talking to Lydia" : "Talk to Lydia"}
                >
                  {conversationState.isConnecting && "🔄 Connecting..."}
                  {conversationState.isConnected && "🔇 End Conversation"}
                  {!conversationState.isConnecting && !conversationState.isConnected && "▶️ Talk to Lydia"}
                </button>

                {/* Status/Error Messages */}
                {conversationState.error && (
                  <p className="text-red-400 text-sm max-w-md mx-auto lg:mx-0">
                    {conversationState.error}
                  </p>
                )}
                
                {!conversationState.hasPermission && !conversationState.error && (
                  <p className="text-gray-400 text-sm max-w-md mx-auto lg:mx-0">
                    🎤 Microphone access required for voice conversation
                  </p>
                )}
              </div>
            </div>

            {/* Avatar */}
            <div className="flex justify-center">
              <LydiaAvatar 
                mouthOpen={mouthOpen} 
                size={350}
                className="lg:scale-110"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What is Lydia Section */}
      <section className="py-20 relative">
        <div className="section-container">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold matrix-text">
              What is Lydia?
            </h2>
            <div className="glass-card text-lg leading-relaxed space-y-4">
              <p>
                Lydia AI is more than just a meme coin – she's a character-driven AI concierge born from the Matrix itself. 
                As your guide through the chaotic world of Solana meme coins, Lydia combines cutting-edge AI technology 
                with the authentic culture of crypto communities.
              </p>
              <p>
                Whether you're a seasoned degen or new to the space, Lydia provides real-time insights, community access, 
                and a voice that understands the pulse of the market. She's not just code – she's your digital companion 
                in the ever-evolving landscape of decentralized finance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Utility Section */}
      <section className="py-20 relative">
        <div className="section-container">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold matrix-text text-center mb-16">
              Utility
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="glass-card text-center space-y-4">
                <div className="text-3xl mb-4">🏛️</div>
                <h3 className="text-xl font-semibold matrix-text">Community Access</h3>
                <p className="text-gray-300">
                  Holding $LYDIA shows you're part of the Lydia AI community. 
                  Access exclusive channels, discussions, and early announcements.
                </p>
              </div>
              
              <div className="glass-card text-center space-y-4">
                <div className="text-3xl mb-4">⚡</div>
                <h3 className="text-xl font-semibold matrix-text">Priority in Chat</h3>
                <p className="text-gray-300">
                  Token holders get early or priority access when speaking with Lydia. 
                  Skip the queue and get faster responses.
                </p>
              </div>
              
              <div className="glass-card text-center space-y-4">
                <div className="text-3xl mb-4">📡</div>
                <h3 className="text-xl font-semibold matrix-text">Early Updates</h3>
                <p className="text-gray-300">
                  Holders receive first access to project news, exclusive memes, 
                  and future features before the general public.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap Section */}
      <section className="py-20 relative">
        <div className="section-container">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold matrix-text text-center mb-16">
              Roadmap
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold matrix-text">Phase 1</h3>
                  <span className="text-sm bg-matrix-green/20 text-matrix-green px-2 py-1 rounded">Foundation</span>
                </div>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• Token launch</li>
                  <li>• Website live</li>
                  <li>• Lydia voice demo</li>
                </ul>
              </div>
              
              <div className="glass-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold matrix-text">Phase 2</h3>
                  <span className="text-sm bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">Engagement</span>
                </div>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• Token-holder priority chat</li>
                  <li>• Community content</li>
                  <li>• Social integrations</li>
                </ul>
              </div>
              
              <div className="glass-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold matrix-text">Phase 3</h3>
                  <span className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">Expansion</span>
                </div>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• Optional NFT drops</li>
                  <li>• Extra features</li>
                  <li>• Community governance</li>
                </ul>
              </div>
              
              <div className="glass-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold matrix-text">Phase 4</h3>
                  <span className="text-sm bg-blue-500/20 text-blue-400 px-2 py-1 rounded">Ecosystem</span>
                </div>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• Partnerships</li>
                  <li>• Live events</li>
                  <li>• Platform integrations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative">
        <div className="section-container">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold matrix-text">
              Ready to Enter the Matrix?
            </h2>
            <p className="text-xl text-gray-300">
              Join the community and discover what makes Lydia AI different.
            </p>
            <button
              onClick={conversationState.isConnected ? stopConversation : handleTalkToLydia}
              disabled={conversationState.isConnecting}
              className="glow-button text-xl"
            >
              {conversationState.isConnected ? "🔇 End Conversation" : "▶️ Talk to Lydia"}
            </button>
          </div>
        </div>
      </section>

      {/* Social Links */}
      <section className="py-12 border-t border-white/10">
        <div className="section-container">
          <div className="max-w-2xl mx-auto">
            <div className="glass-card">
              <h3 className="text-xl font-semibold matrix-text text-center mb-6">Connect</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl mb-2">🌐</div>
                  <p className="text-sm text-gray-400">Website</p>
                  <p className="text-sm matrix-text">yourdomain.com</p>
                </div>
                <div>
                  <div className="text-2xl mb-2">𝕏</div>
                  <p className="text-sm text-gray-400">X/Twitter</p>
                  <p className="text-sm matrix-text">@lydiaai_onsol</p>
                </div>
                <div>
                  <div className="text-2xl mb-2">💬</div>
                  <p className="text-sm text-gray-400">Community</p>
                  <p className="text-sm matrix-text">invite-link</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10">
        <div className="section-container">
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-400">
              © {currentYear} Lydia AI • Not financial advice • Be safe with wallets & private keys.
            </p>
            <p className="text-xs text-gray-500">
              Built with Matrix-level precision ⚡
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}