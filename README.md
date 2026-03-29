[한국어](README_KO.md)

# Smart Fuel Finder

> Find the truly cheapest gas station -- considering fuel cost, travel cost, and time cost.

![React Native](https://img.shields.io/badge/React_Native-0.83-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-55-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-764ABC)
![Jest](https://img.shields.io/badge/Jest-83_tests-C21325?logo=jest&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## The Problem

Existing gas price apps only compare **price per liter**. But the cheapest station 10 km away may actually cost you more when you factor in travel fuel and the time to get there.

## Key Concept: Real Total Cost

```
Total = Price x (Amount + Distance / Mileage) + (Distance / Speed) x TimeValue
```

| Component | Formula | Example |
|-----------|---------|---------|
| Fuel Cost | Price x Amount | 1,742 x 40 = 69,680 |
| Travel Fuel Cost | Price x (Round-trip Distance / Mileage) | 1,742 x (7.6 / 12) = +552 |
| Time Cost | (Round-trip Time) x TimeValue | (0.253h) x 15,000 = +4,400 |
| **Real Total Cost** | | **74,632 KRW** |

The station with the lowest unit price is not always the best deal.

## Screenshots

| Main Screen | Map View |
|:-----------:|:--------:|
| <img src="docs/gas_01.png" alt="Main Screen" width="400"> | <img src="docs/gas_02.png" alt="Map View" width="400"> |

| Price Trend | Settings |
|:-----------:|:--------:|
| <img src="docs/gas_03.png" alt="Price Trend" width="400"> | <img src="docs/gas_04.png" alt="Settings" width="400"> |

## Features

- **Real Cost Ranking** -- Stations ranked by total real cost, not just unit price
- **Cost Breakdown** -- See fuel cost, travel fuel cost, and time cost separately
- **Customizable Settings** -- Mileage, fuel amount, time value, average speed, search radius
- **Sort Toggle** -- Switch between real-cost ranking and price-only ranking
- **Map View** -- Color-coded markers (green/yellow/red) by cost tier
- **Price Trend** -- 7-day and 30-day price trend charts with refuel timing advice
- **Dark Mode** -- Full dark theme support
- **Offline Cache** -- Last fetched data available offline

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React Native 0.83 + Expo 55 |
| Language | TypeScript 5.9 |
| State Management | Zustand |
| Navigation | React Navigation (Bottom Tabs + Native Stack) |
| HTTP Client | Axios |
| Location | expo-location |
| Testing | Jest + React Native Testing Library |
| Lint | ESLint + Prettier |
| Map (Web) | OpenStreetMap + Leaflet |

## Architecture: Harness Engineering

The project follows a **Harness Engineering** pattern that enables provider-swappable, config-driven development:

```
Contracts (Interfaces)  -->  Providers (Implementations)  -->  DI Container  -->  Config
```

1. **Contracts** (`src/contracts/`) -- Abstract interfaces (`IFuelDataProvider`, `IMapProvider`, `ICostCalculator`, `ITrendAnalyzer`)
2. **Providers** (`src/providers/`) -- Swappable implementations (Mock, Opinet, Kakao)
3. **DI Container** (`src/di/container.ts`) -- Factory that selects provider based on config
4. **Config** (`config/app.config.ts`) -- Change `fuelProvider: 'mock' | 'opinet'` or `mapProvider: 'mock' | 'kakao'` to switch

This allows development with mock data (no API keys needed) and seamless switching to real APIs.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
git clone https://github.com/daehyub71/smart-fuel-finder.git
cd smart-fuel-finder
npm install
```

### Environment Setup

```bash
cp .env.example .env
# Edit .env with your API keys (optional -- mock mode works without them)
```

### Run

```bash
# Web (recommended for development)
npm run dev:web

# Expo development server (mobile)
npm start
```

## API Keys

| API | Purpose | Cost |
|-----|---------|------|
| [Opinet](https://www.opinet.co.kr/) | Gas station price data | Free |
| [Kakao Mobility](https://developers.kakao.com/) | Route distance & duration | Free tier |

API keys are optional for development -- the app runs in mock mode by default.

## Testing

```bash
# Run all tests (83 tests)
npm test

# Run full validation pipeline (lint + typecheck + tests)
npm run validate

# Run specific test suites
npm run test:contracts     # Contract tests
npm run test:core          # Core logic unit tests
npm run test:providers     # Provider tests
npm run test:components    # Component tests
npm run test:integration   # Integration tests
```

## Project Structure

```
smart-fuel-finder/
├── config/              # App configuration (provider selection, defaults)
├── fixtures/            # Mock API response data
├── src/
│   ├── contracts/       # Provider interfaces (harness core)
│   ├── providers/       # Mock, Opinet, Kakao implementations
│   ├── core/            # Business logic (RealCostCalculator, types)
│   ├── di/              # Dependency injection container
│   ├── stores/          # Zustand state management
│   ├── screens/         # Screen components
│   ├── components/      # Reusable UI components
│   ├── hooks/           # Custom hooks
│   ├── navigation/      # React Navigation setup
│   ├── theme/           # Design tokens (colors, typography, spacing)
│   └── utils/           # Utilities (cache, constants, format)
├── tests/               # Test suites (contracts, core, providers, components, integration)
├── scripts/             # Validation pipeline
└── docs/                # SPEC, PLAN, TASK, UI design
```

## License

MIT
