#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "config.h"

// Optional display choices: uncomment the one you have and make sure you
// have the proper libraries installed in your Arduino/PlatformIO environment.
// #define USE_I2C_LCD
#define USE_SSD1306_OLED

#ifdef USE_I2C_LCD
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#endif

#ifdef USE_SSD1306_OLED
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#endif

#include <Keypad.h>
#include <EEPROM.h>
#include <esp_task_wdt.h>
#include <Preferences.h>
/*
  Oil Monitor Firmware
  ---------------------
  - Ultrasonic sensor pins: TRIG_PIN (GPIO 4), ECHO_PIN (GPIO 16)
  - 4x4 Keypad rows: GPIO 32, 33, 25, 26
  - 4x4 Keypad cols: GPIO 27, 14, 12, 13
  - Pump relay pin: GPIO 15 (active HIGH by default; change if using active-low relay)
  - Display: either SSD1306 OLED (I2C 0x3C) or I2C LCD (0x27). Edit defines at top.
  - Input keys: digits 0-9, 'D' = decimal point, '#' = confirm (start pump), '*' = backspace, 'C' = clear, 'B' = stop pump
  - Enter amount in liters (L) using keypad, press '#' to confirm.
  - The pump runs for duration computed from amount and pumpFlowRateLpm constant (L/min).
  - Safety: the pump will not start if tank doesn't have enough oil (based on last reading and OIL_DENSITY_KG_PER_L)
  - Configure WIFI_SSID and WIFI_PASSWORD and API_URL/DEVICE_* in firmware/config.h
*/



// Ultrasonic sensor pins
// Ultrasonic sensor pins (can be changed if you need those pins for keypad)
#define TRIG_PIN 4
#define ECHO_PIN 16

// Tank configuration
const float TANK_HEIGHT_CM = 200.0; // Example: 200 cm
const float MAX_CAPACITY_KG = 1000.0; // Example: 1000 kg

// Timing
const unsigned long READ_INTERVAL = 5000; // 5 seconds
unsigned long lastReadTime = 0;
#define USE_FLOW_SENSOR
// Pump related
#define PUMP_PIN 15
bool pumpActive = false;
unsigned long pumpStartMillis = 0;
unsigned long pumpDurationMs = 0;
float targetLiters = 0.0;
float pumpFlowRateLpm = 1.0; // adjust to your pump, default 1 liter/minute
// Flow sensor settings
#ifdef USE_FLOW_SENSOR
#define FLOW_PIN 34
volatile unsigned long flowPulseCount = 0;
unsigned long targetPulseCount = 0;
unsigned long lastPulseTime = 0;
// pulses per liter for common YF-S201 is ~450; default is 450 pulses per liter
float pulsesPerLiter = 450.0;
#endif
// Flow sensor (optional turbine/pulse type)
#define USE_FLOW_SENSOR
#ifdef USE_FLOW_SENSOR
#define FLOW_SENSOR_PIN 34 // GPIO for pulse input
volatile unsigned long flowPulseCount = 0;
unsigned long lastFlowPulseMillis = 0;
unsigned long targetPulseCount = 0;
float pulsesPerLiter = 450.0; // default calibration (change to your flow sensor)
bool usePulseControl = true;
#endif

// Keypad settings (4x4 example) - change pins to match your wiring
const byte ROWS = 4;
const byte COLS = 4;
char keysArr[ROWS][COLS] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};

// Wire these to the chosen GPIO pins
byte rowPins[ROWS] = {32, 33, 25, 26};
byte colPins[COLS] = {27, 14, 12, 13};

Keypad keypad = Keypad(makeKeymap(keysArr), rowPins, colPins, ROWS, COLS);
Preferences prefs;

// Display objects
#ifdef USE_I2C_LCD
LiquidCrystal_I2C lcd(0x27, 16, 2);
#endif

#ifdef USE_SSD1306_OLED
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);
#endif

String inputBuffer = ""; // number input from keypad
unsigned long lastDisplayUpdate = 0;
const unsigned long DISPLAY_UPDATE_INTERVAL = 250; // ms
float lastLevelCm = 0.0;
float lastKgRemaining = 0.0;
const float OIL_DENSITY_KG_PER_L = 0.9; // typical density
unsigned long lastPumpEndMillis = 0;
unsigned long pumpCooldownMs = 10000; // default 10s cooldown between runs (configurable)
unsigned long stallTimeoutMs = 5000;  // default stall timeout for flow pulses (configurable)

