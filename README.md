# Express Rate Limiter

![npm](https://img.shields.io/npm/v/express-rate-limiter?color=blue&label=npm)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

A lightweight, zero-dependency, in-memory rate limiting middleware for Express.js applications. Protect your API endpoints from brute force attacks and abusive requests effortlessly.

## Installation

```bash
npm install express-rate-limiter
```

## Usage

```typescript
import express from 'express';
import { rateLimit } from 'express-rate-limiter';

const app = express();

// Apply globally (100 requests per 15 minutes)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes"
});

app.use(globalLimiter);

// Apply to specific route (5 requests per minute)
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: "Too many login attempts, please try again later."
});

app.post('/api/login', loginLimiter, (req, res) => {
  res.send('Login endpoint');
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

## Configuration Options

- `windowMs`: Time frame for which requests are checked/remembered (in milliseconds). Default is `60000` (1 minute).
- `max`: Max number of connections during `windowMs` milliseconds before sending a 429 response. Default is `100`.
- `message`: Error message sent to user when max is exceeded.
- `keyGenerator`: Function to generate unique key per client. Defaults to IP address.

## License
MIT
