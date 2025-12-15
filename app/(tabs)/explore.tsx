import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { explorStyles as styles } from '@/styles/exploreStyles';

export default function ExploreScreen() {
  const { scanHistory } = useAuth();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Scan History</Text>
            <Text style={styles.subtitle}>Riwayat scan hari ini</Text>
          </View>
          <View style={styles.statsContainer}>
            <Text style={styles.statsNumber}>{scanHistory.length}</Text>
            <Text style={styles.statsLabel}>Visitor</Text>
          </View>
        </View>

        {}
        <View style={styles.listContainer}>
          {scanHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="document-text-outline" size={64} color="#D1D5DB" />
              </View>
              <Text style={styles.emptyTitle}>Belum Ada Riwayat</Text>
              <Text style={styles.emptyText}>
                Scan QR Code visitor akan muncul di sini
              </Text>
            </View>
          ) : (
            scanHistory.map((scan) => (
              <View key={scan.scanId} style={styles.historyItem}>
                {}
                <View style={styles.historyInfo}>
                  <Text style={styles.historyName}>{scan.name}</Text>
                  <Text style={styles.historyTime}>{scan.timestamp}</Text>
                </View>
                
                {}
                <View style={styles.historyQR}>
                  <Ionicons name="qr-code" size={48} color="#10b981" />
                </View>
              </View>
            ))
          )}
        </View>

        {}
        {scanHistory.length > 0 && (
          <View style={styles.totalContainer}>
            <Ionicons name="people-outline" size={20} color="#6B7280" />
            <Text style={styles.totalText}>
              Total {scanHistory.length} orang sudah scan hari ini
            </Text>
          </View>
        )}

      </ScrollView>
    </View>
  );
}