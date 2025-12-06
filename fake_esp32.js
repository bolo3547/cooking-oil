const axios = require('axios');

const API_URL = 'http://localhost:5005/api/oil/update';
const DEVICE_API_KEY = 'devicekey123';

function sendFakeData() {
  const devices = ['TANK_MAIN_1', 'TANK_SIDE_1'];
  const device = devices[Math.floor(Math.random() * devices.length)];
  const percentage = Math.random() * 100;
  const level_cm = (percentage / 100) * 200; // assuming 200cm height
  const kg_remaining = (percentage / 100) * 1000; // assuming 1000kg capacity
  const flow_rate_lpm = Math.random() * 50; // Random flow rate 0-50 LPM

  const data = {
    deviceId: device,
    location: device === 'TANK_MAIN_1' ? 'Restaurant A, Lusaka, Zambia' : 'Restaurant B, Lusaka, Zambia',
    level_cm,
    percentage,
    kg_remaining,
    flow_rate_lpm,
    timestamp: Date.now()
  };

  axios.post(API_URL, data, {
    headers: {
      'Authorization': `Bearer ${DEVICE_API_KEY}`,
      'Content-Type': 'application/json'
    }
  }).then(() => {
    console.log('Data sent for', device, 'Percentage:', percentage.toFixed(1));
  }).catch(err => {
    console.error('Error sending data:', err.response ? err.response.status : err.message);
  });
}

console.log('Starting fake ESP32 data simulation...');
setInterval(sendFakeData, 30000); // every 30 seconds