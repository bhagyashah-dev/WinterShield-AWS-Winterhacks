# WinterShield backend

Serverless API for WinterShield, built with the AWS Serverless Application Model (SAM).

| Piece | AWS service |
| --- | --- |
| HTTP API | Amazon API Gateway (HTTP API) |
| Business logic | AWS Lambda (Node.js 22, arm64) |
| Storage | Amazon DynamoDB (6 on-demand tables) |
| Urgent ColdSOS notifications | Amazon SNS |

```mermaid
flowchart LR
  UI[React frontend] -->|HTTPS| APIGW[API Gateway]
  APIGW --> L1[bootstrap]
  APIGW --> L2[createReport / confirmReport]
  APIGW --> L3[createRequest / updateRequest]
  L1 --> DDB[(DynamoDB)]
  L2 --> DDB
  L3 --> DDB
  L3 -->|urgent requests| SNS[SNS topic] --> Phone[SMS / email subscribers]
```

## Folder layout

```
backend/
├── template.yaml          SAM template: API, tables, SNS topic, functions
├── package.json           Scripts and AWS SDK (for the seed script)
├── scripts/
│   └── seed.mjs           Loads the frontend demo data into DynamoDB
└── src/                   Lambda code (CodeUri)
    ├── handlers/          One file per endpoint
    └── lib/               DynamoDB client, HTTP helpers, validation
```

## Prerequisites

- An AWS account. The [AWS Free Tier](https://aws.amazon.com/free/) covers everything here.
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), configured with `aws configure`
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
- Node.js 22 or later
- Docker, only if you want to run the API locally with `sam local`

## Deploy

```powershell
cd backend
npm install
sam build
sam deploy --guided
```

When `sam deploy --guided` asks:

| Prompt | Suggested answer |
| --- | --- |
| Stack Name | `wintershield` |
| AWS Region | `ap-south-1` (Mumbai) |
| Parameter AllowedOrigin | `*` while developing, then your Amplify URL |
| Confirm changes before deploy | `y` |
| Allow SAM CLI IAM role creation | `y` |
| Functions may not have authorization defined, is this okay? | `y` (the API is public for the demo) |
| Save arguments to configuration file | `y` |

After the first deploy, `sam build; sam deploy` is enough.

The deploy prints two outputs:

- `ApiUrl`: the base URL of the API
- `AlertsTopicArn`: the SNS topic for urgent ColdSOS requests

## Load the demo data

```powershell
$env:STACK_NAME = "wintershield"
$env:AWS_REGION = "ap-south-1"
npm run seed
```

This writes the same hazards, alerts, community reports, ColdSOS requests, NGOs and volunteer counts that the frontend shows in demo mode.

## Connect the frontend

In the project root, create a file named `.env.local`:

```
VITE_API_URL=https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com
```

Then restart `npm run dev`. The header changes from **Demo data** to **API connected**. Remove the line to go back to demo data.

## Get urgent ColdSOS alerts on your phone

```powershell
aws sns subscribe --topic-arn <AlertsTopicArn> --protocol email --notification-endpoint you@example.com
```

Confirm the subscription email. Every request created with urgency `critical` is then published to the topic. SMS works the same way with `--protocol sms --notification-endpoint +91XXXXXXXXXX`, once SMS is enabled in your account's SNS settings.

## API reference

All bodies are JSON. Errors return `{ "error": "message" }` with status 400, 404 or 500.

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/bootstrap` | Everything the dashboard needs on first load |
| POST | `/reports` | Submit a community report (starts unverified) |
| POST | `/reports/{id}/confirm` | Confirm a report. Three confirmations verify it |
| POST | `/requests` | Create a ColdSOS assistance request |
| PATCH | `/requests/{id}` | Move a request one step forward |

### GET /bootstrap

```json
{
  "hazards": [],
  "alerts": [],
  "reports": [],
  "requests": [],
  "ngos": [],
  "volunteers": { "delhi": 42, "punjab": 17, "up": 31, "bihar": 12 }
}
```

### POST /reports

```json
{
  "category": "fog",
  "location": "NH-44, Panipat toll",
  "area": "Panipat, Haryana",
  "region": "punjab",
  "lat": 29.392,
  "lng": 76.968,
  "intensity": "dense",
  "visibility": 40,
  "description": "Trucks parked on the shoulder with hazard lights."
}
```

- `category`: `fog`, `air` or `agri`
- `region`: `delhi`, `punjab`, `up` or `bihar`
- `intensity` and `visibility` (whole metres, 5 to 2000) are required for fog reports
- `description`: 10 to 500 characters

Returns `201` with the saved report, including `id`, `createdAt`, `verification: "unverified"` and `confirmations: 0`.

### POST /requests

```json
{
  "name": "Mohan Lal",
  "category": "blankets",
  "people": 18,
  "urgency": "critical",
  "location": "Kashmere Gate ISBT",
  "area": "North Delhi",
  "region": "delhi",
  "lat": 28.667,
  "lng": 77.228,
  "description": "Group sleeping near the bus terminal."
}
```

- `category`: `blankets`, `clothes`, `food` or `shelter`
- `urgency`: `critical`, `high` or `moderate`. `critical` also publishes to SNS
- `people`: whole number from 1 to 200

Returns `201` with the request, `status: "open"` and a `history` array.

### PATCH /requests/{id}

```json
{ "status": "accepted", "assignee": "Priya (volunteer)" }
```

A request moves one step at a time: `open` → `accepted` → `in_progress` → `resolved`. Accepting takes one volunteer off the region's available count, and resolving gives them back. Skipping a step returns `400`.

## Data model

Every table uses on-demand billing and is named `<stack>-<table>`.

| Table | Key | Holds |
| --- | --- | --- |
| `hazards` | `id` | Sensor readings for fog, air quality and crop risk, with lat/lng and measurements |
| `alerts` | `id` | Published alerts with category, severity and verification |
| `reports` | `id` | Community reports and their confirmation count |
| `requests` | `id` | ColdSOS requests with status history |
| `ngos` | `id` | Partner organisations, services and shelter capacity |
| `volunteers` | `region` | Available volunteer count per region |

Item shapes match the objects in `src/data/` in the frontend, so both modes render the same way.

## Run locally

Needs Docker running.

```powershell
sam build
sam local start-api
```

The API runs at `http://127.0.0.1:3000`, but it still reads and writes the deployed DynamoDB tables, so deploy and seed first.

## Next steps

These are the pieces still open:

- [ ] **Real readings**: a scheduled Lambda (EventBridge, every 15 minutes) that pulls AQI and weather from a public source and writes to `hazards`
- [ ] **Region snapshot endpoint**: `GET /regions/{id}/snapshot` for current conditions and 24-hour series, so the frontend can stop generating them
- [ ] **Alerts from readings**: create an alert and publish to SNS when a reading crosses a threshold (for example, visibility under 50 m or AQI over 300)
- [ ] **Sign-in**: Amazon Cognito for volunteers, so only signed-in users can accept and resolve requests
- [ ] **Hosting**: deploy the frontend with AWS Amplify Hosting and set `AllowedOrigin` to its URL
- [ ] **Query by region**: add a global secondary index on `region` for the larger tables once they grow past a few thousand items
