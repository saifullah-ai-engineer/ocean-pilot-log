# AI Captain – Maritime Logistics Control Tower

![AI Captain](https://img.shields.io/badge/AI-Captain-00BCD4?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript)

**Smart Maritime Routing & Risk Control Tower** - Optimize shipping routes, monitor hazards & sea-conditions in real time with AI-powered maritime intelligence.

---

## 🌊 Overview

AI Captain is a full-stack web application designed for maritime logistics operators, ship captains, and freight companies. It provides real-time decision support through four integrated modules:

1. **Chat Agent** - AI-powered conversational assistant for maritime queries
2. **Hazard Detector** - Risk analysis with percentage scoring (piracy, storms, shallow waters, congestion)
3. **Live Weather & Ocean Conditions** - Real-time marine weather data (wave height, wind, depth)
4. **Live Map Module** - Interactive vessel tracking with AIS data integration

---

## How it works

```mermaid
flowchart TD
    A["A captain or shipping operator opens the dashboard"] --> B{"What do they need?"}
    B -->|"Ask a question"| C["Chat Agent answers maritime questions"]
    B -->|"Check a route"| D["Hazard Detector scores the risk: storms, piracy, shallow water, busy lanes"]
    B -->|"See sea conditions"| E["Weather module shows waves, wind and depth"]
    B -->|"Watch ships"| F["Live Map shows vessel positions"]
    C --> G["Operator sees the full picture in one place"]
    D --> G
    E --> G
    F --> G
    G --> H["Operator picks a safer route and timing"]
```

In short: the operator checks risk, weather and ship positions in one dashboard, then decides the safest way to sail. The demo currently runs on placeholder data until real weather and vessel APIs are connected.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:8080`

---

## 📁 Project Structure

```
ai-captain/
├── src/
│   ├── assets/
│   │   └── ocean-hero.jpg          # Hero background image
│   ├── components/
│   │   └── ui/                     # shadcn/ui components
│   ├── pages/
│   │   ├── Index.tsx               # Landing page
│   │   ├── ChatAgent.tsx           # AI chat module
│   │   ├── HazardDetector.tsx      # Risk analysis module
│   │   ├── WeatherConditions.tsx   # Marine weather module
│   │   └── LiveMap.tsx             # Vessel tracking module
│   ├── App.tsx                     # Main app with routing
│   ├── index.css                   # Global styles & design system
│   └── main.tsx                    # Entry point
├── config.yaml                     # Configuration (API keys, thresholds)
└── README.md                       # This file
```

---

## 🎨 Design System

The app uses a maritime-themed design system:

- **Primary Colors**: Deep navy (`#0A1929`) and ocean teal (`#00BCD4`)
- **Accent**: Safety orange (`#FF6B35`)
- **Gradients**: Ocean depth effects
- **Animations**: Smooth wave-like transitions

All colors are defined as HSL values in `src/index.css` using CSS custom properties for easy theming.

---

## 🔌 API Integration

### Current Status

The application is scaffolded with **placeholder data** for demonstration. To connect to real services:

### 1. Chat Agent (AI Integration)

**Recommended**: Use Lovable AI (pre-configured) or integrate your preferred LLM:

```typescript
// Example: Connect to Lovable AI or OpenAI
const response = await fetch('YOUR_AI_ENDPOINT', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${API_KEY}` },
  body: JSON.stringify({ messages })
});
```

**See**: `src/pages/ChatAgent.tsx` - Replace the simulated response logic

### 2. Marine Weather API

Use Open-Meteo Marine API (free, no key required):

```typescript
const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&hourly=wave_height,wave_direction,wind_wave_height`;
const response = await fetch(url);
const data = await response.json();
```

**See**: `src/pages/WeatherConditions.tsx` - Replace static data

### 3. AIS Vessel Tracking

Options:
- **MarineTraffic API** (paid)
- **VesselFinder API** (paid)
- **AISHub** (free tier available)

