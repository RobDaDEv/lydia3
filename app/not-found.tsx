import Link from 'next/link'
import MatrixCanvas from '@/components/MatrixCanvas'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-matrix-darker text-white flex items-center justify-center">
      <MatrixCanvas />
      
      <div className="relative z-10 text-center space-y-8 px-4">
        <div className="space-y-4">
          <h1 className="text-8xl md:text-9xl font-bold matrix-text">
            404
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold">
            Page Not Found
          </h2>
          <p className="text-lg text-gray-300 max-w-md mx-auto">
            Looks like you've wandered outside the Matrix. 
            Even Lydia can't find this page.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link 
            href="/"
            className="inline-block glow-button text-lg"
          >
            ← Return to Matrix
          </Link>
          
          <div className="flex justify-center space-x-4 text-sm text-gray-400">
            <span>Error Code: 404</span>
            <span>•</span>
            <span>Status: Page Not Found</span>
          </div>
        </div>
        
        {/* ASCII Art */}
        <div className="text-xs text-matrix-green font-mono opacity-50 max-w-lg mx-auto">
          <pre>{`
    ╔═══════════════════════════════╗
    ║  SYSTEM ERROR: PAGE NOT FOUND ║
    ║                               ║
    ║  > Searching Matrix...        ║
    ║  > Location: UNKNOWN          ║
    ║  > Recommendation: GO BACK    ║
    ╚═══════════════════════════════╝
          `}</pre>
        </div>
      </div>
    </div>
  )
}