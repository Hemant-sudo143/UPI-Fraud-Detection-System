# UPI Fraud Shield - Backend API Gateway

This Node.js/Express service acts as the central orchestrator for the UPI Fraud Shield.
It manages mobile client connections, interfaces with MongoDB for real-time community blocklists, 
and proxies advanced predictive requests to the Python ML microservice.

## Startup Instructions
1. Run `npm install`
2. Ensure MongoDB is running locally or provide an Atlas URI in the `.env` file.
3. Ensure the Python ML Engine is running on port 8000.
4. Run `npm run dev` to start the server.