// Flow sensor configuration (pulse-based)
// Using GPIO 34 (input-only on ESP32) for turbine/pulse sensor
#define FLOW_SENSOR_PIN 34
volatile unsigned long flowPulseCount = 0;
float litersPerPulse = 0.0025; // adjust to your sensor calibration (L/pulse)
// Admin menu / PIN and EEPROM persistence ----------------------------------
const char* ADMIN_PIN = "1234"; // keypad PIN to enter admin menu
bool adminMode = false;
enum AdminField { ADM_NONE, ADM_LPP, ADM_DENSITY, ADM_COOLDOWN };
AdminField adminEditing = ADM_NONE;
String adminInput = "";

struct ConfigData {
  float litersPerPulse;
  float oilDensityKgPerL;
  unsigned long pumpCooldownMs;
  unsigned long stallTimeoutMs;
  uint32_t crc;
};

uint32_t configCrc(const ConfigData& c) {
  const uint8_t* p = (const uint8_t*)&c;
  size_t n = sizeof(ConfigData) - sizeof(uint32_t);
  uint32_t crc = 0xFFFFFFFF;
  for (size_t i = 0; i < n; i++) {
    crc ^= p[i];
    for (int j = 0; j < 8; j++) {
      if (crc & 1) crc = (crc >> 1) ^ 0xEDB88320; else crc >>= 1;
    }
  }
  return ~crc;
}

void loadConfig() {
  EEPROM.begin(128);
  ConfigData c;
  EEPROM.get(0, c);
  if (c.crc == configCrc(c)) {
    litersPerPulse = c.litersPerPulse;
    // guard against nonsense values
    if (litersPerPulse <= 0 || litersPerPulse > 1.0f) litersPerPulse = 0.0025f;
    // oil density
    if (c.oilDensityKgPerL > 0.3f && c.oilDensityKgPerL < 1.5f) {
      *(float*)&OIL_DENSITY_KG_PER_L = c.oilDensityKgPerL; // not ideal for const; we mirror via lastKgRemaining calc
    }
    pumpCooldownMs = c.pumpCooldownMs ? c.pumpCooldownMs : pumpCooldownMs;
    stallTimeoutMs = c.stallTimeoutMs ? c.stallTimeoutMs : stallTimeoutMs;
  }
}

void saveConfig() {
  ConfigData c;
  c.litersPerPulse = litersPerPulse;
  c.oilDensityKgPerL = OIL_DENSITY_KG_PER_L;
  c.pumpCooldownMs = pumpCooldownMs;
  c.stallTimeoutMs = stallTimeoutMs;
  c.crc = configCrc(c);
  EEPROM.put(0, c);
  EEPROM.commit();
}
unsigned long targetPulses = 0;
unsigned long lastPulseMillis = 0;
const unsigned long PULSE_STALL_TIMEOUT_MS = 3000; // if no pulses within this time while pumping -> stop as stuck

void IRAM_ATTR onFlowPulse() {
  flowPulseCount++;
  lastPulseMillis = millis();
}
// admin/persistence
bool adminMode = false;
String adminStep = "";
unsigned long lastPumpEndMillis = 0;
const unsigned long MIN_RESTART_INTERVAL_MS = 30 * 1000; // 30 seconds
// pump stuck detection
const unsigned long STUCK_DETECT_MS = 5000; // 5 seconds after start, check if pulses exist
// WiFi disconnect safety
bool wifiSafetyStopEnabled = true;
// Current sensor optional
#define USE_CURRENT_SENSOR
#ifdef USE_CURRENT_SENSOR
#define CURRENT_SENSOR_PIN 35
const int CURRENT_THRESHOLD = 1800; // ADC threshold; tune per sensor
#endif
// Safety & admin
const unsigned long MIN_START_INTERVAL_MS = 30 * 1000; // 30 seconds between starts
unsigned long lastStartAttempt = 0;
const unsigned long MAX_PUMP_DURATION_MS = 10 * 60 * 1000; // 10 minutes max
bool wifiRequiredForPump = true;
// Current sense (optional)
#define USE_CURRENT_SENSE
#ifdef USE_CURRENT_SENSE
#define PUMP_CURRENT_PIN 35 // ADC pin
const float CURRENT_THRESHOLD = 2.0; // amps, change as appropriate
#endif

