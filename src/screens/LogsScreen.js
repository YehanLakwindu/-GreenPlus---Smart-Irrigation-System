import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase, DEVICE_ID } from '../config/supabase';

export default function LogsScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('irrigation_logs')
        .select('*')
        .eq('device_id', DEVICE_ID)
        .order('timestamp', { ascending: false })
        .limit(100);

      if (error) throw error;
      
      setLogs(data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch activity logs');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
    };
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'start': return { name: 'play-arrow', color: '#4CAF50' };
      case 'stop': return { name: 'stop', color: '#F44336' };
      case 'animal_detected': return { name: 'pets', color: '#FF9800' };
      case 'system_start': return { name: 'power-settings-new', color: '#2196F3' };
      default: return { name: 'info', color: '#666' };
    }
  };

  const getActionTitle = (action) => {
    switch (action) {
      case 'start': return 'Irrigation Started';
      case 'stop': return 'Irrigation Stopped';
      case 'animal_detected': return 'Animal Detected';
      case 'system_start': return 'System Started';
      default: return action;
    }
  };

  const getReasonText = (reason) => {
    switch (reason) {
      case 'low_moisture': return 'Soil moisture too low';
      case 'high_moisture': return 'Target moisture reached';
      case 'target_moisture_reached': return 'Target moisture level reached';
      case 'manual_control': return 'Manual pump control';
      case 'rain_detected': return 'Rain detected';
      case 'Animal motion detected - buzzer activated': return 'Motion sensor triggered';
      default: return reason || 'Automatic operation';
    }
  };

  const renderLogItem = ({ item }) => {
    const dateTime = formatDateTime(item.timestamp);
    const actionIcon = getActionIcon(item.action);
    const actionTitle = getActionTitle(item.action);
    const reasonText = getReasonText(item.reason);
    
    return (
      <View style={styles.logItem}>
        <View style={styles.logHeader}>
          <View style={styles.logIconContainer}>
            <MaterialIcons 
              name={actionIcon.name} 
              size={20} 
              color={actionIcon.color} 
            />
          </View>
          <View style={styles.logContent}>
            <Text style={styles.logTitle}>{actionTitle}</Text>
            <Text style={styles.logReason}>{reasonText}</Text>
          </View>
          <View style={styles.logTimeContainer}>
            <Text style={styles.logTime}>{dateTime.time}</Text>
            <Text style={styles.logDate}>{dateTime.date}</Text>
          </View>
        </View>
        
        {item.soil_moisture && (
          <View style={styles.logDetails}>
            <View style={styles.logDetailItem}>
              <MaterialIcons name="eco" size={16} color="#8BC34A" />
              <Text style={styles.logDetailText}>
                Soil: {item.soil_moisture}%
              </Text>
            </View>
            {item.duration_minutes && (
              <View style={styles.logDetailItem}>
                <MaterialIcons name="timer" size={16} color="#666" />
                <Text style={styles.logDetailText}>
                  Duration: {item.duration_minutes} min
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="history" size={64} color="#4CAF50" />
        <Text style={styles.loadingText}>Loading activity logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.title}>📋 Activity History</Text>
        <Text style={styles.subtitle}>
          {logs.length} irrigation and system events
        </Text>
      </View>

      <FlatList
        data={logs}
        renderItem={renderLogItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={fetchLogs}
            colors={['#4CAF50']}
          />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="event-note" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No activity logs yet</Text>
            <Text style={styles.emptySubtext}>
              Irrigation events will appear here once your system starts working
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fa' },
  loadingText: { fontSize: 18, color: '#333', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  headerCard: { backgroundColor: 'white', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#666' },
  listContainer: { padding: 16 },
  logItem: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  logHeader: { flexDirection: 'row', alignItems: 'center' },
  logIconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  logContent: { flex: 1 },
  logTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  logReason: { fontSize: 14, color: '#666', lineHeight: 18 },
  logTimeContainer: { alignItems: 'flex-end' },
  logTime: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 2 },
  logDate: { fontSize: 12, color: '#999' },
  logDetails: { flexDirection: 'row', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  logDetailItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  logDetailText: { fontSize: 12, color: '#666', marginLeft: 4, fontWeight: '500' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 8, paddingHorizontal: 40 },
});