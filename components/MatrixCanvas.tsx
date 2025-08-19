'use client'

import React, { useEffect, useRef, useCallback } from 'react'

interface MatrixCanvasProps {
  className?: string
}

interface Drop {
  x: number
  y: number
  speed: number
  length: number
  opacity: number
}

const MatrixCanvas: React.FC<MatrixCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const dropsRef = useRef<Drop[]>([])
  const lastTimeRef = useRef<number>(0)

  // Matrix characters (mix of katakana, numbers, and symbols)
  const matrixChars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()_+-=[]{}|;:,.<>?'

  const initializeDrops = useCallback((canvas: HTMLCanvasElement) => {
    const columns = Math.floor(canvas.width / 14) // Adjust column width
    dropsRef.current = []
    
    for (let i = 0; i < columns; i++) {
      dropsRef.current.push({
        x: i * 14,
        y: Math.random() * -canvas.height,
        speed: Math.random() * 2 + 1, // Random speed between 1-3
        length: Math.random() * 20 + 10, // Trail length
        opacity: Math.random() * 0.5 + 0.3, // Random opacity
      })
    }
  }, [])

  const drawMatrix = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, deltaTime: number) => {
    // Create trailing effect
    ctx.fillStyle = 'rgba(1, 4, 9, 0.05)' // Very transparent dark overlay
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    ctx.font = '12px JetBrains Mono, monospace'
    
    dropsRef.current.forEach(drop => {
      // Draw the trail
      for (let i = 0; i < drop.length; i++) {
        const charY = drop.y - (i * 14)
        if (charY > -14 && charY < canvas.height + 14) {
          const alpha = (drop.opacity * (1 - i / drop.length)).toFixed(2)
          
          // Brightest character at the front
          if (i === 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
          } else if (i < 3) {
            ctx.fillStyle = `rgba(0, 255, 156, ${alpha})`
          } else {
            ctx.fillStyle = `rgba(0, 200, 120, ${alpha})`
          }
          
          const char = matrixChars[Math.floor(Math.random() * matrixChars.length)]
          ctx.fillText(char, drop.x, charY)
        }
      }
      
      // Update drop position
      drop.y += drop.speed * deltaTime * 0.1
      
      // Reset drop when it goes off screen
      if (drop.y > canvas.height + drop.length * 14) {
        drop.y = Math.random() * -200 - 100
        drop.speed = Math.random() * 2 + 1
        drop.opacity = Math.random() * 0.5 + 0.3
      }
    })
  }, [])

  const animate = useCallback((currentTime: number) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    
    if (!canvas || !ctx) return
    
    const deltaTime = currentTime - lastTimeRef.current
    lastTimeRef.current = currentTime
    
    drawMatrix(ctx, canvas, deltaTime)
    animationRef.current = requestAnimationFrame(animate)
  }, [drawMatrix])

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
    }
    
    canvas.style.width = rect.width + 'px'
    canvas.style.height = rect.height + 'px'
    
    initializeDrops(canvas)
  }, [initializeDrops])

  useEffect(() => {
    handleResize()
    
    const resizeObserver = new ResizeObserver(handleResize)
    const canvas = canvasRef.current
    
    if (canvas) {
      resizeObserver.observe(canvas)
    }
    
    animationRef.current = requestAnimationFrame(animate)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      resizeObserver.disconnect()
    }
  }, [animate, handleResize])

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none ${className}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
      }}
      aria-hidden="true"
    />
  )
}

export default MatrixCanvas