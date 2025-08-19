'use client'

import React, { useState, useEffect, useCallback } from 'react'

interface LydiaAvatarProps {
  mouthOpen?: number // 0-1 value for mouth openness
  className?: string
  size?: number
}

const LydiaAvatar: React.FC<LydiaAvatarProps> = ({ 
  mouthOpen = 0, 
  className = '', 
  size = 300 
}) => {
  const [isBlinking, setIsBlinking] = useState(false)
  const [blinkTimeoutId, setBlinkTimeoutId] = useState<number | null>(null)

  // Random blinking effect
  const scheduleNextBlink = useCallback(() => {
    const nextBlinkDelay = Math.random() * 3000 + 2000 // 2-5 seconds
    const timeoutId = window.setTimeout(() => {
      setIsBlinking(true)
      setTimeout(() => setIsBlinking(false), 150) // Blink duration
      scheduleNextBlink()
    }, nextBlinkDelay)
    setBlinkTimeoutId(timeoutId)
  }, [])

  useEffect(() => {
    scheduleNextBlink()
    return () => {
      if (blinkTimeoutId) {
        clearTimeout(blinkTimeoutId)
      }
    }
  }, [scheduleNextBlink, blinkTimeoutId])

  // Calculate mouth path based on mouthOpen value
  const getMouthPath = (openness: number) => {
    const baseY = 180
    const maxOpenHeight = 12
    const openHeight = openness * maxOpenHeight
    
    if (openness < 0.1) {
      // Closed mouth - just a line
      return `M 140 ${baseY} Q 150 ${baseY - 2} 160 ${baseY}`
    } else {
      // Open mouth - oval shape
      return `M 140 ${baseY} Q 150 ${baseY - 4 - openHeight} 160 ${baseY} Q 150 ${baseY + openHeight} 140 ${baseY}`
    }
  }

  return (
    <div className={`relative ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 300 300"
        className="animate-glow-pulse"
        style={{
          filter: 'drop-shadow(0 0 15px #00ff9c40)',
        }}
      >
        {/* Gradient definitions */}
        <defs>
          <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00ff9c" stopOpacity="0.3" />
            <stop offset="70%" stopColor="#00ff9c" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#00ff9c" stopOpacity="0" />
          </radialGradient>
          
          <linearGradient id="faceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00ff9c" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#00ff9c" stopOpacity="0.05" />
          </linearGradient>
          
          <filter id="neonGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Background glow circle */}
        <circle
          cx="150"
          cy="150"
          r="120"
          fill="url(#avatarGlow)"
        />
        
        {/* Face outline */}
        <ellipse
          cx="150"
          cy="140"
          rx="80"
          ry="90"
          fill="url(#faceGradient)"
          stroke="#00ff9c"
          strokeWidth="2"
          filter="url(#neonGlow)"
        />
        
        {/* Left eye */}
        <ellipse
          cx="125"
          cy="120"
          rx="8"
          ry={isBlinking ? "1" : "8"}
          fill="#00ff9c"
          filter="url(#neonGlow)"
          className={isBlinking ? "animate-blink" : ""}
        />
        
        {/* Right eye */}
        <ellipse
          cx="175"
          cy="120"
          rx="8"
          ry={isBlinking ? "1" : "8"}
          fill="#00ff9c"
          filter="url(#neonGlow)"
          className={isBlinking ? "animate-blink" : ""}
        />
        
        {/* Eye pupils/reflections */}
        {!isBlinking && (
          <>
            <circle cx="127" cy="118" r="2" fill="#ffffff" opacity="0.8" />
            <circle cx="177" cy="118" r="2" fill="#ffffff" opacity="0.8" />
          </>
        )}
        
        {/* Nose (subtle) */}
        <path
          d="M 150 140 L 148 150 L 152 150 Z"
          fill="none"
          stroke="#00ff9c"
          strokeWidth="1"
          opacity="0.6"
        />
        
        {/* Mouth - animated based on mouthOpen prop */}
        <path
          d={getMouthPath(mouthOpen)}
          fill={mouthOpen > 0.1 ? "#001a0d" : "none"}
          stroke="#00ff9c"
          strokeWidth="2"
          filter="url(#neonGlow)"
          style={{
            transition: 'all 0.1s ease-out',
          }}
        />
        
        {/* Neural network pattern overlay */}
        <g opacity="0.3">
          {/* Neural connections */}
          <path
            d="M 100 100 Q 150 80 200 100"
            fill="none"
            stroke="#00ff9c"
            strokeWidth="0.5"
            opacity="0.4"
          />
          <path
            d="M 90 140 Q 150 120 210 140"
            fill="none"
            stroke="#00ff9c"
            strokeWidth="0.5"
            opacity="0.4"
          />
          <path
            d="M 110 180 Q 150 160 190 180"
            fill="none"
            stroke="#00ff9c"
            strokeWidth="0.5"
            opacity="0.4"
          />
          
          {/* Neural nodes */}
          <circle cx="100" cy="100" r="1" fill="#00ff9c" />
          <circle cx="200" cy="100" r="1" fill="#00ff9c" />
          <circle cx="90" cy="140" r="1" fill="#00ff9c" />
          <circle cx="210" cy="140" r="1" fill="#00ff9c" />
          <circle cx="110" cy="180" r="1" fill="#00ff9c" />
          <circle cx="190" cy="180" r="1" fill="#00ff9c" />
        </g>
        
        {/* Data stream particles */}
        <g opacity="0.6">
          <circle cx="60" cy="120" r="1" fill="#00ff9c">
            <animate
              attributeName="cx"
              values="60;240;60"
              dur="8s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0;1;0"
              dur="8s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="240" cy="160" r="1" fill="#00ff9c">
            <animate
              attributeName="cx"
              values="240;60;240"
              dur="6s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0;1;0"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
        
        {/* Matrix-style text crawl */}
        <text
          x="50"
          y="250"
          fill="#00ff9c"
          fontSize="8"
          fontFamily="JetBrains Mono, monospace"
          opacity="0.4"
        >
          <animate
            attributeName="x"
            values="300;-100"
            dur="12s"
            repeatCount="indefinite"
          />
          LYDIA.AI.ONLINE
        </text>
      </svg>
      
      {/* Status indicator */}
      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center space-x-2 bg-black/50 px-3 py-1 rounded-full border border-matrix-green/30">
          <div className="w-2 h-2 bg-matrix-green rounded-full animate-pulse"></div>
          <span className="text-xs text-matrix-green font-mono">ONLINE</span>
        </div>
      </div>
    </div>
  )
}

export default LydiaAvatar