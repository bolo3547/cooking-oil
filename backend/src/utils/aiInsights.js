const analyzeTrends = (readings) => {
  if (readings.length < 10) return { trend: 'insufficient_data', prediction: null };

  // Calculate consumption rate
  const recent = readings.slice(0, 10);
  const older = readings.slice(10, 20);

  if (older.length === 0) return { trend: 'stable', prediction: null };

  const recentAvg = recent.reduce((sum, r) => sum + r.percentage, 0) / recent.length;
  const olderAvg = older.reduce((sum, r) => sum + r.percentage, 0) / older.length;

  const consumptionRate = (olderAvg - recentAvg) / (readings.length * 0.1); // per hour

  // Predict depletion time
  const currentLevel = recent[0].percentage;
  const hoursToEmpty = currentLevel / Math.abs(consumptionRate);

  let trend = 'stable';
  if (consumptionRate > 0.5) trend = 'decreasing_fast';
  else if (consumptionRate > 0.1) trend = 'decreasing';
  else if (consumptionRate < -0.1) trend = 'increasing';

  return {
    trend,
    consumptionRate: consumptionRate.toFixed(2),
    hoursToEmpty: hoursToEmpty.toFixed(1),
    prediction: hoursToEmpty < 24 ? 'critical' : hoursToEmpty < 72 ? 'warning' : 'normal'
  };
};

const detectAnomalies = (readings) => {
  if (readings.length < 5) return [];

  const values = readings.map(r => r.percentage);
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  const anomalies = [];
  readings.forEach((reading, index) => {
    const zScore = Math.abs(reading.percentage - mean) / stdDev;
    if (zScore > 2) {
      anomalies.push({
        index,
        reading,
        zScore: zScore.toFixed(2),
        type: reading.percentage > mean ? 'spike' : 'drop'
      });
    }
  });

  return anomalies;
};

const generateInsights = (readings, device) => {
  const trends = analyzeTrends(readings);
  const anomalies = detectAnomalies(readings);

  const insights = [];

  // Trend insights
  if (trends.trend === 'decreasing_fast') {
    insights.push({
      type: 'warning',
      title: 'Rapid Oil Depletion',
      message: `Oil level is decreasing at ${trends.consumptionRate}% per hour. Will be empty in ${trends.hoursToEmpty} hours.`,
      action: 'Consider refilling soon or check for leaks.'
    });
  } else if (trends.trend === 'increasing') {
    insights.push({
      type: 'info',
      title: 'Oil Level Rising',
      message: 'Oil level is increasing, possibly due to refill or measurement error.',
      action: 'Verify refill completion.'
    });
  }

  // Prediction insights
  if (trends.prediction === 'critical') {
    insights.push({
      type: 'critical',
      title: 'Critical: Oil Running Low',
      message: `Based on current consumption, oil will be depleted in ${trends.hoursToEmpty} hours.`,
      action: 'Immediate refill required!'
    });
  } else if (trends.prediction === 'warning') {
    insights.push({
      type: 'warning',
      title: 'Warning: Oil Level Low',
      message: `Oil depletion predicted in ${trends.hoursToEmpty} hours.`,
      action: 'Schedule refill within 24 hours.'
    });
  }

  // Anomaly insights
  if (anomalies.length > 0) {
    insights.push({
      type: 'alert',
      title: 'Anomalous Readings Detected',
      message: `${anomalies.length} unusual oil level readings detected in recent data.`,
      action: 'Check sensor calibration or investigate sudden changes.'
    });
  }

  // Flow rate insights
  const recentReadings = readings.slice(0, 5);
  const avgFlow = recentReadings.reduce((sum, r) => sum + (r.flow_rate_lpm || 0), 0) / recentReadings.length;

  if (avgFlow > 40) {
    insights.push({
      type: 'warning',
      title: 'High Flow Rate',
      message: `Average flow rate of ${avgFlow.toFixed(1)} LPM is above normal.`,
      action: 'Monitor dispensing or check for leaks.'
    });
  } else if (avgFlow < 2 && avgFlow > 0) {
    insights.push({
      type: 'info',
      title: 'Low Flow Activity',
      message: `Flow rate is very low (${avgFlow.toFixed(1)} LPM), indicating minimal usage.`,
      action: 'Normal operation - continue monitoring.'
    });
  }

  return insights;
};

module.exports = { analyzeTrends, detectAnomalies, generateInsights };