# URL Shortener Backend

Production-ready URL shortener service built with Node.js, Express, MongoDB, Redis, and NanoID. It also includes a built-in basic web UI served directly by Express.

## Features

- Shorten long URLs with optional custom aliases
- Redirect short codes to original URLs
- Deduplicate existing URLs when no custom code or expiry is requested
- Track click counts and last accessed timestamps
- Redis cache for fast redirect resolution
- Expiring links with MongoDB TTL cleanup
- Analytics overview endpoint
- Security hardening with Helmet, rate limiting, and input sanitization
- Docker and Docker Compose support

## Project Structure

```text
src/
  app.js
  server.js
  config/
    db.js
    redis.js
  controllers/
    urlController.js
  middleware/
    errorHandler.js
    notFoundHandler.js
    rateLimiter.js
  models/
    urlModel.js
  routes/
    redirectRoutes.js
    statsRoutes.js
    urlRoutes.js
  services/
    cacheService.js
    urlService.js
  utils/
    apiError.js
    asyncHandler.js
    logger.js
    validators.js
public/
  index.html
  styles.css
  app.js
```

## API Endpoints

## Web UI

Open `http://localhost:3000/` after starting the server. The UI lets you:

- create short URLs
- set optional custom codes and expiry dates
- look up per-code stats
- view a recent analytics overview table

### `POST /api/shorten`

Request body:

```json
{
  "url": "https://example.com",
  "customCode": "example123",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

Response:

```json
{
  "shortUrl": "http://localhost:3000/example123",
  "code": "example123",
  "originalUrl": "https://example.com",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

### `GET /:code`

- Redirects to the original URL
- Increments click count

### `GET /api/stats/:code`

Example response:

```json
{
  "code": "abc1234",
  "originalUrl": "https://example.com",
  "clicks": 120,
  "createdAt": "2026-03-12T10:30:00.000Z",
  "lastAccessed": "2026-03-12T11:00:00.000Z",
  "expiresAt": null,
  "shortUrl": "http://localhost:3000/abc1234"
}
```

### `GET /api/analytics/overview`

Returns aggregate analytics and the latest 10 URLs.

## Environment Variables

Copy `.env.example` to `.env` and update:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/url_shortener
REDIS_URL=redis://localhost:6379
BASE_URL=http://localhost:3000
REDIS_TTL_SECONDS=3600
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## Run Locally

### Without Docker

```bash
npm install
npm run dev
```

### With Docker

```bash
docker compose up --build
```

## Example Usage

Create a short URL:

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"https://example.com\"}"
```

Get stats:

```bash
curl http://localhost:3000/api/stats/abc1234
```

Use the browser UI:

```text
http://localhost:3000/
```

## Notes

- Redis is optional at runtime. If Redis is unavailable, the service continues without caching.
- Expired links return `410 Gone`.
- MongoDB handles TTL cleanup for expired documents.
