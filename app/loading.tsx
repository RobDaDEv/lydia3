import MatrixCanvas from '@/components/MatrixCanvas'

export default function Loading() {
  return (
    <div className="min-h-screen bg-matrix-darker text-white flex items-center justify-center">
      <MatrixCanvas />
      
      <div className="relative z-10 text-center space-y-6">
        <div className="animate-spin w-12 h-12 border-2 border-matrix-green border-t-transparent rounded-full mx-auto"></div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold matrix-text">
            Entering the Matrix...
          </h2>
          <p className="text-gray-400">
            Initializing Lydia AI systems
          </p>
        </div>
        
        <div className="text-xs text-matrix-green font-mono opacity-50">
          <pre>{`
> Loading neural networks...
> Establishing connection...
> Preparing voice synthesis...
          `}</pre>
        </div>
      </div>
    </div>
  )
}