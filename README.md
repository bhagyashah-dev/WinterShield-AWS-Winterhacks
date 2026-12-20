<div align="center">

<img src="public/favicon.svg" alt="WinterShield logo" width="72" />

# WinterShield

**Winter hazard intelligence and emergency response, on one map.**

Fog alerts for drivers, crop advisories for farmers, air quality guidance for everyone, and a fast way to get blankets, food and shelter to people out in the cold.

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
- **Winter smog** pushes AQI into the severe range, and people need to know when it is safe to be outside.
- **People without shelter** need blankets, warm clothes, food and a bed, and volunteers need to know who needs what, and where.

WinterShield brings all four into one platform. It turns environmental readings and community reports into location-specific information and actions.

## What it does

| Module | Who it helps | What they get |
| --- | --- | --- |
| **FogSOS** | Drivers and commuters | Road visibility map, dangerous stretches ranked by visibility, advised speeds, and community fog reports that become verified after three confirmations |
| **AgriFog** | Farmers | Crop-specific advisories for wheat, mustard, potato and vegetables. Each one says what was detected, why it matters and what to consider, without claiming a diagnosis |
| **AirGuard** | Everyone, especially sensitive groups | AQI on the Indian national scale, PM2.5 and PM10 against 24-hour standards, pollution hotspots, 30-day history and health guidance |
| **ColdSOS** | People in need, volunteers, NGOs | Request blankets, warm clothes, food or shelter. Volunteers accept, start and resolve requests, and urgent requests notify subscribers through Amazon SNS |

Everything feeds one **Overview** dashboard with a shared hazard map, live KPIs, current conditions, 24-hour trends, recent alerts and a table of affected locations.

## Features

- Interactive hazard map (Leaflet + OpenStreetMap) with layer filters, severity-coloured markers and detail popups
- One severity scale across all modules (Critical, Warning, Advisory, Normal), always shown with an icon and a label, never colour alone
- Community reports with a verification flow
- Full ColdSOS request lifecycle: open, accepted, in progress, resolved
- Alerts centre with category filters, search, sorting and read state
- Settings for default location, alert radius, notification channels and hazard preferences
- Responsive layout: sidebar on desktop, collapsible rail on tablet, bottom tab bar on mobile
- Runs on clearly labelled demo data out of the box, or on the AWS backend with one environment variable

## Architecture

```mermaid
flowchart LR
  subgraph Client
    UI[React + Vite dashboard]
  end
  subgraph AWS
    APIGW[Amazon API Gateway<br/>HTTP API]
    L[AWS Lambda<br/>Node.js 22]
    DDB[(Amazon DynamoDB)]
    SNS[Amazon SNS]
  end
  UI -->|REST over HTTPS| APIGW --> L --> DDB
  L -->|urgent ColdSOS requests| SNS -->|SMS / email| Volunteers
  UI -.->|map tiles| OSM[OpenStreetMap]
```

The frontend reads and writes through a single data layer (`src/services/api.js`). With `VITE_API_URL` unset it uses demo data. With it set, hazards, alerts, reports and requests come from the AWS API.

## How we use AWS

| Service | Role in WinterShield |
| --- | --- |
| **AWS SAM** | Infrastructure as code for the whole backend (`backend/template.yaml`) |
| **Amazon API Gateway** | HTTP API with CORS for the dashboard |
| **AWS Lambda** | Five functions: load dashboard data, create and confirm reports, create and update ColdSOS requests |
| **Amazon DynamoDB** | On-demand tables for hazards, alerts, reports, requests, NGOs and volunteers |
| **Amazon SNS** | Publishes urgent ColdSOS requests to subscribed phones and email addresses |

Planned next: Amazon EventBridge for scheduled sensor ingestion, Amazon Cognito for volunteer sign-in, and AWS Amplify Hosting for the frontend. See [`backend/README.md`](backend/README.md).

## Tech stack

**Frontend:** React 19, Vite 8, Tailwind CSS 4, shadcn/ui patterns with Radix UI, React Router, React Leaflet, Recharts, Lucide icons

**Backend:** AWS SAM, API Gateway, Lambda (Node.js 22), DynamoDB, SNS, AWS SDK for JavaScript v3

## Run it on your machine

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19 or later (22 LTS recommended)
- [Git](https://git-scm.com/)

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

Open **http://localhost:5173**. The app runs on demo data, so no AWS account is needed for this step.

### 3. Production build (optional)

```bash
npm run build
npm run preview
```

### 4. Connect the AWS backend (optional)

Deploy the backend by following [`backend/README.md`](backend/README.md). Then create a `.env.local` file in the project root with the API URL from the deploy output:

```
VITE_API_URL=https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com
```

Restart `npm run dev`. The header switches from **Demo data** to **API connected**.

### Troubleshooting

- **Port 5173 is already in use:** Vite picks the next free port and prints it in the terminal. Open that address instead.
- **The map is blank:** the map tiles load from OpenStreetMap, so check your internet connection. Markers still appear without tiles.
- **"Could not load data" message:** check that `VITE_API_URL` is correct and the backend is deployed, or delete `.env.local` to go back to demo data.

## Project structure

```
├── backend/                 AWS SAM backend (see backend/README.md)
├── public/                  Static assets
└── src/
    ├── components/
    │   ├── dashboard/       KPI cards, charts, tables, lists
    │   ├── layout/          Sidebar, header, mobile nav, toasts
    │   ├── map/             Shared hazard map, markers, popups, legend
    │   └── ui/              Buttons, cards, badges, form controls, modal
    ├── data/                Demo datasets and series generators
    ├── features/            Module-specific forms and cards
    ├── hooks/               Data and layout hooks
    ├── lib/                 Severity, AQI, weather and advisory logic
    ├── pages/               One file per screen
    ├── services/api.js      Single data access layer (demo or AWS)
    ├── state/               Shared app state
    └── styles/index.css     Design tokens and map styling
```

## About the data

Readings, requests and organisations in demo mode are simulated for demonstration and are labelled as demo data in the app. Locations are real places across Delhi NCR, Punjab and Haryana, Uttar Pradesh and Bihar. NGO names are fictional. Crop advisories describe weather that can favour a problem; they are not a diagnosis, and farmers should confirm with their local agriculture office or Krishi Vigyan Kendra.

## Roadmap

- [ ] Live AQI and weather ingestion with EventBridge and Lambda
- [ ] Automatic alerts and SNS notifications when readings cross thresholds
- [ ] Volunteer sign-in with Amazon Cognito
- [ ] Frontend hosting on AWS Amplify
- [ ] Hindi and Punjabi interface

## Team

| Name | GitHub |
| --- | --- |
| Shlok Shah | [@shlokstack](https://github.com/shlokstack) |
| Bhagya Shah | [@bhagyashah-dev](https://github.com/bhagyashah-dev) |
| Yug Shah | [@yugshah123456](https://github.com/yugshah123456) |
| Arya Shah | [@aryashah27-laggg](https://github.com/aryashah27-laggg) |
