<div align="center">

<img src="public/wintershield-logo.svg" alt="WinterShield logo" width="72" />

# WinterShield

**Winter hazard intelligence and emergency response, on one map.**

Fog alerts for drivers, crop advisories for farmers, air quality guidance for everyone, and a fast way to get blankets, food and shelter to people out in the cold.

**[Open the deployed web app](https://wintershield-aws-winterhacks-xvs48z.amplify.app/fogsos)**

[![Live on AWS Amplify](https://img.shields.io/badge/Live-AWS%20Amplify-FF9900?logo=awsamplify&logoColor=white)](https://wintershield-aws-winterhacks-xvs48z.amplify.app/fogsos)
[![Winter Hacks 2026](https://img.shields.io/badge/WeMakeDevs-Winter%20Hacks%202026-38BDF8)](https://www.wemakedevs.org/aws/winter)
[![Built on AWS](https://img.shields.io/badge/Built%20on-AWS-FF9900?logo=amazonwebservices&logoColor=white)](#how-we-use-aws)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## Built for Winter Hacks

WinterShield is our entry for **[Winter Hacks](https://www.wemakedevs.org/aws/winter)** (December 17–20, 2026), event 03 of the **Bharat Builds Tour** by WeMakeDevs, in collaboration with AWS Builder Center. The brief: build something on AWS that makes winter easier for someone.

## The problem

Every winter across North India, four problems arrive at the same time, and each one is usually handled by a different app, agency or WhatsApp group:

- **Dense fog** cuts highway visibility to a few metres, and drivers rarely know which stretch ahead is the dangerous one.
- **Cold, humid weather** favours frost injury and crop disease, but farmers get little advice tied to their crop and their weather.
- **Winter smog** pushes air quality into the severe range, and people need to know when it is safe to be outside.
- **People without shelter** need blankets, warm clothes, food and a bed, and volunteers need to know who needs what, and where.

WinterShield brings all four into one platform. It turns weather and air quality readings, community reports and help requests into location-specific information and actions.

## What it does

| Module | Who it helps | What they get |
| --- | --- | --- |
| **FogSOS** | Drivers and commuters | Road visibility map, dangerous stretches ranked by visibility, advised speeds, and community fog reports that become verified after three confirmations |
| **AgriFog** | Farmers | Crop-specific advisories for wheat, mustard, potato and vegetables. Each one says what was detected, why it matters and what to consider, without claiming a diagnosis |
| **AirGuard** | Everyone, especially sensitive groups | Current AQI with a category, PM2.5 and PM10 against 24-hour standards, pollution hotspots, AQI history and health guidance |
| **ColdSOS** | People in need, volunteers, NGOs | Request blankets, warm clothes, food or shelter. Volunteers accept, start and resolve requests, nearby shelters and NGOs are suggested, and urgent requests notify subscribers through Amazon SNS |

Everything feeds one **Overview** dashboard with a shared hazard map, KPIs, current conditions for your location, 24-hour trends, a watchlist of places you care about, recent alerts and a table of affected locations.

## Features

- **Your location, live conditions:** with location permission, temperature, humidity, dew point, visibility, wind, PM2.5, PM10 and AQI come from live weather and air quality models for the area around you
- **Place watchlist:** search any place and track up to five, each with its own live conditions and nearby alerts
- **1,474 shelters and NGOs:** social facilities, shelters, food banks and care homes mapped from OpenStreetMap, sorted by distance and matched to the kind of help someone needs
- **Interactive hazard map** (Leaflet + OpenStreetMap) with layer filters, severity-coloured markers and detail popups
- **One severity scale** across all modules (Critical, Warning, Advisory, Normal), always shown with an icon and a label, never colour alone
- **Community reports** with a verification flow
- **Full ColdSOS request lifecycle:** open, accepted, in progress, resolved
- **Alerts centre** with category filters, search, sorting, read state and nearby support for emergency alerts
- **Settings** for default location, alert radius, notification channels and hazard preferences
- **Responsive layout:** sidebar on desktop, collapsible rail on tablet, bottom tab bar on mobile
- **Works anywhere:** if a live source is unavailable, the app falls back to clearly labelled demo data instead of breaking

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React + Vite dashboard]
    GEO[Browser location]
  end
  subgraph AWS
    AMP[AWS Amplify Hosting]
    APIGW[Amazon API Gateway<br/>HTTP API]
    L[AWS Lambda<br/>Node.js 22]
    DDB[(Amazon DynamoDB)]
    SNS[Amazon SNS]
  end
  subgraph Open data
    OM[Open-Meteo<br/>weather, air quality, geocoding]
    OSM[OpenStreetMap<br/>map tiles, shelters and NGOs]
  end
  AMP -->|serves| UI
  GEO --> UI
  UI -->|REST over HTTPS| APIGW --> L
  L --> DDB
  L -->|weather, AQI, place search| OM
  L -->|urgent ColdSOS requests| SNS -->|SMS / email| Volunteers
  UI -.->|map tiles| OSM
```

The frontend reads and writes through one data layer (`src/services/api.js`). Weather, air quality, place search and NGOs come from the WinterShield backend. Hazards, alerts, reports and requests come from DynamoDB when `VITE_API_URL` is set, and from demo data when it is not.

## How we use AWS

| Service | Role in WinterShield |
| --- | --- |
| **AWS Amplify Hosting** | Builds, deploys and serves the live frontend over HTTPS |
| **AWS SAM** | Infrastructure as code for the backend (`backend/template.yaml`) |
| **Amazon API Gateway** | HTTP API with CORS for the dashboard |
| **AWS Lambda** | Seven functions: live weather and air quality, place search, dashboard data, create and confirm reports, create and update ColdSOS requests |
| **Amazon DynamoDB** | On-demand tables for hazards, alerts, reports, requests, NGOs and volunteers |
| **Amazon SNS** | Publishes urgent ColdSOS requests to subscribed phones and email addresses |

### Frontend deployment with AWS Amplify

AWS Amplify Hosting builds and serves the WinterShield frontend. We set it up to build the Vite app from the connected source repository and publish the generated static site:

1. Amplify checks out the connected repository branch.
2. It installs the frontend dependencies and runs `npm run build`.
3. It publishes the generated `dist/` directory and serves the site over HTTPS on the Amplify domain.
4. Commits pushed to the connected branch can start a new build and update the hosted app.

**Live deployment:** [wintershield-aws-winterhacks-xvs48z.amplify.app/fogsos](https://wintershield-aws-winterhacks-xvs48z.amplify.app/fogsos)

See [`backend/README.md`](backend/README.md) for deploy steps and the API reference.

## Tech stack

**Frontend:** React 19, Vite 8, Tailwind CSS 4, shadcn/ui patterns with Radix UI, React Router, React Leaflet, Recharts, Lucide icons

**Backend:** Node.js 22, AWS SAM, API Gateway, Lambda, DynamoDB, SNS, AWS SDK for JavaScript v3

**Data:** Open-Meteo (ECMWF weather, CAMS air quality, geocoding), OpenStreetMap

## Run it on your machine

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19 or later (22 LTS recommended)
- [Git](https://git-scm.com/)

No AWS account or API keys are needed to run it locally.

### 1. Clone and install

```bash
git clone https://github.com/shlokstack/WinterShield-AWS-Winterhacks.git
cd WinterShield-AWS-Winterhacks
npm install
```

### 2. Start the app

```bash
npm run dev
```

This starts both parts together:

- **Frontend** at **http://localhost:5173**
- **Local backend** at **http://localhost:3001**, for live weather, air quality, place search and NGOs

Open http://localhost:5173 and allow location access when the browser asks, to see conditions for where you are. If you decline, the app uses North India as the default area.

Other ways to run it:

| Command | What it does |
| --- | --- |
| `npm run ui` | Frontend only (live data falls back to demo data) |
| `npm run backend` | Local backend only, restarting on file changes |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

### 3. Environment variables (optional)

Create a `.env.local` file in the project root to point the frontend at deployed services:

| Variable | Default | Used for |
| --- | --- | --- |
| `VITE_WEATHER_API_URL` | `http://localhost:3001` | Live weather, air quality, place search and NGOs |
| `VITE_API_URL` | not set (demo data) | Hazards, alerts, reports and ColdSOS requests from DynamoDB |

```
VITE_WEATHER_API_URL=https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com
VITE_API_URL=https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com
```

Restart `npm run dev` after changing it. Deploying the backend is covered in [`backend/README.md`](backend/README.md).

### Troubleshooting

- **Port 5173 or 3001 is already in use:** `npm run dev` reuses a WinterShield server that is already running. If another program holds the port, close it or run `npm run dev -- --port 5180`.
- **Conditions say "Demo data":** location access was declined, or the backend is not reachable. Check that `npm run dev` started the backend on port 3001.
- **The map is blank:** map tiles load from OpenStreetMap, so check your internet connection. Markers still appear without tiles.
- **"Could not load data" message:** check that `VITE_API_URL` is correct and the backend is deployed, or remove it from `.env.local` to go back to demo data.

## Project structure

```
├── backend/
│   ├── server.mjs           Local backend for development (weather, places, NGOs)
│   ├── template.yaml        AWS SAM template: API, Lambda, DynamoDB, SNS
│   ├── scripts/             NGO import and DynamoDB seed scripts
│   └── src/
│       ├── data/ngos.json   Shelters and NGOs from OpenStreetMap
│       ├── handlers/        One Lambda handler per endpoint
│       ├── lib/             DynamoDB client, HTTP helpers, validation
│       └── services/        Open-Meteo weather, air quality and geocoding
├── public/                  Logo and static assets
├── scripts/dev.mjs          Starts frontend and backend together
└── src/
    ├── components/
    │   ├── dashboard/       KPI cards, charts, tables, watchlist, NGO support
    │   ├── layout/          Sidebar, header, loading screen, mobile nav, toasts
    │   ├── map/             Shared hazard map, markers, popups, legend
    │   └── ui/              Buttons, cards, badges, form controls, modal
    ├── data/                Demo datasets and series generators
    ├── features/            Module-specific forms and cards
    ├── hooks/               Data and layout hooks
    ├── lib/                 Severity, AQI, weather, location and advisory logic
    ├── pages/               One file per screen
    ├── services/            Data access layer and place search
    ├── state/               Shared app state
    └── styles/index.css     Design tokens and map styling
```

## About the data

| Data | Source |
| --- | --- |
| Weather, visibility, dew point | [Open-Meteo](https://open-meteo.com/) forecast API (ECMWF models) |
| AQI, PM2.5, PM10 | Open-Meteo air quality API (Copernicus CAMS). AQI uses the US AQI index |
| Place search | Open-Meteo geocoding API |
| Shelters and NGOs | [OpenStreetMap](https://www.openstreetmap.org/copyright) social facilities, shelters and food banks |
| Map tiles | OpenStreetMap |
| Hazards, alerts, reports, ColdSOS requests | Demo data, or DynamoDB when the AWS API is connected |

Live readings are model estimates for the area, not official station measurements. Demo data is simulated and labelled as demo data in the app. Crop advisories describe weather that can favour a problem; they are not a diagnosis, and farmers should confirm with their local agriculture office or Krishi Vigyan Kendra.

## Roadmap

- [ ] Automatic alerts and SNS notifications when live readings cross thresholds
- [ ] Scheduled ingestion with Amazon EventBridge for history and trends
- [ ] NGO and shelter data served from DynamoDB
- [ ] Volunteer sign-in with Amazon Cognito
- [ ] Hindi and Punjabi interface

## Credits

Weather and air quality data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), including Copernicus Atmosphere Monitoring Service information. Map data and shelter locations © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL).

## Team

| Name | GitHub |
| --- | --- |
| Shlok Shah | [@shlokstack](https://github.com/shlokstack) |
| Bhagya Shah | [@bhagyashah-dev](https://github.com/bhagyashah-dev) |
| Yug Shah | [@yugshah123456](https://github.com/yugshah123456) |
| Arya Shah | [@aryashah27-laggg](https://github.com/aryashah27-laggg) |