// Function to read ultrasonic distance
float readUltrasonicDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH);
  float distance = duration * 0.034 / 2; // cm
  return distance;
}

// Function to calculate oil level
void calculateOilLevel(float distance, float& level_cm, float& percentage, float& kg_remaining) {
  level_cm = TANK_HEIGHT_CM - distance;
  if (level_cm < 0) level_cm = 0;
  percentage = (level_cm / TANK_HEIGHT_CM) * 100.0;
  // Assuming linear density, kg_remaining = (level_cm / TANK_HEIGHT_CM) * MAX_CAPACITY_KG
  kg_remaining = (level_cm / TANK_HEIGHT_CM) * MAX_CAPACITY_KG;
}

// Function to send data to backend
void sendDataToBackend(float level_cm, float percentage, float kg_remaining) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected");
    return;
  }

  HTTPClient http;
  http.begin(API_URL);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-DEVICE-TOKEN", DEVICE_TOKEN);

  StaticJsonDocument<300> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["location"] = "Main Kitchen"; // Example location
  doc["level_cm"] = level_cm;
  doc["percentage"] = percentage;
  doc["kg_remaining"] = kg_remaining;
  doc["flow_rate_lpm"] = 0.0; // Will be calculated from level changes
  doc["timestamp"] = millis(); // Use NTP for real timestamp if needed

  String payload;
  serializeJson(doc, payload);

  Serial.println("Sending payload: " + payload);

  int httpResponseCode = http.POST(payload);
  if (httpResponseCode > 0) {
    Serial.println("Data sent successfully, response code: " + String(httpResponseCode));
    String response = http.getString();
    Serial.println("Response: " + response);
  } else {
    Serial.println("Error sending data, response code: " + String(httpResponseCode));
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  Serial.println("ESP32 Oil Level Monitor Starting...");

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(PUMP_PIN, OUTPUT);
  digitalWrite(PUMP_PIN, LOW);
  #ifdef USE_SSD1306_OLED
  Wire.begin();
  #endif
  #ifdef USE_I2C_LCD
  Wire.begin();
  #endif
  initDisplay();
  loadConfig();
  // Watchdog: 10s timeout (covers WiFi & loop)
  esp_task_wdt_init(10, true);
  esp_task_wdt_add(NULL);

  // Flow sensor setup
  pinMode(FLOW_SENSOR_PIN, INPUT);
  attachInterrupt(digitalPinToInterrupt(FLOW_SENSOR_PIN), onFlowPulse, RISING);
  // Start preferences
  prefs.begin("oilmon", false);
  pumpFlowRateLpm = prefs.getFloat("flowRate", pumpFlowRateLpm);
  pulsesPerLiter = prefs.getFloat("pulsesPerL", pulsesPerLiter);
  // Read density
  float density = prefs.getFloat("density", OIL_DENSITY_KG_PER_L);
  // if saved density differs, store into variable
  // Note: we leave OIL_DENSITY_KG_PER_L as a const; allow override using a variable
  // Add variable for runtime
  // Use lastKgRemaining and other variables

  // Connect to WiFi
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(1000);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nConnected to WiFi!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("API URL: ");
    Serial.println(API_URL);
    // Show IP on display
    char ipBuf[32];
    snprintf(ipBuf, sizeof(ipBuf), "%s", WiFi.localIP().toString().c_str());
    updateDisplayMain("Connected:", ipBuf);
  } else {
    Serial.println("\nFailed to connect to WiFi!");
  }

#ifdef USE_FLOW_SENSOR
  // attach interrupt for flow sensor
  pinMode(FLOW_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(FLOW_PIN), [](){ flowPulseCount++; lastPulseTime = millis(); }, RISING);
#endif
#ifdef USE_CURRENT_SENSOR
  pinMode(CURRENT_SENSOR_PIN, INPUT);
#endif
}

// Initialize display (SSD1306 or I2C LCD)
void initDisplay() {
  #ifdef USE_I2C_LCD
  lcd.init();
  lcd.backlight();
  lcd.clear();
  #endif
  #ifdef USE_SSD1306_OLED
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("SSD1306 allocation failed"));
  }
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  // print initial splash
  display.setCursor(0,0);
  display.println("Oil Level Monitor");
  display.display();
  delay(600);
  #endif
}

