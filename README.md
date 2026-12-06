\# RouteSphere



\*\*Fleet, Shipment, Dispatch \& Real-Time Delivery Tracking Platform\*\*



\## 📖 Overview

RouteSphere is a logistics platform designed for dispatchers, drivers, warehouses, and customers. It manages shipments, vehicles, drivers, routes, tracking events, delivery status, and proof of delivery using simulated GPS data.



\## 🛠️ Tech Stack

\- \*\*Frontend:\*\* React, Next.js App Router, TypeScript, Tailwind CSS

\- \*\*Core Backend:\*\* Node.js, Express.js, TypeScript, REST APIs

\- \*\*Python Services:\*\* FastAPI (Tracking \& Route Optimization)

\- \*\*Database:\*\* PostgreSQL 15

\- \*\*Caching/Jobs:\*\* Redis 7

\- \*\*DevOps:\*\* Docker, Docker Compose, GitHub Actions (CI)

\- \*\*Documentation:\*\* Swagger UI (OpenAPI)



\## 🏗️ Architecture

The system follows a modular microservice-like architecture:

1\. \*\*`apps/web`\*\*: Next.js frontend (Port 3100)

2\. \*\*`apps/api`\*\*: Express.js main business API (Port 4100)

3\. \*\*`apps/tracking-service`\*\*: FastAPI service for GPS ingestion \& ETA (Port 8000)

4\. \*\*`apps/route-service`\*\*: FastAPI service for route optimization (Port 8001)

5\. \*\*PostgreSQL\*\*: System of record (Port 5435)

6\. \*\*Redis\*\*: Caching \& background jobs (Port 6379)



\## 🚀 Getting Started (Local Development)



\### Prerequisites

\- Docker \& Docker Compose

\- Node.js 20+

\- Python 3.11+



\### Run with Docker (Recommended)

1\. Clone the repo:

&#x20;  ```bash

&#x20;  git clone https://github.com/your-username/routesphere.git

&#x20;  cd routesphere

