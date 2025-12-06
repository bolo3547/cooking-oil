# ESP32 WROOM-32 Setup Guide

## Hardware Required
- ESP32 WROOM-32 development board
- HC-SR04 ultrasonic sensor
- Jumper wires
- Breadboard (optional)
- USB cable for programming

## Wiring Connections

### HC-SR04 Ultrasonic Sensor to ESP32:
- VCC → 5V (or 3.3V if your sensor supports it)
- GND → GND
- TRIG → GPIO 12
- ECHO → GPIO 14

## Software Setup

### 1. Install Arduino IDE
Download from: https://www.arduino.cc/en/software

### 2. Install ESP32 Board Support
1. Open Arduino IDE
2. Go to File → Preferences
3. Add this URL to "Additional Boards Manager URLs":
   ```
   https://dl.espressif.com/dl/package_esp32_index.json
   ```
4. Go to Tools → Board → Boards Manager
5. Search for "ESP32" and install "esp32 by Espressif Systems"

### 3. Install Required Libraries
In Arduino IDE:
1. Go to Sketch → Include Library → Manage Libraries
2. Install these libraries:
   - WiFi
   - HTTPClient
   - ArduinoJson (by Benoit Blanchon)

### 4. Configure Your WiFi
Edit `config.h`:
```cpp
const char* WIFI_SSID = "Your_WiFi_Name";
const char* WIFI_PASSWORD = "Your_WiFi_Password";
```

### 5. Upload the Code
1. Connect ESP32 to your computer via USB
2. In Arduino IDE:
   - Select Board: "ESP32 Dev Module"
   - Select Port: (the COM port your ESP32 is connected to)
   - Upload the `oil_monitor.ino` sketch

### 6. Monitor Serial Output
After uploading, open Serial Monitor (Tools → Serial Monitor) to see debug output.

## Testing

### 1. Check WiFi Connection
You should see in Serial Monitor:
```
ESP32 Oil Level Monitor Starting...
Connecting to WiFi: Your_WiFi_Name
..........
Connected to WiFi!
IP Address: 192.168.x.x
API URL: http://10.1.64.238:5005/api/oil/update
```

### 2. Check Data Transmission
Every 5 seconds you should see:
```
Distance: XX.XX cm, Level: XX.XX cm, Percentage: XX.XX%, KG: XXX.XX
Sending payload: {...}
Data sent successfully, response code: 200
```

## Troubleshooting

### ESP32 Won't Connect to WiFi
- Check WiFi credentials in `config.h`
- Make sure your WiFi network is 2.4GHz (ESP32 doesn't support 5GHz)
- Try moving closer to the router

### Can't Upload Code
- Press and hold BOOT button while clicking Upload
- Try different USB cable/port
- Check if another program is using the serial port

### Backend Connection Issues
- Make sure your backend is running on port 5005
- Check that your computer's firewall allows connections on port 5005
- Verify the IP address in `config.h` matches your computer's IP

### Ultrasonic Sensor Issues
- Double-check wiring connections
- Make sure TRIG and ECHO pins match the code (GPIO 12 and 14)
- Test sensor with a simple distance measurement sketch first

## Advanced Configuration

### Multiple ESP32 Devices
To add more devices:
1. Change `DEVICE_ID` in `config.h` for each ESP32
2. Update the backend to handle multiple device IDs
3. Add them to your database

### Tank Calibration
Adjust these values in `oil_monitor.ino`:
```cpp
const float TANK_HEIGHT_CM = 200.0; // Your actual tank height
const float MAX_CAPACITY_KG = 1000.0; // Your actual tank capacity
```

### NTP Time Synchronization
Add this to setup() for accurate timestamps:
```cpp
configTime(0, 0, "pool.ntp.org");
```

## Monitoring Your ESP32

Once connected, you can:
1. View real-time data in your web dashboard
2. Monitor device status and health
3. Receive alerts for low oil levels
4. Analyze usage patterns with the analytics dashboard

Your ESP32 will now automatically send oil level data every 5 seconds to your backend!