// Admin mode support: enter admin by pressing and holding 'A' for 2 seconds
bool adminMode = false;
unsigned long adminStartMillis = 0;
const unsigned long ADMIN_LONG_PRESS_MS = 2000;
int adminMenuState = 0; // 0 = none, 1 = edit flow rate, 2 = edit density

void enterAdminMode() {
  adminMode = true;
  adminMenuState = 0;
  updateDisplayMain("Admin Mode:", "1:flow 2:density");
  Serial.println("Entered Admin Mode");
}

void exitAdminMode() {
  adminMode = false;
  adminMenuState = 0;
  updateDisplayMain("Admin Exit"," ");
  Serial.println("Exited Admin Mode");
}

void adminHandleKey(char key) {
  if (key == 'C') { // exit
    exitAdminMode();
    return;
  }
  if (adminMenuState == 0) {
    if (key == '1') {
      adminMenuState = 1;
      inputBuffer = String(pumpFlowRateLpm);
      updateDisplayMain("Edit flow (L/min):", inputBuffer.c_str());
    } else if (key == '2') {
      adminMenuState = 2;
      inputBuffer = String(OIL_DENSITY_KG_PER_L, 2);
      updateDisplayMain("Edit density (kg/L):", inputBuffer.c_str());
    }
  } else {
    // Editing a numeric value
    if (key >= '0' && key <= '9') {
      inputBuffer += key;
      updateDisplayMain("Editing...", inputBuffer.c_str());
    } else if (key == 'D') {
      if (inputBuffer.indexOf('.') == -1) inputBuffer += '.';
      updateDisplayMain("Editing...", inputBuffer.c_str());
    } else if (key == '*') { // backspace
      if (inputBuffer.length()) inputBuffer.remove(inputBuffer.length()-1);
      updateDisplayMain("Editing...", inputBuffer.c_str());
    } else if (key == '#') { // confirm
      float v = inputBuffer.toFloat();
      if (adminMenuState == 1 && v > 0) {
        pumpFlowRateLpm = v;
      } else if (adminMenuState == 2 && v > 0) {
        OIL_DENSITY_KG_PER_L = v;
      }
      inputBuffer = "";
      adminMenuState = 0;
      updateDisplayMain("Saved", "");
    }
  }
}

void updateDisplayMain(const char* line1, const char* line2) {
  #ifdef USE_I2C_LCD
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1);
  lcd.setCursor(0, 1);
  lcd.print(line2);
  #endif
  #ifdef USE_SSD1306_OLED
  display.clearDisplay();
  display.setCursor(0,0);
  display.setTextSize(1);
  display.print(line1);
  display.setCursor(0, 16);
  display.setTextSize(1);
  display.print(line2);
  display.display();
  #endif
}

void updateNumericInputDisplay() {
  String line1 = "Enter amount (L):";
  String line2 = inputBuffer.length() ? inputBuffer : "0";
  updateDisplayMain(line1.c_str(), line2.c_str());
}

// Send pump event to backend (start/stop)
void sendPumpEventToBackend(bool start, float liters) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected, can't send pump event");
    return;
  }
  HTTPClient http;
  String url = String(API_URL);
  int apiIndex = url.indexOf("/api");
  String base = apiIndex >= 0 ? url.substring(0, apiIndex + 4) : url; // keep /api
  String endpoint = base + "/devices/pump-event";
  http.begin(endpoint);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-DEVICE-TOKEN", DEVICE_TOKEN);
  StaticJsonDocument<200> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["action"] = start ? "start" : "stop";
  doc["liters"] = liters;
  doc["timestamp"] = millis();
  String payload;
  serializeJson(doc, payload);
  int code = http.POST(payload);
  if (code > 0) {
    Serial.println("Pump event sent, code: " + String(code));
    Serial.println(http.getString());
  } else {
    Serial.println("Pump event failed: " + String(code));
  }
  http.end();
}

