# AIShield — Adaptive AI Threat-Response Dashboard

A React dashboard prototype for visualizing model-integrity signals, anomaly scores, attack alerts, and adaptive containment actions. Built for the Thales GenTech India Hackathon 2025.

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
git clone https://github.com/pankuprudhviraju1/AIShield.git
cd AIShield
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