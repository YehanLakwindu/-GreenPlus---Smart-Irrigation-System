import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase, DEVICE_ID } from '../config/supabase';

export default function ControlsScreen() {
  const [controls, setControls] = useState({
    auto_irrigation: true,
    manual_pump: false,
    buzzer_enabled: true,
    min_soil_moisture: 40,
    max_soil_moisture: 60,
    cooldown_seconds: 20,
    pump_duration_minutes: 5,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchControls();
  }, []);

  const fetchControls = async () => {
    try {
      const { data, error } = await supabase
        .from('device_controls')
        .select('*')
        .eq('device_id', DEVICE_ID);

      if (error) throw error;
      
      if (data && data.length > 0) {
        setControls(data[0]);
      }
    } catch (error) {
      console.error('Error fetching controls:', error);
    }
  };

  const updateControls = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('device_controls')
        .update({
          auto_irrigation: controls.auto_irrigation,
          manual_pump: controls.manual_pump,
          buzzer_enabled: controls.buzzer_enabled,
          min_soil_moisture: parseInt(controls.min_soil_moisture),
          max_soil_moisture: parseInt(controls.max_soil_moisture),
          cooldown_seconds: parseInt(controls.cooldown_seconds),
          pump_duration_minutes: parseInt(controls.pump_duration_minutes),
          updated_at: new Date().toISOString(),
        })
        .eq('device_id', DEVICE_ID);

      if (error) throw error;
      
      Alert.alert('Success! 🎉', 'Settings updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleManualPump = async () => {
    const newPumpState = !controls.manual_pump;
    
    try {
      const { error } = await supabase
        .from('device_controls')
        .update({
          manual_pump: newPumpState,
          updated_at: new Date().toISOString(),
        })
        .eq('device_id', DEVICE_ID);

      if (error) throw error;
      
      setControls({ ...controls, manual_pump: newPumpState });
      
      Alert.alert(
        newPumpState ?  'Pump Stopped 🛑': 'Pump Started 💧', 
        newPumpState ? 'Manual watering activated' : 'Manual watering stopped'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to control pump');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        
        {/* Header */}
        <View style={styles.headerCard}>
          <Text style={styles.title}>⚙️ Settings & Controls</Text>
          <Text style={styles.subtitle}>Configure your irrigation system</Text>
        </View>

        {/* Manual Pump Control - FIXED */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="opacity" size={24} color="#2196F3" />
            <Text style={styles.cardTitle}>Manual Pump Control</Text>
          </View>
          
          <View style={styles.pumpStatusContainer}>
            <Text style={styles.pumpStatusLabel}>Current Status:</Text>
            <Text style={[
              styles.pumpStatusText, 
              { color: controls.manual_pump ? '#4CAF50' : '#666' }
            ]}>
              {controls.manual_pump ? '💧 RUNNING' : '⏹️ STOPPED'}
            </Text>
          </View>
          
          <TouchableOpacity
            style={[
              styles.pumpButton, 
              controls.manual_pump ? styles.pumpButtonStop : styles.pumpButtonStart
            ]}
            onPress={toggleManualPump}
          >
            <MaterialIcons 
              name={controls.manual_pump ? "stop" : "play-arrow"} 
              size={24} 
              color="#fff" 
            />
            <Text style={styles.pumpButtonText}>
              {controls.manual_pump ?  'START WATERING' : 'STOP WATERING'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Auto Irrigation */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="autorenew" size={24} color="#4CAF50" />
            <Text style={styles.cardTitle}>Automatic Irrigation</Text>
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Enable automatic watering</Text>
            <Switch
              value={controls.auto_irrigation}
              onValueChange={(value) => 
                setControls({ ...controls, auto_irrigation: value })
              }
              trackColor={{ false: '#ddd', true: '#4CAF50' }}
            />
          </View>
        </View>

        {/* Soil Moisture Settings */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="eco" size={24} color="#8BC34A" />
            <Text style={styles.cardTitle}>Soil Moisture Thresholds</Text>
          </View>
          
          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Start Watering At</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={controls.min_soil_moisture.toString()}
                  onChangeText={(text) => 
                    setControls({ ...controls, min_soil_moisture: parseInt(text) || 0 })
                  }
                  keyboardType="numeric"
                />
                <Text style={styles.inputUnit}>%</Text>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Stop Watering At</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={controls.max_soil_moisture.toString()}
                  onChangeText={(text) => 
                    setControls({ ...controls, max_soil_moisture: parseInt(text) || 0 })
                  }
                  keyboardType="numeric"
                />
                <Text style={styles.inputUnit}>%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Buzzer Control */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="volume-up" size={24} color="#E91E63" />
            <Text style={styles.cardTitle}>Animal Detection</Text>
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Enable buzzer alerts</Text>
            <Switch
              value={controls.buzzer_enabled}
              onValueChange={(value) => 
                setControls({ ...controls, buzzer_enabled: value })
              }
              trackColor={{ false: '#ddd', true: '#4CAF50' }}
            />
          </View>
          
          <Text style={styles.inputLabel}>Alert Cooldown</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={controls.cooldown_seconds.toString()}
              onChangeText={(text) => 
                setControls({ ...controls, cooldown_seconds: parseInt(text) || 0 })
              }
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>seconds</Text>
          </View>
        </View>

        {/* Pump Duration */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="timer" size={24} color="#FF9800" />
            <Text style={styles.cardTitle}>Pump Duration</Text>
          </View>
          <Text style={styles.inputLabel}>Maximum runtime per cycle</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={controls.pump_duration_minutes.toString()}
              onChangeText={(text) => 
                setControls({ ...controls, pump_duration_minutes: parseInt(text) || 0 })
              }
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>minutes</Text>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.buttonDisabled]}
          onPress={updateControls}
          disabled={loading}
        >
          <MaterialIcons name="save" size={20} color="#fff" />
          <Text style={styles.buttonText}>
            {loading ? 'Saving...' : 'Save Settings'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  scrollView: { flex: 1, padding: 16 },
  headerCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#666' },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginLeft: 8 },
  
  // Pump Status Display
  pumpStatusContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8
  },
  pumpStatusLabel: { 
    fontSize: 16, 
    color: '#333', 
    fontWeight: '500',
    marginRight: 8
  },
  pumpStatusText: { 
    fontSize: 16, 
    fontWeight: 'bold'
  },
  
  // Pump Button Styles
  pumpButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 12 
  },
  pumpButtonStart: { backgroundColor: '#4CAF50' }, // Green for START
  pumpButtonStop: { backgroundColor: '#F44336' },  // Red for STOP
  pumpButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  switchLabel: { fontSize: 16, color: '#333', flex: 1 },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  inputGroup: { flex: 1, marginHorizontal: 4 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  inputLabel: { fontSize: 14, color: '#333', marginBottom: 8, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f9f9f9', textAlign: 'center', flex: 1, marginRight: 8 },
  inputUnit: { fontSize: 14, color: '#666', fontWeight: '500', minWidth: 50 },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, marginTop: 8, elevation: 3 },
  buttonDisabled: { backgroundColor: '#ccc' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});