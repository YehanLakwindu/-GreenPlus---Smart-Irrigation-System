import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase, DEVICE_ID } from '../config/supabase';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const [sensorData, setSensorData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestData();
    
    const subscription = supabase
      .channel('greenplus_sensor_data')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'sensor_data' },
        (payload) => {
          if (payload.new.device_id === DEVICE_ID) {
            setSensorData(payload.new);
          }
        }
      )
      .subscribe();

    const interval = setInterval(fetchLatestData, 30000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const fetchLatestData = async () => {
    try {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .eq('device_id', DEVICE_ID)
        .order('timestamp', { ascending: false })
        .limit(1);

      if (error) throw error;
      
      if (data && data.length > 0) {
        setSensorData(data[0]);
      }
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to fetch data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getSoilStatus = (moisture) => {
    if (moisture >= 60) return { text: '💧 Well Watered', color: '#2196F3', bgColor: '#e3f2fd' };
    if (moisture >= 40) return { text: '🌱 Good Moisture', color: '#4CAF50', bgColor: '#e8f5e8' };
    if (moisture >= 20) return { text: '🏜️ Needs Water', color: '#FF9800', bgColor: '#fff3e0' };
    return { text: '🔥 Very Dry', color: '#F44336', bgColor: '#ffebee' };
  };

  const getRainStatus = (rainLevel) => {
    if (rainLevel < 30) return { text: '🌧️ Heavy Rain', color: '#2196F3' };
    if (rainLevel < 50) return { text: '🌦️ Light Rain', color: '#03A9F4' };
    if (rainLevel < 70) return { text: '☁️ Cloudy', color: '#607D8B' };
    return { text: '☀️ Clear Weather', color: '#FFC107' };
  };

  // FIXED - Water pump status function - REVERSED LOGIC
  const getWaterPumpStatus = () => {
    if (!sensorData) return { text: 'Unknown', color: '#666', icon: 'help', bgColor: '#f5f5f5' };
    
    if (sensorData.pump_active) {
      return { 
        text: '⏹️ PUMP STOPPED', 
        color: '#666', 
        icon: 'stop',
        bgColor: '#f5f5f5',
        subtext: 'Pump is idle'
      };
    } else {
      return { 
        text: '💧 WATERING ACTIVE', 
        color: '#4CAF50', 
        icon: 'opacity',
        bgColor: '#e8f5e8',
        subtext: 'Pump is running'
      };
    }
  };

  const getIrrigationStatus = () => {
    if (!sensorData) return { text: 'Unknown', color: '#666', icon: 'help' };
    
    if (sensorData.irrigation_mode === 'manual') {
      return { text: 'Manual Mode', color: '#FF9800', icon: 'pan-tool' };
    } else {
      return { text: 'Auto Monitoring', color: '#4CAF50', icon: 'autorenew' };
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="eco" size={64} color="#4CAF50" />
        <Text style={styles.loadingText}>Loading GreenPlus data...</Text>
      </View>
    );
  }

  if (!sensorData) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="cloud-off" size={64} color="#666" />
        <Text style={styles.noDataText}>No data available</Text>
        <Text style={styles.subText}>Make sure your GreenPlus device is connected</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchLatestData}>
          <MaterialIcons name="refresh" size={20} color="#fff" />
          <Text style={styles.retryButtonText}>Retry Connection</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const soilStatus = getSoilStatus(sensorData.soil_moisture);
  const rainStatus = getRainStatus(sensorData.rain_level);
  const irrigationStatus = getIrrigationStatus();
  const waterPumpStatus = getWaterPumpStatus(); // FIXED - Get correct pump status

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={fetchLatestData}
            colors={['#4CAF50']}
          />
        }
      >
        {/* Header Card */}
        <View style={styles.headerCard}>
          <Text style={styles.title}>🌱 GreenPlus System</Text>
          <Text style={styles.subtitle}>
            Last updated: {sensorData.timestamp ? formatTime(sensorData.timestamp) : 'Unknown'}
          </Text>
        </View>

        {/* Animal Alert */}
        {sensorData.animal_detected && (
          <View style={styles.alertCard}>
            <MaterialIcons name="pets" size={32} color="#F44336" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Animal Detected!</Text>
              <Text style={styles.alertText}>Motion sensor detected movement</Text>
              <Text style={styles.alertSubtext}>
                Buzzer: {sensorData.buzzer_active ? '🔊 Active' : '🔇 Inactive'}
              </Text>
            </View>
          </View>
        )}

        {/* FIXED - Water Pump Status (Big Card) */}
        <View style={[styles.card, { backgroundColor: waterPumpStatus.bgColor }]}>
          <View style={styles.cardHeader}>
            <MaterialIcons name={waterPumpStatus.icon} size={28} color={waterPumpStatus.color} />
            <Text style={styles.cardTitle}>Water Pump Status</Text>
          </View>
          <Text style={[styles.pumpStatusBig, { color: waterPumpStatus.color }]}>
            {waterPumpStatus.text}
          </Text>
          <Text style={styles.cardDescription}>
            {waterPumpStatus.subtext} • Pump: {sensorData.pump_active ? 'Stopped' : 'Running'} • Mode: {sensorData.irrigation_mode || 'auto'}
          </Text>
          
          {/* Show pump runtime if active */}
          {!sensorData.pump_active && (
            <View style={styles.pumpActiveIndicator}>
              <MaterialIcons name="access-time" size={16} color="#4CAF50" />
              <Text style={styles.pumpActiveText}>Currently watering...</Text>
            </View>
          )}
        </View>

        {/* Irrigation Status */}
        <View style={[styles.card, { backgroundColor: irrigationStatus.color + '15' }]}>
          <View style={styles.cardHeader}>
            <MaterialIcons name={irrigationStatus.icon} size={24} color={irrigationStatus.color} />
            <Text style={styles.cardTitle}>Irrigation Mode</Text>
          </View>
          <Text style={[styles.statusValue, { color: irrigationStatus.color }]}>
            {irrigationStatus.text}
          </Text>
          <Text style={styles.cardDescription}>
            System is running in {sensorData.irrigation_mode} mode
          </Text>
        </View>

        {/* Temperature & Humidity */}
        <View style={styles.row}>
          <View style={[styles.card, styles.halfCard]}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="thermostat" size={24} color="#FF5722" />
              <Text style={styles.cardTitle}>Temperature</Text>
            </View>
            <Text style={styles.cardValue}>{sensorData.temperature.toFixed(1)}°C</Text>
          </View>
          
          <View style={[styles.card, styles.halfCard]}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="water-drop" size={24} color="#2196F3" />
              <Text style={styles.cardTitle}>Humidity</Text>
            </View>
            <Text style={styles.cardValue}>{sensorData.humidity.toFixed(1)}%</Text>
          </View>
        </View>

        {/* Soil Moisture */}
        <View style={[styles.card, { backgroundColor: soilStatus.bgColor }]}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="eco" size={24} color={soilStatus.color} />
            <Text style={styles.cardTitle}>Soil Moisture</Text>
          </View>
          <Text style={styles.cardValue}>{sensorData.soil_moisture}%</Text>
          <Text style={[styles.cardStatus, { color: soilStatus.color }]}>
            {soilStatus.text}
          </Text>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { backgroundColor: '#e0e0e0' }]}>
              <View style={[
                styles.progressFill, 
                { 
                  width: `${sensorData.soil_moisture}%`,
                  backgroundColor: soilStatus.color
                }
              ]} />
            </View>
          </View>
          <View style={styles.thresholdLabels}>
            <Text style={styles.thresholdLabel}>40% Start</Text>
            <Text style={styles.thresholdLabel}>60% Stop</Text>
          </View>
        </View>

        {/* Weather */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="grain" size={24} color={rainStatus.color} />
            <Text style={styles.cardTitle}>Weather</Text>
          </View>
          <Text style={styles.cardValue}>{sensorData.rain_level}%</Text>
          <Text style={[styles.cardStatus, { color: rainStatus.color }]}>
            {rainStatus.text}
          </Text>
        </View>

        {/* Motion & Buzzer */}
        <View style={styles.row}>
          <View style={[styles.card, styles.halfCard]}>
            <MaterialIcons name="visibility" size={20} color="#666" />
            <Text style={styles.statLabel}>Motion</Text>
            <Text style={styles.statValue}>
              {sensorData.animal_detected ? 'Detected' : 'None'}
            </Text>
          </View>
          
          <View style={[styles.card, styles.halfCard]}>
            <MaterialIcons name="volume-up" size={20} color="#666" />
            <Text style={styles.statLabel}>Buzzer</Text>
            <Text style={styles.statValue}>
              {sensorData.buzzer_active ? 'Active' : 'Quiet'}
            </Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  scrollView: { flex: 1, padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fa', padding: 20 },
  loadingText: { fontSize: 18, color: '#333', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  noDataText: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  subText: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 8 },
  retryButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, marginTop: 20 },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  headerCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#666' },
  alertCard: { backgroundColor: '#ffebee', borderLeftWidth: 5, borderLeftColor: '#F44336', borderRadius: 12, padding: 16, marginBottom: 16, flexDirection: 'row', alignItems: 'center', elevation: 3 },
  alertContent: { flex: 1, marginLeft: 16 },
  alertTitle: { fontSize: 18, fontWeight: 'bold', color: '#d32f2f', marginBottom: 4 },
  alertText: { fontSize: 14, color: '#d32f2f', marginBottom: 4 },
  alertSubtext: { fontSize: 12, color: '#666' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 20, elevation: 3, marginBottom: 16 },
  halfCard: { width: (width - 48) / 2, alignItems: 'center' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginLeft: 8 },
  cardValue: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  cardStatus: { fontSize: 16, fontWeight: '500', marginBottom: 12 },
  cardDescription: { fontSize: 14, color: '#666', fontStyle: 'italic' },
  statusValue: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  
  // FIXED - New pump status styles
  pumpStatusBig: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 8,
    textAlign: 'center'
  },
  pumpActiveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#e8f5e8',
    borderRadius: 6
  },
  pumpActiveText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 4
  },
  
  progressBarContainer: { marginBottom: 8 },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  thresholdLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  thresholdLabel: { fontSize: 12, color: '#666', fontWeight: '500' },
  statLabel: { fontSize: 14, color: '#666', marginTop: 8, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '600', color: '#333' },
});