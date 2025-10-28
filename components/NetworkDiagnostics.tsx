import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { DEV_CONFIG, isBackendRunning } from '../config/dev-config';

interface DiagnosticResult {
  url: string;
  status: 'checking' | 'connected' | 'failed';
  responseTime?: number;
}

const NetworkDiagnostics: React.FC = () => {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runDiagnostics = async () => {
    setIsRunning(true);
    setResults([]);

    const urlsToTest = DEV_CONFIG.FALLBACK_URLS;
    const testResults: DiagnosticResult[] = urlsToTest.map(url => ({
      url,
      status: 'checking',
    }));

    setResults([...testResults]);

    for (let i = 0; i < urlsToTest.length; i++) {
      const url = urlsToTest[i];
      const startTime = Date.now();

      try {
        const isRunning = await isBackendRunning(url);
        const responseTime = Date.now() - startTime;

        testResults[i] = {
          url,
          status: isRunning ? 'connected' : 'failed',
          responseTime,
        };
      } catch (error) {
        testResults[i] = {
          url,
          status: 'failed',
          responseTime: Date.now() - startTime,
        };
      }

      setResults([...testResults]);
    }

    setIsRunning(false);
  };

  const getStatusColor = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'checking': return '#FFA500';
      case 'connected': return '#00AA00';
      case 'failed': return '#FF0000';
      default: return '#666666';
    }
  };

  const getStatusText = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'checking': return 'Checking...';
      case 'connected': return 'Connected ✅';
      case 'failed': return 'Failed ❌';
      default: return 'Unknown';
    }
  };

  if (!__DEV__) {
    return null; // Don't show in production
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Network Diagnostics</Text>
      
      <TouchableOpacity 
        style={[styles.button, isRunning && styles.buttonDisabled]}
        onPress={runDiagnostics}
        disabled={isRunning}
      >
        <Text style={styles.buttonText}>
          {isRunning ? 'Testing...' : 'Test Backend Connections'}
        </Text>
      </TouchableOpacity>

      {results.length > 0 && (
        <ScrollView style={styles.resultsContainer}>
          {results.map((result, index) => (
            <View key={index} style={styles.resultItem}>
              <Text style={styles.urlText}>{result.url}</Text>
              <Text style={[styles.statusText, { color: getStatusColor(result.status) }]}>
                {getStatusText(result.status)}
                {result.responseTime && ` (${result.responseTime}ms)`}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Troubleshooting Tips:</Text>
        <Text style={styles.infoText}>• Make sure your backend is running on port {DEV_CONFIG.BACKEND_PORT}</Text>
        <Text style={styles.infoText}>• Check your computer's IP address: {DEV_CONFIG.LOCAL_IP}</Text>
        <Text style={styles.infoText}>• Ensure your device and computer are on the same network</Text>
        <Text style={styles.infoText}>• Try restarting your backend server</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    margin: 10,
    borderRadius: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    maxHeight: 200,
    marginBottom: 15,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'white',
    borderRadius: 6,
    marginBottom: 8,
  },
  urlText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 10,
  },
  infoContainer: {
    backgroundColor: '#e8f4fd',
    padding: 15,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    marginBottom: 4,
    color: '#666',
  },
});

export default NetworkDiagnostics;
