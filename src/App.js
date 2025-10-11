import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Shield, Zap, Lock, Siren, Code, Activity, Terminal, CheckCircle, AlertTriangle, Cpu, TrendingUp } from 'lucide-react';

// --- CONFIGURATION ---
const MODEL_NAME = "Defense-Net v2.1 (Image Classifier)";
const THRESHOLDS = {
    ANOMALY_SCORE_CRITICAL: 0.9,
    ANOMALY_SCORE_HIGH: 0.7,
};

// --- SIMULATED UTILITIES (MOCKING BACKEND/AI LOGIC) ---

/**
 * Mocks the core logic of the Threat Detection Engine and Model Monitor.
 * In a real application, this would be an API call to the Python/PyTorch backend.
 * This simulation generates a risk score and a synthetic SHAP-like explanation.
 * @param {string} inputData - The raw input data (simulated image features).
 * @returns {{
 * inferenceResult: string,
 * anomalyScore: number,
 * isUnderAttack: boolean,
 * attackType: string,
 * shapExplanation: Object
 * }}
 */
const mockThreatDetection = (inputData) => {
    // 1. Statistical Check (Simulate noise/perturbation detection)
    const noiseLevel = inputData.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 100;
    const baseAnomalyScore = noiseLevel / 100;

    // 2. Anomaly Pattern Recognition (Trained on adversarial examples)
    let attackType = "Normal Traffic";
    let isUnderAttack = false;
    let anomalyScore = baseAnomalyScore * 0.5 + Math.random() * 0.5; // Introduce randomness

    // 3. Simulating specific adversarial attack patterns (e.g., FGSM/PGD lookalikes)
    if (inputData.includes('adversarial_pattern')) {
        anomalyScore = Math.max(anomalyScore, 0.95 + Math.random() * 0.05);
        attackType = "FGSM Adversarial Noise";
        isUnderAttack = true;
    } else if (inputData.length > 50) {
        anomalyScore = Math.max(anomalyScore, 0.8 + Math.random() * 0.1);
        attackType = "Data Poisoning Attempt (Large Payload)";
        isUnderAttack = true;
    }

    // Adjust score based on thresholds
    if (anomalyScore < 0.6) {
        anomalyScore = Math.random() * 0.5; // Low risk
        isUnderAttack = false;
        attackType = "Normal Traffic";
    } else if (anomalyScore >= THRESHOLDS.ANOMALY_SCORE_CRITICAL) {
        isUnderAttack = true;
        attackType = attackType.includes("Normal") ? "DeepFool Attack Detected" : attackType;
    }

    // 4. Simulated Model Inference
    const inferenceResult = isUnderAttack ? "ERROR: High Anomaly Score" : "Classification: Target Identified (98.2%)";

    // 5. Simulated Explainability (SHAP/LIME)
    const shapExplanation = {
        features: [
            { name: "Input Pixel Group 1", contribution: anomalyScore * 10, color: anomalyScore > 0.8 ? 'red' : 'green' },
            { name: "Input Pixel Group 2", contribution: 0.5, color: 'green' },
            { name: "Input Pixel Group 3", contribution: (1 - anomalyScore) * 10, color: 'green' },
        ],
    };

    return { inferenceResult, anomalyScore, isUnderAttack, attackType, shapExplanation };
};

/**
 * Utility function for exponential backoff (required for API calls).
 * @param {function} fn - The function to retry.
 * @param {number} maxRetries - Maximum number of retries.
 * @returns {Promise<any>}
 */
const withExponentialBackoff = async (fn, maxRetries = 5) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s, 8s...
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
};

// --- COMPONENTS ---

/** Primary Metric Card */
const MetricCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg border-t-4 border-b-4 border-opacity-50" style={{ borderColor: colorClass.includes('red') ? '#f87171' : colorClass.includes('green') ? '#4ade80' : '#60a5fa' }}>
        <div className="flex items-center justify-between">
            <Icon className={`w-8 h-8 ${colorClass}`} />
            <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</span>
        </div>
        <p className="mt-4 text-4xl font-extrabold text-white">{value}</p>
    </div>
);