void startPump(float liters) {
  if (pumpActive) return;
  if (liters <= 0) return;
  // Safety: Wi-Fi must be connected
  if (WiFi.status() != WL_CONNECTED) {
    updateDisplayMain("WiFi error", "Cannot start pump");
    Serial.println("Refusing to start pump: WiFi not connected");
    return;
  }
  // Safety: cooldown between runs
  if (millis() - lastPumpEndMillis < pumpCooldownMs) {
    unsigned long remain = (pumpCooldownMs - (millis() - lastPumpEndMillis)) / 1000;
    char buf[32]; snprintf(buf, sizeof(buf), "Cooldown %lu s", remain);
    updateDisplayMain("Wait before run", buf);
    Serial.println("Refusing to start pump: cooldown active");
    return;
  }
  float neededKg = liters * OIL_DENSITY_KG_PER_L;
  if (neededKg > lastKgRemaining) {
    Serial.println("Insufficient oil to pump requested amount");
    // Show a message on the display for user
    char buf1[32];
    snprintf(buf1, sizeof(buf1), "Insufficient: %.1f L", liters);
    updateDisplayMain("Error:", buf1);
    return;
  }
  targetLiters = liters;
  // Switch to pulse-based control: compute target pulses
  targetPulses = (unsigned long)(liters / litersPerPulse);
  flowPulseCount = 0;
  lastPulseMillis = millis();
  pumpStartMillis = millis();
  pumpActive = true;
  digitalWrite(PUMP_PIN, HIGH); // assume HIGH turns pump on — change if your relay is active LOW
  Serial.println("Pump started for " + String(liters) + " L (target pulses: " + String(targetPulses) + ")");
  sendPumpEventToBackend(true, liters);
}

void stopPump() {
  if (!pumpActive) return;
  pumpActive = false;
  digitalWrite(PUMP_PIN, LOW);
  float elapsedMs = millis() - pumpStartMillis;
  float litersPumped = (elapsedMs / 60000.0) * pumpFlowRateLpm;
  // Prefer pulse-based pumped value if available
  float litersPumpedPulse = flowPulseCount * litersPerPulse;
  if (litersPumpedPulse > 0.0) litersPumped = litersPumpedPulse;
  Serial.println("Pump stopped, liters pumped ~" + String(litersPumped, 3));
  sendPumpEventToBackend(false, litersPumped);
  targetLiters = 0.0;
  lastPumpEndMillis = millis();
}

