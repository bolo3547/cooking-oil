const axios = require('axios');

const API_URL = 'http://localhost:5000/api/oil/update';
const DEVICE_API_KEY = 'devicekey123';

function sendFakeData() {
  const devices = ['TANK_MAIN_1', 'TANK_SIDE_1'];
  const device = devices[Math.floor(Math.random() * devices.length)];
  const percentage = Math.random() * 100;
  const level_cm = (percentage / 100) * 200; // assuming 200cm height
  const kg_remaining = (percentage / 100) * 1000; // assuming 1000kg capacity

  const data = {
    deviceId: device,
    location: device === 'TANK_MAIN_1' ? 'Kitchen A' : 'Kitchen B',
    level_cm,
    percentage,
    kg_remaining,
    timestamp: Date.now()
  };

  axios.post(API_URL, data, {
    headers: {
      'Authorization': `Bearer ${DEVICE_API_KEY}`,
      'Content-Type': 'application/json'
    }
  }).then(() => {
    console.log('Data sent for', device);
  }).catch(err => {
    console.error('Error sending data:', err.message);
  });
}

setInterval(sendFakeData, 10000); // every 10 seconds