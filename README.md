# Fintech Payment API Simulator

A production-ready Node.js API simulator for a Fintech Payment Gateway.

## Features

- **Payments**: Create and retrieve payments with simulated lifecycle (PENDING, SUCCESS, FAILED).
- **Refunds**: Process full or partial refunds.
- **Webhooks**: Register URL endpoints to receive event notifications (payment.created, payment.refunded).
- **Security**: API Key authentication.
- **Rate Limiting**: Configurable request limits per API key.
- **Documentation**: Interactive Swagger UI.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (via Sequelize ORM)
- **Validation**: Manual / Joi (Internal)
- **Logging**: Winston

## Setup

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repo-url>
    cd node-fintech-payment-api
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure Environment:
    Create a `.env` file in the root directory (or use the one provided):
    ```env
    PORT=3000
    DB_HOST=localhost
    DB_USER=postgres
    DB_PASS=yourpassword
    DB_NAME=fintech_simulator
    API_SECRET_KEY=super-secret
    ```

4.  Setup Database:
    Ensure PostgreSQL is running and you have created the database `fintech_simulator`.
    The application will automatically sync tables on startup (for development).

### Running the API

```bash
# Development mode
npm run dev

# Production
npm start
```

### API Documentation

Visit `http://localhost:3000/api-docs` to view the Swagger UI.

### Testing

You can use the Swagger UI to test endpoints.

1.  **Generate an API Client**:
    (You may need to seed the database manually or use a script. See `src/models/index.js` for schema).
    
    Example SQL to insert a client:
    ```sql
    INSERT INTO api_clients (id, name, api_key, rate_limit, created_at, updated_at) 
    VALUES (gen_random_uuid(), 'Test Client', 'test-api-key-123', 100, NOW(), NOW());
    ```

2.  **Authenticate**:
    Use `test-api-key-123` in the `x-api-key` header.

## Project Structure

- `src/config`: Configuration (DB, Swagger)
- `src/controllers`: Request handlers
- `src/middlewares`: Auth, Error Handling, Rate Limiting
- `src/models`: Database models (Sequelize)
- `src/routes`: API Route definitions
- `src/services`: Business logic
- `src/utils`: Helpers (Logger)
