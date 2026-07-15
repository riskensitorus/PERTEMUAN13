import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Image, TextInput, 
  TouchableOpacity, Alert, Linking, ScrollView, ActivityIndicator 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
 
export default function App() {
  const STORAGE_KEY = '@geoprofile_data';
 
  const [foto, setFoto] = useState(null);
  const [nama, setNama] = useState('');
  const [lokasi, setLokasi] = useState(null);
  const [alamat, setAlamat] = useState(''); 
  const [cuaca, setCuaca] = useState(null); // Level 3: State Cuaca
  const [loading, setLoading] = useState(false);
  const [showPriming, setShowPriming] = useState(false); // Level 3: Priming Screen State
  const [pendingFeature, setPendingFeature] = useState(null);
 
  useEffect(() => { 
    muatData(); 
  }, []);
 
  const muatData = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        const d = JSON.parse(json);
        setFoto(d.foto); 
        setNama(d.nama);
        setLokasi(d.lokasi); 
        setAlamat(d.alamat);
        setCuaca(d.cuaca || null);
      }
    } catch (e) { 
      console.log(e); 
    }
  };
 
  const simpanData = async () => {
    try {
      const data = JSON.stringify({ foto, nama, lokasi, alamat, cuaca });
      await AsyncStorage.setItem(STORAGE_KEY, data);
      Alert.alert('Sukses 🎉', 'Profil kamu berhasil diamankan di memori perangkat.');
    } catch (e) { 
      Alert.alert('Error', 'Gagal menyimpan data.'); 
    }
  };
 
  const handleDenial = (fitur) => {
    Alert.alert(
      'Akses Diperlukan', 
      `Aplikasi memerlukan izin ${fitur} agar bisa bekerja optimal. Buka pengaturan sistem sekarang?`,
      [
        { text: 'Nanti Saja', style: 'cancel' },
        { text: 'Buka Pengaturan', onPress: () => Linking.openSettings() }
      ]
    );
  };
 
  // Level 3: Priming Screen / Custom Modal Dialog sebelum System Dialog
  const triggerWithPriming = (featureName, actionFn) => {
    setPendingFeature(() => actionFn);
    setShowPriming(true);
  };
 
  const executePendingFeature = () => {
    setShowPriming(false);
    if (pendingFeature) {
      pendingFeature();
      setPendingFeature(null);
    }
  };
 
  const ambilFoto = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (p.status !== 'granted') return handleDenial('Kamera');
    const hasil = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!hasil.canceled) setFoto(hasil.assets[0].uri);
  };
 
  const pilihGaleri = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (p.status !== 'granted') return handleDenial('Galeri Foto');
    const hasil = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!hasil.canceled) setFoto(hasil.assets[0].uri);
  };
 
  const ubahFoto = () => {
    Alert.alert('Perbarui Foto', 'Pilih metode pengambilan gambar:', [
      { text: '📸 Ambil via Kamera', onPress: () => triggerWithPriming('Kamera', ambilFoto) },
      { text: '🖼️ Pilih dari Galeri', onPress: () => triggerWithPriming('Galeri', pilihGaleri) },
      { text: 'Batal', style: 'cancel' }
    ]);
  };
 
  // Level 3: Hapus Foto Profil (Reset ke Placeholder) tanpa reset data lain
  const hapusFotoMandiri = () => {
    Alert.alert('Hapus Foto', 'Apakah kamu ingin menghapus foto profil saja?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Foto', style: 'destructive', onPress: () => setFoto(null) }
    ]);
  };
 
  // Level 3: Ambil Data Cuaca dari API Open-Meteo
  const ambilDataCuaca = async (lat, lon) => {
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const data = await response.json();
      if (data && data.current_weather) {
        setCuaca({
          temp: data.current_weather.temperature,
          windspeed: data.current_weather.windspeed
        });
      }
    } catch (e) {
      console.log("Gagal mengambil data cuaca:", e);
    }
  };
 
  const ambilLokasi = async () => {
    setLoading(true);
    const p = await Location.requestForegroundPermissionsAsync();
    if (p.status !== 'granted') {
      setLoading(false);
      return handleDenial('Lokasi GPS');
    }
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = pos.coords;
      setLokasi({ latitude, longitude });
      
      // Level 3: Reverse Geocoding
      const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geo.length > 0) {
        setAlamat(`${geo[0].street || 'Jalan Tidak Terdeteksi'}, ${geo[0].city || ''}`);
      }
 
      // Level 3: Panggil API Cuaca setelah dapet koordinat
      await ambilDataCuaca(latitude, longitude);
 
    } catch (e) {
      Alert.alert('Koneksi Gagal', 'Gagal mendapatkan koordinat GPS terbaru.');
    } finally {
      setLoading(false);
    }
  };
 
  // Level 2: Buka di Maps
  const bukaMaps = () => {
    if (!lokasi) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${lokasi.latitude},${lokasi.longitude}`;
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Tidak dapat membuka Google Maps di perangkat ini.');
      }
    });
  };
 
  const resetProfil = () => {
    Alert.alert('Konfirmasi Hapus', 'Kamu yakin ingin mengosongkan kembali data profil ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ya, Hapus Semua', style: 'destructive', onPress: async () => {
          setFoto(null); setNama(''); setLokasi(null); setAlamat(''); setCuaca(null);
          await AsyncStorage.removeItem(STORAGE_KEY);
      }}
    ]);
  };
 
  return (
    <SafeAreaView style={styles.container}>
      {/* Level 3: Priming Screen Overlay UI */}
      {showPriming && (
        <View style={styles.primingOverlay}>
          <View style={styles.primingBox}>
            <Text style={styles.primingTitle}>Izin Diperlukan 🛡️</Text>
            <Text style={styles.primingText}>
              Aplikasi memerlukan persetujuan sistem pada langkah berikutnya untuk mengakses hardware perangkat demi fungsi optimal fitur portfolio ini.
            </Text>
            <TouchableOpacity style={styles.primingButton} onPress={executePendingFeature}>
              <Text style={styles.primingButtonText}>Saya Mengerti, Lanjutkan</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
 
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingVertical: 30 }}>
        <Text style={styles.headerTitle}>GeoProfile Pro</Text>
        <Text style={styles.headerSubtitle}>Mission 13 • Native Power App</Text>
 
        <View style={styles.card}>
          {/* Avatar Area */}
          <View style={styles.avatarContainer}>
            <TouchableOpacity activeOpacity={0.8} onPress={ubahFoto} style={styles.avatarWrapper}>
              {foto ? (
                <Image source={{ uri: foto }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={{ fontSize: 44 }}>👤</Text>
                  <Text style={styles.avatarPlaceholderText}>Ketuk untuk foto</Text>
                </View>
              )}
              <View style={styles.badgeEdit}>
                <Text style={{ fontSize: 12, color: '#fff' }}>✏️</Text>
              </View>
            </TouchableOpacity>
            
            {/* Level 3: Tombol Khusus Hapus Foto Mandiri */}
            {foto && (
              <TouchableOpacity style={styles.miniDeleteButton} onPress={hapusFotoMandiri}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>Hapus Foto ❌</Text>
              </TouchableOpacity>
            )}
          </View>
 
          {/* Name Input */}
          <TextInput 
            style={styles.inputName} 
            placeholder="Masukkan Nama Anda" 
            placeholderTextColor="#b8a9d9"
            value={nama} 
            onChangeText={setNama}
            textAlign="center"
          />
 
          {/* Location & Weather Panel */}
          <View style={styles.locationContainer}>
            {loading ? (
              <ActivityIndicator size="small" color="#6d28d9" style={{ padding: 10 }} />
            ) : (
              <>
                <Text style={styles.coordinatesText}>
                  {lokasi ? `📍 ${lokasi.latitude.toFixed(5)}, ${lokasi.longitude.toFixed(5)}` : 'Lokasi Belum Disinkronisasi'}
                </Text>
                {alamat !== '' && <Text style={styles.addressText}>{alamat}</Text>}
                
                {/* Level 3: UI Tampilan Informasi Cuaca */}
                {cuaca && (
                  <View style={styles.weatherBadge}>
                    <Text style={styles.weatherText}>🌤️ Temperatur: {cuaca.temp}°C</Text>
                    <Text style={styles.weatherText}>💨 Kecepatan Angin: {cuaca.windspeed} km/h</Text>
                  </View>
                )}
              </>
            )}
          </View>
 
          {/* Functional Buttons */}
          <TouchableOpacity style={styles.buttonPrimary} activeOpacity={0.9} onPress={() => triggerWithPriming('Lokasi', ambilLokasi)}>
            <Text style={styles.buttonPrimaryText}>🎯 Perbarui Lokasi & Cuaca</Text>
          </TouchableOpacity>
 
          {lokasi && (
            <TouchableOpacity style={styles.buttonSecondary} activeOpacity={0.9} onPress={bukaMaps}>
              <Text style={styles.buttonSecondaryText}>🗺️ Telusuri di Google Maps</Text>
            </TouchableOpacity>
          )}
 
          <View style={styles.divider} />
 
          <TouchableOpacity style={styles.buttonSave} activeOpacity={0.9} onPress={simpanData}>
            <Text style={styles.buttonSaveText}>💾 Simpan Perubahan</Text>
          </TouchableOpacity>
 
          <TouchableOpacity style={styles.buttonReset} activeOpacity={0.7} onPress={resetProfil}>
            <Text style={styles.buttonResetText}>🗑️ Reset Semua Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
 
// 🎨 Tema baru: Ungu (Royal Purple) + Teal, menggantikan tema Navy/Slate sebelumnya
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f3ff' },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#4c1d95', textAlign: 'center', marginTop: 20 },
  headerSubtitle: { fontSize: 13, fontWeight: '600', color: '#8b5cf6', textAlign: 'center', marginBottom: 25, textTransform: 'uppercase', letterSpacing: 1 },
  card: {
    backgroundColor: '#ffffff', width: '90%', borderRadius: 28, padding: 28, alignItems: 'center',
    shadowColor: '#4c1d95', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 6
  },
  avatarContainer: { alignItems: 'center', marginBottom: 20 },
  avatarWrapper: { position: 'relative' },
  avatarImage: { width: 130, height: 130, borderRadius: 65, borderWidth: 4, borderColor: '#ede9fe' },
  avatarPlaceholder: { width: 130, height: 130, borderRadius: 65, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#c4b5fd', borderStyle: 'dashed' },
  avatarPlaceholderText: { fontSize: 11, color: '#7c3aed', fontWeight: '600', marginTop: 4 },
  badgeEdit: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#6d28d9', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  miniDeleteButton: { marginTop: 8, backgroundColor: '#f43f5e', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  inputName: { fontSize: 22, fontWeight: '800', color: '#4c1d95', borderBottomWidth: 2, borderBottomColor: '#c4b5fd', width: '85%', marginBottom: 24, paddingVertical: 6 },
  locationContainer: { backgroundColor: '#faf5ff', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, width: '100%', marginBottom: 20, borderWidth: 1, borderColor: '#ede9fe', alignItems: 'center' },
  coordinatesText: { fontWeight: '700', color: '#5b21b6', fontSize: 14, letterSpacing: 0.5 },
  addressText: { color: '#8b5cf6', fontSize: 12, marginTop: 6, textAlign: 'center', lineHeight: 16, fontWeight: '500' },
  weatherBadge: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#ede9fe', width: '100%', alignItems: 'center' },
  weatherText: { color: '#0d9488', fontSize: 12, fontWeight: '600', marginTop: 2 },
  buttonPrimary: { backgroundColor: '#6d28d9', width: '100%', padding: 16, borderRadius: 16, marginBottom: 12 },
  buttonPrimaryText: { color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 15 },
  buttonSecondary: { backgroundColor: '#f5f3ff', width: '100%', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#ddd6fe' },
  buttonSecondaryText: { color: '#5b21b6', fontWeight: '700', textAlign: 'center', fontSize: 15 },
  divider: { height: 1, backgroundColor: '#ede9fe', width: '100%', marginVertical: 15 },
  buttonSave: { backgroundColor: '#0d9488', width: '100%', padding: 16, borderRadius: 16 },
  buttonSaveText: { color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 15 },
  buttonReset: { marginTop: 20, padding: 10 },
  buttonResetText: { color: '#f43f5e', fontWeight: '700', fontSize: 14 },
  
  // Level 3: Priming Styles
  primingOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(76, 29, 149, 0.75)', justifyContent: 'center', alignItems: 'center', zIndex: 999 },
  primingBox: { backgroundColor: '#fff', width: '85%', padding: 24, borderRadius: 24, alignItems: 'center' },
  primingTitle: { fontSize: 18, fontWeight: '800', color: '#4c1d95', marginBottom: 10 },
  primingText: { fontSize: 13, color: '#6b7280', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  primingButton: { backgroundColor: '#0d9488', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  primingButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 }
});