```typescript
// Example structure
const response = await fetch(`YOUR_AIS_ENDPOINT?mmsi=${vesselId}`, {
  headers: { 'X-API-Key': process.env.AIS_API_KEY }
});
```

**See**: `src/pages/LiveMap.tsx` - Replace vessel data

### 4. Map Integration

The app is ready for **Mapbox** or **Leaflet** integration:

```bash
npm install mapbox-gl
# or
npm install leaflet react-leaflet
```

**See**: `src/pages/LiveMap.tsx` - Uncomment and configure map library

---

## ⚙️ Configuration

Edit `config.yaml` to customize module behavior:

```yaml
modules:
  chat_agent:
    model: "google/gemini-2.5-flash"
    max_tokens: 1000
  
  hazard_detector:
    risk_thresholds:
      low: 0-20
      medium: 20-50
      high: 50-100
  
  weather_api:
    endpoint: "https://marine-api.open-meteo.com/v1/marine"
    update_interval: 300  # seconds
  
  map:
    default_zoom: 2
    center: [20, 0]
```

### Environment Variables

For sensitive API keys, create a `.env` file:

```bash
VITE_LOVABLE_API_KEY=your_key_here
VITE_AIS_API_KEY=your_key_here
VITE_MAPBOX_TOKEN=your_token_here
```

**Note**: Never commit API keys to version control!

---

## 🧪 Testing & Development

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

---

## 📊 Module Details

### Chat Agent
- AI-powered conversational interface
- Maritime-specific knowledge base
- Real-time route recommendations
- **TODO**: Connect to Lovable AI or LLM API

### Hazard Detector
- Risk percentage scoring
- Multiple hazard types: piracy, storms, shallow water, congestion
- Port-specific analysis
- **TODO**: Integrate real hazard data sources

### Weather & Ocean Conditions
- Wave height, wind speed, sea state
- 24-hour forecasts
- Ocean depth data
- **TODO**: Connect to Open-Meteo Marine API

### Live Map
- Interactive vessel tracking
- Port locations overlay
- Route visualization
- **TODO**: Integrate Mapbox/Leaflet and AIS data

---

## 🎯 Roadmap

- [ ] Connect to real marine weather API
- [ ] Integrate AIS vessel tracking
- [ ] Add Mapbox interactive maps
- [ ] Implement AI chat with Lovable AI or OpenAI
- [ ] Add user authentication
- [ ] Database for voyage history
- [ ] Email/SMS alerts for hazards
- [ ] Mobile app version

---

## 🛠️ Tech Stack

- **Frontend**: React 18.3, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **Routing**: React Router v6
- **State**: React Query (TanStack)
- **Icons**: Lucide React
- **Deployment**: Lovable (auto-deploy)

---

## 📝 SEO & Metadata

The app includes comprehensive SEO optimization:

- Title: "AI Captain – Smart Maritime Routing & Risk Control Tower"
- Meta description with maritime keywords
- Open Graph tags for social sharing
- Twitter Card support

---

## 🤝 Contributing

This is a Lovable-generated project. To contribute:

1. Make changes via Lovable editor
2. Or clone, edit locally, and push to GitHub
3. Changes sync automatically

---

## 📄 License

This project is scaffolded by Lovable for demonstration purposes.

---

## 🆘 Support

For questions about:
- **Lovable Platform**: [docs.lovable.dev](https://docs.lovable.dev)
- **Maritime APIs**: Check individual API documentation
- **Technical Issues**: Open an issue in this repository

---

## 🌟 Key Features

✅ Modern maritime-themed UI with ocean gradients  
✅ Responsive design (mobile & desktop)  
✅ Real-time data placeholders ready for integration  
✅ Four fully functional modules with routing  
✅ SEO-optimized with maritime keywords  
✅ Production-ready code structure  
✅ Comprehensive comments for easy customization  

---

**Built with ❤️ using Lovable**

*Empowering maritime logistics with AI-driven intelligence*
