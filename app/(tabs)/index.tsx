import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MOCK_QR_DATA } from '@/constants/MockData';
import * as Print from 'expo-print';
import { captureRef } from 'react-native-view-shot';
import IDCardTemplate from '@/components/IDCardTemplate';
import { homeStyles as styles } from '@/styles/homeStyles';

export default function HomeScreen() {
  const { currentUser, scanHistory, addScanHistory } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [scanned, setScanned] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [cardData, setCardData] = useState<any>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const cardRef = useRef<View>(null);

  const scanLockRef = useRef(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    if (scanSuccess && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    }

    if (scanSuccess && countdown === 0) {
      handlePrint();
    }

    return () => clearTimeout(timer);
  }, [scanSuccess, countdown]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanLockRef.current) {
      return;
    }

    scanLockRef.current = true;

    setTimeout(() => {
      scanLockRef.current = false;
    }, 5000);

    const qrData = MOCK_QR_DATA[data];

    if (!qrData) {
      Alert.alert("QR Code tidak dikenali");
      return;
    }

    const scanRecord = {
      ...qrData,
      timestamp: new Date().toLocaleString("id-ID"),
      scanId: Date.now(),
    };

    addScanHistory(scanRecord);
    setCardData(scanRecord);

    setScanSuccess(true);
    setCountdown(3);
  };

  const handlePrint = async () => {
    if (!cardData || !cardRef.current) {
      Alert.alert("Error", "Data tidak tersedia");
      resetScanState();
      scanLockRef.current = false;
      return;
    }

    setIsPrinting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 400));

      const uri = await captureRef(cardRef, {
        format: "png",
        quality: 1,
      });

      await Print.printAsync({ uri });

      Alert.alert("Berhasil", `ID Card untuk ${cardData.name} dicetak`);
    } catch (err: any) {
      Alert.alert(
        "Gagal Print",
        err?.message || "Printer tidak terdeteksi atau proses gagal"
      );

      scanLockRef.current = false;
    } finally {
      resetScanState();
    }
  };

  const resetScanState = () => {
    setScanned(false);
    setScanSuccess(false);
    setCountdown(3);
    setCardData(null);
    setIsPrinting(false);
    scanLockRef.current = false;
  };

  const toggleCamera = () => {
    setIsCameraActive(!isCameraActive);
    if (isCameraActive) {
      resetScanState();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.scannerCard}>
          <View style={styles.scannerHeader}>
            <View style={styles.scannerTitleContainer}>
              <Ionicons name="qr-code-outline" size={28} color="#10b981" />
              <Text style={styles.scannerTitle}>QR Code Scanner</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.toggleButton,
                !isCameraActive && styles.toggleButtonOff
              ]}
              onPress={toggleCamera}
              disabled={isPrinting}
            >
              <Ionicons name={isCameraActive ? "camera" : "close"} />
            </TouchableOpacity>
          </View>

          {isCameraActive && permission?.granted ? (
            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.camera}
                facing="back"
                onBarcodeScanned={scanLockRef.current ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                  barcodeTypes: ['qr'],
                }}
              >
                <View style={styles.cameraOverlay}>
                  <View style={styles.scanFrame}>
                    <View style={[styles.corner, styles.topLeft]} />
                    <View style={[styles.corner, styles.topRight]} />
                    <View style={[styles.corner, styles.bottomLeft]} />
                    <View style={[styles.corner, styles.bottomRight]} />

                    {!scanSuccess && (
                      <Ionicons name="scan" size={80} color="rgba(255,255,255,0.3)" />
                    )}

                    {scanSuccess && (
                      <View style={styles.successContainer}>
                        <Ionicons name="checkmark-circle" size={80} color="#10b981" />
                      </View>
                    )}
                  </View>

                  {!scanSuccess ? (
                    <Text style={styles.cameraText}>
                      Arahkan kamera ke QR Code
                    </Text>
                  ) : (
                    <View style={styles.countdownContainer}>
                      <Text style={styles.countdownText}>
                        Scan Berhasil! ✅
                      </Text>
                      <Text style={styles.countdownNumber}>
                        Print dalam {countdown} detik...
                      </Text>
                    </View>
                  )}
                </View>
              </CameraView>
            </View>
          ) : (
            <View style={styles.cameraOff}>
              <Ionicons name="camera-outline" />
              <Text style={styles.cameraOffText}>
                {!permission?.granted
                  ? 'Izin kamera diperlukan'
                  : 'Kamera dimatikan'}
              </Text>
              {!permission?.granted && (
                <TouchableOpacity
                  style={styles.permissionButton}
                  onPress={requestPermission}
                >
                  <Text style={styles.permissionButtonText}>
                    Izinkan Akses Kamera
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <View style={styles.homeHeader}>
          <Text style={styles.homeTitle}>Home</Text>
          <Text style={styles.homeSubtitle}>
            Scan QR untuk membuat ID Card visitor
          </Text>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statsIconContainer}>
            <Ionicons name="people" size={32} color="#10b981" />
          </View>
          <View style={styles.statsContent}>
            <Text style={styles.statsNumber}>{scanHistory.length}</Text>
            <Text style={styles.statsLabel}>Total Visitor Hari Ini</Text>
          </View>
        </View>

        <View style={styles.recentCard}>
          <Text style={styles.recentTitle}>Recent Scans</Text>
          {scanHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Belum ada scan hari ini</Text>
            </View>
          ) : (
            scanHistory.slice(0, 3).map((scan) => (
              <View key={scan.scanId} style={styles.scanItem}>
                <View style={styles.scanInfo}>
                  <Text style={styles.scanName}>{scan.name}</Text>
                  <Text style={styles.scanTime}>{scan.timestamp}</Text>
                </View>
                <View style={styles.scanQR}>
                  <Ionicons name="qr-code" size={40} color="#10b981" />
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {cardData && (
        <View style={styles.hiddenCard}>
          <View ref={cardRef} collapsable={false}>
            <IDCardTemplate data={cardData} />
          </View>
        </View>
      )}
    </View>
  );
}