void loop() {
  if (millis() - lastReadTime >= READ_INTERVAL) {
    lastReadTime = millis();
    
    float distance = readUltrasonicDistance();
    // Apply simple median filter if needed, but for simplicity, use raw
    float level_cm, percentage, kg_remaining;
    calculateOilLevel(distance, level_cm, percentage, kg_remaining);
    lastLevelCm = level_cm;
    lastKgRemaining = kg_remaining;
    
    Serial.printf("Distance: %.2f cm, Level: %.2f cm, Percentage: %.2f%%, KG: %.2f\n", distance, level_cm, percentage, kg_remaining);
    
    sendDataToBackend(level_cm, percentage, kg_remaining);
  }
  
  // Handle WiFi reconnect
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.reconnect();
  }
  
  delay(100);
  // -- Keypad and pump handling (non-blocking) --
  char key = keypad.getKey();
  if (key) {
    Serial.println(String("Key: ") + key);
    // Admin menu entry: press 'A', then enter PIN and '#'
    if (!adminMode && key == 'A') { adminMode = true; adminEditing = ADM_NONE; adminInput = ""; updateDisplayMain("Admin PIN:", ""); return; }
    if (adminMode) {
      if (key >= '0' && key <= '9') { adminInput += key; updateDisplayMain("Admin PIN:", adminInput.c_str()); return; }
      if (key == '#') {
        if (adminEditing == ADM_NONE) {
          if (adminInput == ADMIN_PIN) {
            // Enter admin menu
            adminInput = "";
            updateDisplayMain("1:L/P 2:Dens 3:Cool", "4:Stall  #:Exit");
            adminEditing = ADM_NONE; // waiting selection
          } else { updateDisplayMain("PIN wrong", "Exit(#) or retry"); adminInput = ""; }
          return;
        } else {
          // Save current editing value
          float val = adminInput.toFloat();
          if (adminEditing == ADM_LPP && val > 0.00001f && val < 1.0f) { litersPerPulse = val; }
          else if (adminEditing == ADM_DENSITY && val > 0.3f && val < 1.5f) { *(float*)&OIL_DENSITY_KG_PER_L = val; }
          else if (adminEditing == ADM_COOLDOWN && val >= 0.0f) { pumpCooldownMs = (unsigned long)(val * 1000.0f); }
          else if (adminEditing == ADM_COOLDOWN && val < 0.0f) { pumpCooldownMs = 0; }
          else if (adminEditing == ADM_NONE) { /* ignore */ }
          else { stallTimeoutMs = (unsigned long)(val * 1000.0f); }
          saveConfig();
          adminEditing = ADM_NONE; adminInput = "";
          updateDisplayMain("Saved", "1:L/P 2:D 3:C 4:S");
          return;
        }
      }
      if (key == '1') { adminEditing = ADM_LPP; adminInput = ""; updateDisplayMain("Liters/Pulse:", "Enter and #"); return; }
      if (key == '2') { adminEditing = ADM_DENSITY; adminInput = ""; updateDisplayMain("Density kg/L:", "Enter and #"); return; }
      if (key == '3') { adminEditing = ADM_COOLDOWN; adminInput = ""; updateDisplayMain("Cooldown sec:", "Enter and #"); return; }
      if (key == '4') { adminEditing = (AdminField)4; adminInput = ""; updateDisplayMain("Stall timeout s:", "Enter and #"); return; }
      if (key == 'C') { adminMode = false; adminEditing = ADM_NONE; adminInput = ""; updateDisplayMain("Exit admin", ""); return; }
      // ignore other keys in admin mode
      return;
    }
    if (key >= '0' && key <= '9') {
      if (inputBuffer.length() < 8) inputBuffer += key;
    } else if (key == 'D') { // decimal point key (mapped to 'D' on keypad)
      // Append a decimal point if not already present
      if (inputBuffer.indexOf('.') == -1) {
        if (!inputBuffer.length()) inputBuffer = "0.";
        else inputBuffer += '.';
      }
    } else if (key == '*') { // backspace
      if (inputBuffer.length()) inputBuffer.remove(inputBuffer.length()-1);
    } else if (key == 'B') { // emergency stop or cancel pump
      if (pumpActive) stopPump();
    } else if (key == '#') { // confirm
      if (inputBuffer.length()) {
        float amount = inputBuffer.toFloat();
        if (amount > 0.0) {
          startPump(amount);
          inputBuffer = ""; // clear after start
        } else {
          Serial.println("Invalid amount");
        }
      }
    } else if (key == 'C') { // clear
      inputBuffer = "";
    }
  }

  // Pump state progression
  if (pumpActive) {
    unsigned long now = millis();
    // Pulse-based termination
    if (flowPulseCount >= targetPulses) {
      stopPump();
    } else {
      // Stall detection: if running but no pulses for timeout -> stop as safety
      if ((now - lastPulseMillis) > PULSE_STALL_TIMEOUT_MS) {
        Serial.println("Pump stall or no flow detected — stopping");
        stopPump();
      } else {
        // Update display with remaining liters using pulses
        float pumped = flowPulseCount * litersPerPulse;
        float remaining = targetLiters - pumped;
        if (remaining < 0) remaining = 0.0;
        char buf1[32];
        char buf2[32];
        snprintf(buf1, sizeof(buf1), "Pumping: %.2f L", targetLiters);
        snprintf(buf2, sizeof(buf2), "Remaining: %.2f L", remaining);
        updateDisplayMain(buf1, buf2);
      }
    }
  } else {
    // Not pumping; update display occasionally with input buffer or readings
    if (millis() - lastDisplayUpdate >= DISPLAY_UPDATE_INTERVAL) {
      lastDisplayUpdate = millis();
      if (inputBuffer.length() > 0) {
        updateNumericInputDisplay();
      } else {
        // Show default metrics (last measured level)
        char buf1[32];
        char buf2[32];
        snprintf(buf1, sizeof(buf1), "Level: %.1f cm", lastLevelCm);
        snprintf(buf2, sizeof(buf2), "Enter L for pump");
        updateDisplayMain(buf1, buf2);
      }
    }
  }
}

#ifdef USE_FLOW_SENSOR
void IRAM_ATTR flowPulseISR() {
  flowPulseCount++;
  lastFlowPulseMillis = millis();
}
#endif