# Real-Time Bus Tracking Backend

This backend ingests GPS updates from a mobile app, caches the latest bus location in Redis for fast reads, and stores historical location samples in MongoDB.

## Features

- `POST /bus/location` — receive frequent GPS updates
- `GET /bus/:busId/location` — read latest location from Redis
- `GET /bus/:busId/eta?stopId=123` — estimate arrival time to a stop
- `GET /buses/nearby?lat=&lon=&radius=` — find buses near a coordinate
- WebSocket support for `subscribeBus` / `busLocationUpdate`

## Storage strategy

- Latest bus location is kept in Redis using `GEOADD` + a hash per bus.
- Full GPS history is batched and written to MongoDB for analytics and audit.
- This hybrid design keeps writes fast and reads cached while preserving history.

## Setup

1. Copy `.env.example` to `.env`
2. Install dependencies
   ```bash
   npm install
   ```
3. Run the app
   ```bash
   npm run dev
   ```

## Notes

- Geo queries use Redis geospatial indexes for nearby bus lookups.
- ETA is estimated using distance and current speed; route-aware ETA can be added later.
