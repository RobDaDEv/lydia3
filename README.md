# 🤖 Lydia AI - Matrix-Born Meme Coin Concierge

> A production-ready Next.js 14 website featuring real-time AI voice conversations with animated avatar, Matrix-style background, and ElevenLabs WebRTC integration.

![Lydia AI](https://img.shields.io/badge/Lydia-AI-00ff9c?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🎭 Core Features
- **Real-time voice conversations** with ElevenLabs Conversational AI (WebRTC)
- **Animated Matrix background** with performant Canvas rendering
- **Interactive AI avatar** with blinking, lip-sync, and mouth animation
- **Web Audio API integration** for real-time audio analysis
- **Responsive design** optimized for all devices
- **Accessibility features** with proper ARIA labels and focus management

### 🎨 Visual Features
- Matrix-style green code rain animation
- Glowing neon SVG avatar with neural network patterns
- Smooth animations and transitions
- Glass-morphism UI components
- Custom Matrix-themed color palette

### 🔧 Technical Features
- **Next.js 14** with App Router and TypeScript
- **Server-side API routes** for ElevenLabs token management
- **Fallback demo mode** using browser Speech Synthesis
- **Production-ready deployment** configuration
- **SEO optimized** with proper meta tags and OG images

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- ElevenLabs account (optional - demo mode works without)

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Install ElevenLabs client (optional):**
   ```bash
   npm install elevenlabs@latest
   ```
   *Note: The site works in demo mode without this package*

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```

3. **Configure your ElevenLabs agent (optional):**
   ```bash
   # Edit .env.local
   NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_agent_id
   ELEVENLABS_API_KEY=your_api_key  # Only for private agents
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🤖 ElevenLabs Setup

### Creating Your Agent

1. **Sign up at [ElevenLabs](https://elevenlabs.io)**
2. **Create a Conversational Agent:**
   - Go to your ElevenLabs dashboard
   - Navigate to "Conversational AI"
   - Create a new agent with custom personality
   - Choose voice and conversation settings

3. **Configure Agent Types:**

   **Public Agent (Recommended for demo):**
   - Set agent as "Public" in ElevenLabs dashboard
   - Only requires `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`
   - No API key needed

   **Private Agent:**
   - Requires both `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` and `ELEVENLABS_API_KEY`
   - More secure, better for production
   - Get API key from: https://elevenlabs.io/app/settings/api-keys

### Token Management

The `/api/elevenlabs/token` endpoint:
- **Automatically handles** token generation for private agents
- **Gracefully falls back** to public mode if no API key provided
- **Safely fails** to demo mode if ElevenLabs is unavailable

## 📁 Project Structure

```
lydia-ai-website/
├── app/
│   ├── globals.css          # Global styles with Matrix theme
│   ├── layout.tsx           # Root layout with SEO metadata
│   └── page.tsx            # Main landing page with conversation logic
├── components/
│   ├── LydiaAvatar.tsx     # Animated SVG avatar with lip-sync
│   └── MatrixCanvas.tsx    # Performant Matrix background animation
├── lib/
│   └── audio/
│       └── lipsync.ts      # Web Audio API analysis utilities
├── pages/
│   └── api/
│       └── elevenlabs/
│           └── token.ts    # Server route for WebRTC token generation
├── public/                 # Static assets (favicon, images)
├── .env.example           # Environment variables template
└── README.md             # This file
```

## 🎮 How It Works

### Voice Conversation Flow

1. **User clicks "Talk to Lydia"**
2. **Microphone permission requested** via `getUserMedia()`
3. **ElevenLabs integration attempts:**
   - If `ELEVENLABS_AGENT_ID` configured → WebRTC session
   - If agent private → fetch token from `/api/elevenlabs/token`
   - Connect microphone stream and receive audio stream
4. **Audio analysis starts:**
   - Web Audio API `AnalyserNode` processes audio frequencies
   - Real-time mouth openness calculation (0-1 scale)
   - Avatar mouth animation updates at 60fps
5. **Fallback to demo** if ElevenLabs unavailable

### Audio Processing

```typescript
// Lipsync analysis pipeline
AudioContext → AnalyserNode → FrequencyData → MouthOpenness → Avatar
```

- **Frequency range:** 200-2000Hz (human speech)
- **Smoothing:** Configurable time constant for natural movement
- **Performance:** Optimized 60fps animation loop

## 🎨 Customization

### Avatar Styling
```typescript
// components/LydiaAvatar.tsx
<LydiaAvatar 
  mouthOpen={0.5}        // 0-1 mouth openness
  size={300}             // Avatar size in pixels
  className="custom-class"
/>
```

### Matrix Background
```typescript
// components/MatrixCanvas.tsx - Customizable parameters
const matrixChars = '...' // Character set for rain
const columnWidth = 14    // Spacing between columns
const dropSpeed = 1-3     // Animation speed range
```

### Content Updates
All content is easily customizable in `app/page.tsx`:
- Hero section text and CTA
- Feature descriptions
- Roadmap phases
- Social links
- Footer content

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub/GitLab**
2. **Connect to Vercel:**
   - Import your repository
   - Add environment variables in dashboard
   - Deploy with one click

3. **Environment variables in Vercel:**
   ```
   NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_agent_id
   ELEVENLABS_API_KEY=your_api_key
   ```

### Other Platforms

**Netlify:**
```bash
npm run build
# Upload dist folder
```

**Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🌐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | No* | ElevenLabs agent ID for voice conversations |
| `ELEVENLABS_API_KEY` | No | API key for private agents only |
| `NEXT_PUBLIC_SITE_URL` | No | Base URL for SEO (auto-detected in production) |

*Demo mode works without any configuration

## 🔧 API Endpoints

### `GET /api/elevenlabs/token`
Generates WebRTC tokens for private ElevenLabs agents.

**Parameters:**
- `agentId` (string): ElevenLabs agent identifier

**Response:**
```json
{
  "token": "webrtc_token_string"
}
```

**Error handling:**
- Missing API key → Returns empty object (allows public agent fallback)
- Invalid agent → Returns empty object (graceful degradation)
- Network error → Returns empty object (demo mode fallback)

## 🎯 Performance

### Lighthouse Scores (Target)
- **Performance:** ≥90
- **Accessibility:** ≥90
- **Best Practices:** ≥90
- **SEO:** ≥90

### Optimization Features
- Canvas animation with `requestAnimationFrame`
- Efficient audio processing with Web Audio API
- Lazy loading for ElevenLabs client
- Responsive images and fonts
- Minimal JavaScript bundles

## 🛠️ Development

### Available Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Code Style
- **TypeScript** with strict mode
- **ESLint** with Next.js configuration
- **Tailwind CSS** for styling
- **Component-based architecture**

## 🐛 Troubleshooting

### Common Issues

**Microphone not working:**
- Check browser permissions
- Ensure HTTPS in production
- Verify getUserMedia support

**Avatar not animating:**
- Check console for audio context errors
- Verify audio element is playing
- Test with demo mode first

**ElevenLabs connection failed:**
- Verify agent ID is correct
- Check API key for private agents
- Test with public agent first

**Matrix background stuttering:**
- Check browser performance
- Reduce canvas size in component
- Disable background on low-end devices

### Debug Mode
```javascript
// Enable debug logging
localStorage.setItem('lydia-debug', 'true')
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **ElevenLabs** for conversational AI technology
- **Next.js team** for the amazing framework
- **Tailwind CSS** for utility-first styling
- **Matrix** for the visual inspiration

---

**Built with ⚡ by the Lydia AI team**

Need help? [Create an issue](../../issues) or reach out on [Twitter](https://twitter.com/lydiaai_onsol)