# NeuralGuard

**Investigate a simulated threat to an AI model.** Submit a sample inference request in this React dashboard, inspect the anomaly score and follow the alert through containment and recovery. Built for the Thales GenTech India Hackathon 2025.

[Dashboard code](src/App.js) · [Simulation flow](#architecture) · [Prototype limits](#prototype-boundary)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white) ![Status](https://img.shields.io/badge/status-interactive%20prototype-7C3AED)

## What it demonstrates

- Model status, anomaly score, and mitigated-attack metrics
- Interactive inference payloads and simulated threat detection
- Attack classification, SHAP-style explanations, and event logs
- Threshold-based containment and quarantine states
- Simulated recovery/rollback behavior
- Responsive security-operations interface

## Run locally

```bash
git clone https://github.com/pankuprudhviraju1/NeuralGuard.git
cd NeuralGuard
npm install
npm start
```

Open `http://localhost:3000`.

## Architecture

```mermaid
flowchart LR
  A[Inference payload] --> B[Threat detector]
  B --> C[Anomaly score and explanation]
  C --> D{Policy thresholds}
  D -->|safe| E[Operational]
  D -->|elevated| F[Alert and containment]
  D -->|critical| G[Quarantine]
  G --> H[Simulated recovery]
```

## Prototype boundary

Detection and recovery are intentionally simulated in the client so the security workflow can be demonstrated without a model server or sensitive data. This repository does **not** claim to protect a deployed model.

A production implementation would move inference and policy enforcement to authenticated backend services, ingest real telemetry, sign model artifacts, persist audit events, add access controls and alert routing, and validate detectors against measured attack datasets.

## Tech

React 18, JavaScript, Lucide icons, and a lightweight Create React App runtime.

---

[NeuralGuard on GitHub](https://github.com/pankuprudhviraju1/NeuralGuard) · [Prudhvi Raju Panku](https://github.com/pankuprudhviraju1) · [LinkedIn](https://www.linkedin.com/in/p-prudhvi-raju/)
