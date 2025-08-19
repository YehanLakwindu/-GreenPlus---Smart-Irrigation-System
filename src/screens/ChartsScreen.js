import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase, DEVICE_ID } from '../config/supabase';

const { width } = Dimensions.get('window');
const chartWidth = width - 32;

export default function ChartsScreen() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    fetchChartData();
  }, [timeRange]);

  const fetchChartData = async () => {
    setLoading(true);
    try {
      let hoursBack = 24;
      if (timeRange === '7d') hoursBack = 24 * 7;
      if (timeRange === '30d') hoursBack = 24 * 30;

      const { data, error } = await supabase
        .from('sensor_data')
        .select('temperature, humidity, soil_moisture, rain_level, timestamp')
        .eq('device_id', DEVICE_ID)
        .gte('timestamp', new Date(Date.now() - hoursBack * 60 * 60 * 1000).toISOString())
        .order('timestamp', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        processChartData(data);
      } else {
        setChartData(null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch chart data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const processChartData = (data) => {
    const maxPoints = 20;
    const step = Math.ceil(data.length / maxPoints);
    const sampledData = data.filter((_, index) => index % step === 0);

    const labels = sampledData.map(item => {
      const date = new Date(item.timestamp);
      if (timeRange === '24h') {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
    });

    setChartData({
      labels,
      temperature: sampledData.map(item => item.temperature || 0),
      humidity: sampledData.map(item => item.humidity || 0),
      soilMoisture: sampledData.map(item => item.soil_moisture || 0),
      rainLevel: sampledData.map(item => item.rain_level || 0),
    });
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    strokeWidth: 2,
    propsForDots: { r: '4', strokeWidth: '2', stroke: '#4CAF50' },
    decimalPlaces: 1,
    style: { borderRadius: 16 },
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="bar-chart" size={64} color="#4CAF50" />
        <Text style={styles.loadingText}>Loading chart data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={fetchChartData}
            colors={['#4CAF50']}
          />
        }
      >
        {/* Header */}
        <View style={styles.headerCard}>
          <Text style={styles.title}>📊 Data Charts</Text>
          <Text style={styles.subtitle}>Historical sensor trends</Text>
        </View>

        {/* Time Range Selector */}
        <View style={styles.timeRangeCard}>
          <Text style={styles.timeRangeTitle}>Time Range</Text>
          <View style={styles.timeRangeButtons}>
            {['24h', '7d', '30d'].map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.timeRangeButton,
                  timeRange === range && styles.timeRangeButtonActive
                ]}
                onPress={() => setTimeRange(range)}
              >
                <Text style={[
                  styles.timeRangeButtonText,
                  timeRange === range && styles.timeRangeButtonTextActive
                ]}>
                  {range === '24h' ? '24 Hours' : range === '7d' ? '7 Days' : '30 Days'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {chartData ? (
          <>
            {/* Temperature Chart */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <MaterialIcons name="thermostat" size={24} color="#FF5722" />
                <Text style={styles.chartTitle}>Temperature (°C)</Text>
              </View>
              <LineChart
                data={{
                  labels: chartData.labels,
                  datasets: [{ data: chartData.temperature }]
                }}
                width={chartWidth - 40}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(255, 87, 34, ${opacity})`,
                  propsForDots: { ...chartConfig.propsForDots, stroke: '#FF5722' },
                }}
                bezier
                style={styles.chart}
              />
            </View>

            {/* Humidity Chart */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <MaterialIcons name="water-drop" size={24} color="#2196F3" />
                <Text style={styles.chartTitle}>Humidity (%)</Text>
              </View>
              <LineChart
                data={{
                  labels: chartData.labels,
                  datasets: [{ data: chartData.humidity }]
                }}
                width={chartWidth - 40}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
                  propsForDots: { ...chartConfig.propsForDots, stroke: '#2196F3' },
                }}
                bezier
                style={styles.chart}
              />
            </View>

            {/* Soil Moisture Chart */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <MaterialIcons name="eco" size={24} color="#8BC34A" />
                <Text style={styles.chartTitle}>Soil Moisture (%)</Text>
              </View>
              <LineChart
                data={{
                  labels: chartData.labels,
                  datasets: [{ data: chartData.soilMoisture }]
                }}
                width={chartWidth - 40}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(139, 195, 74, ${opacity})`,
                  propsForDots: { ...chartConfig.propsForDots, stroke: '#8BC34A' },
                }}
                bezier
                style={styles.chart}
              />
              <View style={styles.thresholdInfo}>
                <Text style={styles.thresholdText}>🔴 40% - Start irrigation</Text>
                <Text style={styles.thresholdText}>🔵 60% - Stop irrigation</Text>
              </View>
            </View>

            {/* Rain Chart */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <MaterialIcons name="grain" size={24} color="#03A9F4" />
                <Text style={styles.chartTitle}>Rain Level (%)</Text>
              </View>
              <LineChart
                data={{
                  labels: chartData.labels,
                  datasets: [{ data: chartData.rainLevel }]
                }}
                width={chartWidth - 40}
                height={220}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(3, 169, 244, ${opacity})`,
                  propsForDots: { ...chartConfig.propsForDots, stroke: '#03A9F4' },
                }}
                bezier
                style={styles.chart}
              />
            </View>
          </>
        ) : (
          <View style={styles.noDataCard}>
            <MaterialIcons name="timeline" size={64} color="#ccc" />
            <Text style={styles.noDataText}>No chart data available</Text>
            <Text style={styles.noDataSubtext}>
              Data will appear here once your GreenPlus device starts sending information
            </Text>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  scrollView: { flex: 1, padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fa' },
  loadingText: { fontSize: 18, color: '#333', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  headerCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#666' },
  timeRangeCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  timeRangeTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  timeRangeButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  timeRangeButton: { flex: 1, padding: 12, marginHorizontal: 4, borderRadius: 8, backgroundColor: '#f5f5f5', alignItems: 'center' },
  timeRangeButtonActive: { backgroundColor: '#4CAF50' },
  timeRangeButtonText: { fontSize: 14, fontWeight: '500', color: '#666' },
  timeRangeButtonTextActive: { color: '#fff' },
  chartCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 16, elevation: 3 },
  chartHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  chartTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginLeft: 8 },
  chart: { marginVertical: 8, borderRadius: 8 },
  thresholdInfo: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e0e0e0' },
  thresholdText: { fontSize: 12, color: '#666', fontWeight: '500' },
  noDataCard: { backgroundColor: 'white', borderRadius: 12, padding: 40, alignItems: 'center', elevation: 3 },
  noDataText: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 16, fontWeight: '600' },
  noDataSubtext: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 8 },
});