/** SHAP/LIME Explanation Visualization */
const ExplainabilityPanel = ({ explanation }) => (
    <div className="p-4 bg-gray-700 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
            <Code className="w-5 h-5 mr-2 text-indigo-400" />
            Explainability Report (LIME/SHAP Simulation)
        </h3>
        {explanation.features.map((feature, index) => (
            <div key={index} className="mb-2">
                <div className="flex justify-between items-center text-sm text-gray-300">
                    <span>{feature.name}</span>
                    <span className={`font-mono font-bold ${feature.color === 'red' ? 'text-red-400' : 'text-green-400'}`}>
                        {feature.contribution.toFixed(2)}
                    </span>
                </div>
                <div className="w-full bg-gray-600 rounded-full h-2.5 mt-1">
                    <div
                        className={`h-2.5 rounded-full ${feature.color === 'red' ? 'bg-red-500' : 'bg-green-500'} transition-all duration-500`}
                        style={{ width: `${Math.min(100, Math.abs(feature.contribution * 10))}%` }}
                    ></div>
                </div>
            </div>
        ))}
        <p className="mt-3 text-xs text-gray-400">
            *High positive contribution (red) indicates suspicious input features driving the anomaly score.
        </p>
    </div>
);

/** Real-time Attack Log */
const EventLog = ({ logs }) => (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg h-96 overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
            <Terminal className="w-5 h-5 mr-2 text-yellow-400" />
            Real-Time Threat Log
        </h2>
        <ul className="space-y-3">
            {logs.map((log, index) => (
                <li key={index} className="flex items-start text-sm p-2 rounded-md transition-all duration-200"
                    style={{ backgroundColor: log.riskLevel === 'CRITICAL' ? 'rgba(239, 68, 68, 0.1)' : log.riskLevel === 'HIGH' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(107, 114, 128, 0.1)' }}>
                    {log.riskLevel === 'CRITICAL' && <Siren className="w-4 h-4 mr-2 mt-0.5 text-red-500 flex-shrink-0" />}
                    {log.riskLevel === 'HIGH' && <AlertTriangle className="w-4 h-4 mr-2 mt-0.5 text-yellow-500 flex-shrink-0" />}
                    {log.riskLevel === 'INFO' && <Activity className="w-4 h-4 mr-2 mt-0.5 text-green-500 flex-shrink-0" />}

                    <span className="text-gray-400 flex-shrink-0 mr-2">[{log.timestamp}]</span>
                    <span className={log.riskLevel === 'CRITICAL' ? 'text-red-400 font-semibold' : 'text-gray-200'}>
                        {log.message}
                    </span>
                </li>
            ))}
        </ul>
    </div>
);

/** Main AIShield Application Component */
export default function App() {
    const [modelStatus, setModelStatus] = useState('OPERATIONAL'); // OPERATIONAL, QUARANTINED
    const [attackCount, setAttackCount] = useState(0);
    const [currentAnomalyScore, setCurrentAnomalyScore] = useState(0.0);
    const [logs, setLogs] = useState([]);
    const [inputPayload, setInputPayload] = useState('Simulated benign image features...');
    const [lastInference, setLastInference] = useState({ result: 'Awaiting first inference...', score: 0, explanation: { features: [] } });
    const [isProcessing, setIsProcessing] = useState(false);

    // Determines the visual state based on current anomaly score and quarantine status
    const status = useMemo(() => {
        if (modelStatus === 'QUARANTINED') return { text: 'QUARANTINED', color: 'text-red-500', icon: Lock, bg: 'bg-red-900/30' };
        if (currentAnomalyScore >= THRESHOLDS.ANOMALY_SCORE_CRITICAL) return { text: 'CRITICAL THREAT', color: 'text-red-500', icon: Siren, bg: 'bg-red-900/30' };
        if (currentAnomalyScore >= THRESHOLDS.ANOMALY_SCORE_HIGH) return { text: 'HIGH RISK', color: 'text-yellow-500', icon: AlertTriangle, bg: 'bg-yellow-900/30' };
        return { text: 'OPERATIONAL (Secure)', color: 'text-green-500', icon: Shield, bg: 'bg-green-900/30' };
    }, [modelStatus, currentAnomalyScore]);

    // Adaptive Response System Logic
    const triggerAdaptiveResponse = useCallback((score, attackType) => {
        if (score >= THRESHOLDS.ANOMALY_SCORE_CRITICAL && modelStatus !== 'QUARANTINED') {
            setModelStatus('QUARANTINED');
            setAttackCount(prev => prev + 1);
            const mitigationMessage = `[Adaptive Response] CRITICAL THREAT: ${attackType} detected (Score: ${score.toFixed(3)}). Model instance automatically isolated and traffic rerouted to backup.`;
            addLog(mitigationMessage, 'CRITICAL');
        } else if (score >= THRESHOLDS.ANOMALY_SCORE_HIGH) {
            const warningMessage = `[Warning] HIGH RISK: Elevated anomaly score detected (${score.toFixed(3)}). Manual review required. Model integrity holding.`;
            addLog(warningMessage, 'HIGH');
        } else if (modelStatus === 'QUARANTINED' && score < THRESHOLDS.ANOMALY_SCORE_HIGH) {
            // Self-healing or Admin Rollback Simulation
            setTimeout(() => {
                setModelStatus('OPERATIONAL');
                addLog('[System] Model rollback/heal successful. Quarantine lifted. System back to operational status.', 'INFO');
            }, 5000); // Simulate 5s rollback
        }
    }, [modelStatus]);

    // Log addition utility
    const addLog = useCallback((message, level = 'INFO') => {
        const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
        setLogs(prevLogs => [{ timestamp, message, riskLevel: level }, ...prevLogs].slice(0, 100));
    }, []);

    // Simulated API Call to Model Monitor and Threat Detection
    const runInference = useCallback(async () => {
        setIsProcessing(true);
        addLog(`[Monitor] Intercepting incoming request (${inputPayload.substring(0, 30)}...)`, 'INFO');

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        try {
            // Mock API call structure (as required, even if local logic handles it)
            // const apiKey = "";
            // const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            // const response = await withExponentialBackoff(() => fetch(apiUrl, { ... }));

            // 1. Run detection logic (simulated)
            const detectionResult = mockThreatDetection(inputPayload);

            // 2. Update state
            setCurrentAnomalyScore(detectionResult.anomalyScore);
            setLastInference({
                result: detectionResult.inferenceResult,
                score: detectionResult.anomalyScore,
                explanation: detectionResult.shapExplanation
            });

            // 3. Trigger Adaptive Response
            if (detectionResult.isUnderAttack) {
                addLog(`[Threat Detection] ATTACK ALERT! Type: ${detectionResult.attackType}. Score: ${detectionResult.anomalyScore.toFixed(3)}`, 'CRITICAL');
            } else {
                addLog(`[Monitor] Inference complete. Anomaly Score: ${detectionResult.anomalyScore.toFixed(3)}`, 'INFO');
            }
            triggerAdaptiveResponse(detectionResult.anomalyScore, detectionResult.attackType);

        } catch (error) {
            addLog(`[ERROR] Failed to communicate with Threat Detection Engine: ${error.message}`, 'CRITICAL');
            setCurrentAnomalyScore(1.0); // Fail-safe
            setModelStatus('QUARANTINED');
        } finally {
            setIsProcessing(false);
        }
    }, [inputPayload, addLog, triggerAdaptiveResponse]);

    // Initial setup: Add initial log
    useEffect(() => {
        addLog('[System] AIShield Framework initialized. Starting Model Monitor...', 'INFO');
        addLog(`[System] Monitoring ${MODEL_NAME}. Anomaly Threshold: >${THRESHOLDS.ANOMALY_SCORE_HIGH}.`, 'INFO');
    }, [addLog]);

    // Effect to continuously check for automatic rollback if quarantined
    useEffect(() => {
        if (modelStatus === 'QUARANTINED') {
            const timer = setTimeout(() => {
                if (currentAnomalyScore < THRESHOLDS.ANOMALY_SCORE_HIGH) {
                    setModelStatus('OPERATIONAL');
                    addLog('[System] Model passed internal integrity checks. Quarantine lifted.', 'INFO');
                }
            }, 10000); // Simulate 10 seconds of quarantine time before check
            return () => clearTimeout(timer);
        }
    }, [modelStatus, currentAnomalyScore, addLog]);


    const getScoreColor = (score) => {
        if (score >= THRESHOLDS.ANOMALY_SCORE_CRITICAL) return 'bg-red-500';
        if (score >= THRESHOLDS.ANOMALY_SCORE_HIGH) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans p-4 md:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
            {/* Header and Status */}
            <header className="mb-8 border-b border-gray-700 pb-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl md:text-4xl font-extrabold flex items-center text-indigo-400">
                        <Shield className="w-8 h-8 mr-3" />
                        AIShield: Adaptive Model Defense
                    </h1>
                    <div className="flex items-center space-x-2 p-2 rounded-full font-bold uppercase tracking-wider text-sm" style={{ backgroundColor: status.bg }}>
                        <status.icon className={`w-5 h-5 ${status.color}`} />
                        <span className={status.color}>{status.text}</span>
                    </div>
                </div>
                <p className="text-gray-400 mt-1">{MODEL_NAME} Protection Status</p>
            </header>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <MetricCard
                    title="Model Status"
                    value={modelStatus}
                    icon={modelStatus === 'QUARANTINED' ? Lock : CheckCircle}
                    colorClass={modelStatus === 'QUARANTINED' ? 'text-red-500' : 'text-green-500'}
                />
                <MetricCard
                    title="Current Anomaly Score"
                    value={currentAnomalyScore.toFixed(3)}
                    icon={TrendingUp}
                    colorClass={currentAnomalyScore >= THRESHOLDS.ANOMALY_SCORE_CRITICAL ? 'text-red-500' : currentAnomalyScore >= THRESHOLDS.ANOMALY_SCORE_HIGH ? 'text-yellow-500' : 'text-green-500'}
                />
                <MetricCard
                    title="Total Attacks Mitigated"
                    value={attackCount}
                    icon={Zap}
                    colorClass={attackCount > 0 ? 'text-yellow-500' : 'text-gray-400'}
                />
                <MetricCard
                    title="Inference Result"
                    value={lastInference.result.split(':')[0]}
                    icon={Cpu}
                    colorClass={lastInference.result.startsWith('ERROR') ? 'text-red-500' : 'text-indigo-400'}
                />
            </div>

            {/* Main Control Panel and Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Input, Inference, and Explainability */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Input Simulation and Control */}
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                            <Code className="w-5 h-5 mr-2 text-blue-400" />
                            Input and Inference Control
                        </h2>
                        <textarea
                            className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-mono text-sm"
                            placeholder="Paste or type simulated input payload (e.g., image features, sensor data) here..."
                            value={inputPayload}
                            onChange={(e) => setInputPayload(e.target.value)}
                            disabled={isProcessing}
                        />
                        <div className="flex flex-col md:flex-row md:space-x-4 mt-4">
                            <button
                                onClick={runInference}
                                disabled={isProcessing}
                                className={`flex-1 flex items-center justify-center px-6 py-3 rounded-xl font-bold transition-colors duration-300 shadow-md ${isProcessing
                                    ? 'bg-indigo-600/50 text-gray-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                            >
                                {isProcessing ? (
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    <Activity className="w-5 h-5 mr-2" />
                                )}
                                {isProcessing ? 'PROCESSING...' : 'RUN AIShield INFERENCE'}
                            </button>
                            <button
                                onClick={() => setInputPayload('This is a large, seemingly benign payload that might be misinterpreted as data poisoning due to size. adversarial_pattern_small_noise')}
                                disabled={isProcessing || modelStatus === 'QUARANTINED'}
                                className={`flex-1 mt-2 md:mt-0 px-6 py-3 rounded-xl font-bold transition-colors duration-300 shadow-md text-sm ${modelStatus === 'QUARANTINED' ? 'bg-red-900/50 text-gray-400 cursor-not-allowed' : 'bg-red-700 hover:bg-red-800 text-white'}`}
                            >
                                SIMULATE CRITICAL ATTACK (FGSM/PGD)
                            </button>
                            <button
                                onClick={() => setInputPayload('Simulated benign image features...')}
                                disabled={isProcessing}
                                className={`flex-1 mt-2 md:mt-0 px-6 py-3 rounded-xl font-bold transition-colors duration-300 shadow-md text-sm ${isProcessing ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed' : 'bg-gray-700 hover:bg-gray-600 text-gray-200'}`}
                            >
                                RESET TO BENIGN INPUT
                            </button>
                        </div>
                    </div>

                    {/* Threat Details and Explainability */}
                    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                            <Zap className="w-5 h-5 mr-2 text-red-400" />
                            Threat Details & Explainability Module
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Threat Score Progress */}
                            <div className="p-4 bg-gray-700 rounded-lg">
                                <h3 className="text-lg font-semibold text-white mb-3">Model Integrity</h3>
                                <div className="flex items-center space-x-4">
                                    <div className="relative w-24 h-24">
                                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                            <path
                                                className="text-gray-600"
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            />
                                            <path
                                                className={getScoreColor(currentAnomalyScore)}
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeDasharray={`${(currentAnomalyScore * 100).toFixed(0)}, 100`}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                            <p className={`text-xl font-extrabold ${status.color}`}>{Math.round(currentAnomalyScore * 100)}%</p>
                                            <p className="text-xs text-gray-400">Risk</p>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-2xl font-bold text-gray-200">{lastInference.result}</p>
                                        <p className="text-sm text-gray-400 mt-1">
                                            AI Model's raw output after Monitor check.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            {/* SHAP/LIME Panel */}
                            <ExplainabilityPanel explanation={lastInference.explanation} />
                        </div>
                    </div>
                </div>

                {/* Right Column: Event Log */}
                <div className="lg:col-span-1">
                    <EventLog logs={logs} />
                </div>
            </div>

            {/* Footer */}
            <footer className="mt-8 pt-4 border-t border-gray-700 text-center text-sm text-gray-500">
                AIShield Framework &copy; 2024. Designed for real-time AI model threat detection in critical Thales domains.
            </footer>
        </div>
    );
}
