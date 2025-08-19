import type { NextApiRequest, NextApiResponse } from 'next'

interface TokenResponse {
  token?: string
  error?: string
}

/**
 * ElevenLabs WebRTC Token API Endpoint
 * 
 * This endpoint mints short-lived WebRTC tokens for private ElevenLabs agents.
 * For public agents, no token is required and this endpoint returns empty.
 * 
 * Environment Variables Required:
 * - ELEVENLABS_API_KEY: Your ElevenLabs API key (optional for public agents)
 * 
 * Usage:
 * GET /api/elevenlabs/token?agentId=YOUR_AGENT_ID
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TokenResponse>
) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { agentId } = req.query

  if (!agentId || typeof agentId !== 'string') {
    return res.status(400).json({ error: 'Agent ID is required' })
  }

  // Check if API key is configured
  const apiKey = process.env.ELEVENLABS_API_KEY

  if (!apiKey) {
    console.log('⚠️ ElevenLabs API key not configured, returning empty token (public agent mode)')
    return res.status(200).json({})
  }

  try {
    // Request a conversation token from ElevenLabs
    const tokenResponse = await fetch('https://api.elevenlabs.io/v1/convai/conversation/token', {
      method: 'GET',
      headers: { 'xi-api-key': apiKey },
    })

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text()
      console.error('❌ ElevenLabs token request failed:', tokenResponse.status, errorText)
      
      // For non-critical errors, return empty to allow public agent fallback
      if (tokenResponse.status === 404 || tokenResponse.status === 403) {
        console.log('🔄 Agent might be public, returning empty token')
        return res.status(200).json({})
      }
      
      return res.status(tokenResponse.status).json({ 
        error: `ElevenLabs API error: ${errorText}` 
      })
    }

    const tokenData = await tokenResponse.json()
    
    if (!tokenData.token) {
      console.error('❌ No signed URL in ElevenLabs response:', tokenData)
      return res.status(200).json({}) // Fallback to empty
    }

    // Extract token from signed URL
    // The signed URL contains the WebRTC token
    const token = tokenData.token

    console.log('✅ ElevenLabs token generated successfully for agent:', agentId)
    
    return res.status(200).json({ token })
    
  } catch (error) {
    console.error('❌ Error generating ElevenLabs token:', error)
    
    // For network or other errors, return empty to allow fallback
    return res.status(200).json({})
  }
}

/**
 * Configuration for this API route
 */
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
}