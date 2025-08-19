'use client'

import { useEffect } from 'react'
import MatrixCanvas from '@/components/MatrixCanvas'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-matrix-darker text-white flex items-center justify-center">
      <MatrixCanvas />
      
      <div className="relative z-10 text-center space-y-8 px-4">
        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-bold text-red-400">
            ERROR
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold">
            System Malfunction
          </h2>
          <p className="text-lg text-gray-300 max-w-md mx-auto">
            The Matrix has encountered an unexpected error. 
            Lydia is working to resolve this issue.
          </p>
        </div>
        
        <div className="space-y-4">
          <button 
            onClick={reset}
            className="glow-button text-lg"
          >
            🔄 Reset Matrix
          </button>
          
          <div className="text-xs text-gray-400 space-y-1">
            <p>Error Details:</p>
            <p className="font-mono text-red-300 break-all max-w-lg mx-auto">
              {error.message}
            </p>
          </div>
        </div>
        
        {/* ASCII Art */}
        <div className="text-xs text-red-400 font-mono opacity-50 max-w-lg mx-auto">
          <pre>{`
    ╔═══════════════════════════════╗
    ║     CRITICAL SYSTEM ERROR     ║
    ║                               ║
    ║  > Matrix connection lost     ║
    ║  > Attempting auto-recovery   ║
    ║  > Please try again           ║
    ╚═══════════════════════════════╝
          `}</pre>
        </div>
      </div>
    </div>
  )
}