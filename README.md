# 🌱 GreenPlus - Smart Irrigation System

A comprehensive React Native mobile application for monitoring and controlling automated plant irrigation systems. Built with Expo and Supabase for real-time IoT sensor data management.

## 📱 Features

### 🏠 Dashboard
- **Real-time sensor monitoring** - Live data from temperature, humidity, soil moisture, and rain sensors
- **Smart irrigation status** - Visual indicators for pump activity and irrigation mode
- **Animal detection alerts** - Motion sensor integration with buzzer notifications
- **Weather monitoring** - Rain level detection and weather status updates
- **Auto-refresh** - Real-time data updates every 30 seconds

### ⚙️ Controls
- **Irrigation mode toggle** - Switch between automatic and manual watering
- **Manual pump control** - Direct water pump on/off control
- **Configurable thresholds** - Set custom soil moisture levels (start/stop watering)
- **Buzzer settings** - Enable/disable animal deterrent alerts
- **Pump timing** - Adjustable watering duration and cooldown periods

### 📊 Charts & Analytics
- **Historical data visualization** - Track sensor trends over time
- **Soil moisture graphs** - Monitor watering effectiveness
- **Temperature & humidity trends** - Environmental condition tracking
- **Irrigation activity logs** - Pump operation history

### 📋 Activity Logs
- **System event history** - Complete log of all irrigation activities
- **Sensor data records** - Historical sensor readings with timestamps
- **Alert notifications** - Animal detection and system alert logs

## 🛠️ Technology Stack

- **Framework:** React Native with Expo
- **Database:** Supabase (PostgreSQL with real-time subscriptions)
- **Navigation:** React Navigation v7
- **Charts:** React Native Chart Kit
- **Icons:** Material Icons (@expo/vector-icons)
- **Platform:** Cross-platform (iOS, Android, Web)

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Expo Go app (for testing on device)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd GreenPlusApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase**
   - Update `src/config/supabase.js` with your Supabase credentials
   - Set up the required database tables (see Database Schema below)

4. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

5. **Run on device/simulator**
   ```bash
   # iOS Simulator
   npm run ios
   
   # Android Emulator
   npm run android
   
   # Web browser
   npm run web
   ```

## 🗃️ Database Schema

The app requires the following Supabase tables:

### `sensor_data`
```sql
CREATE TABLE sensor_data (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  temperature DECIMAL(5,2),
  humidity DECIMAL(5,2),
  soil_moisture INTEGER,
  rain_level INTEGER,
  animal_detected BOOLEAN DEFAULT FALSE,
  pump_active BOOLEAN DEFAULT FALSE,
  buzzer_active BOOLEAN DEFAULT FALSE,
  irrigation_mode VARCHAR(20) DEFAULT 'auto'
);
```

### `device_controls`
```sql
CREATE TABLE device_controls (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) UNIQUE NOT NULL,
  auto_irrigation BOOLEAN DEFAULT TRUE,
  manual_pump BOOLEAN DEFAULT FALSE,
  buzzer_enabled BOOLEAN DEFAULT TRUE,
  min_soil_moisture INTEGER DEFAULT 40,
  max_soil_moisture INTEGER DEFAULT 60,
  cooldown_seconds INTEGER DEFAULT 20,
  pump_duration_minutes INTEGER DEFAULT 5,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🎯 Device Integration

This app is designed to work with IoT devices that:
- Read soil moisture, temperature, and humidity sensors
- Control water pumps and irrigation systems
- Detect motion/animals with PIR sensors
- Activate buzzers for animal deterrent
- Monitor weather conditions (rain detection)

### Expected Data Flow
1. **IoT Device** → Collects sensor data
2. **Supabase** → Stores data and triggers real-time updates
3. **Mobile App** → Displays data and sends control commands
4. **IoT Device** → Receives commands and updates system state

## 🔧 Configuration

### Environment Variables
Update `src/config/supabase.js`:
```javascript
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
export const DEVICE_ID = 'your_device_id';
```

### Irrigation Thresholds
Default watering thresholds (configurable in app):
- **Start watering:** 40% soil moisture
- **Stop watering:** 60% soil moisture
- **Pump duration:** 5 minutes
- **Cooldown period:** 20 seconds

## 📱 Screenshots

| Dashboard | Controls | Charts |
|-----------|----------|---------|
| Real-time monitoring | System configuration | Data visualization |

## 🚀 Deployment

### Build for Production

**Android APK:**
```bash
expo build:android
```

**iOS IPA:**
```bash
expo build:ios
```

**Web Deploy:**
```bash
expo build:web
npm run deploy
```

## 🧪 Testing

```bash
# Run tests (if configured)
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the 0BSD License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Check the [Expo documentation](https://docs.expo.dev/)
- Review [Supabase documentation](https://supabase.com/docs)

## 📈 Roadmap

- [ ] Weather API integration
- [ ] Multiple device support
- [ ] Push notifications
- [ ] Advanced analytics dashboard
- [ ] Plant-specific watering profiles
- [ ] Water usage tracking
- [ ] Remote system diagnostics

---

**Made with 🌱 for sustainable agriculture**