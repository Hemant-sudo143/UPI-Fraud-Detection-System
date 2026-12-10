# UPI Fraud Shield - Machine Learning Engine

This repository contains the Machine Learning microservice for the **UPI Fraud Shield** application. It is built using Python, Scikit-Learn, and FastAPI, designed to deliver real-time, low-latency fraud probability scores for UPI transactions.

## Architecture Highlights
* **FastAPI Gateway:** Asynchronous API for millisecond inference.
* **Random Forest Classifier:** Ensemble learning model trained on simulated financial telemetry.
* **Heuristic Rules Engine:** Deterministic failsafe for zero-day threats and known malicious domains.
* **Dynamic Feature Extraction:** Converts simple UPI strings into 14-point mathematical vectors (including Shannon Entropy analysis).

## Setup & Installation

1. **Create a Virtual Environment (Recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`