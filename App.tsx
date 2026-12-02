import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ImageBackground,
  Image, FlatList, PermissionsAndroid, Platform, Alert
} from 'react-native';
import RNBluetoothClassic, { BluetoothDevice } from 'react-native-bluetooth-classic';
import * as ImagePicker from 'expo-image-picker';

export default function App() {
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BluetoothDevice | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
    }
  };

  const scanDevices = async () => {
    await requestPermissions();
    const bonded = await RNBluetoothClassic.getBondedDevices();
    setDevices(bonded);
  };

  const connectToDevice = async (device: BluetoothDevice) => {
    try {
      const ok = await device.connect();
      if (ok) {
        setConnectedDevice(device);
        setDevices([]);
        Alert.alert('Conectat', `Conectat la ${device.name}`);
      }
    } catch (e) {
      Alert.alert('Eroare', 'Nu m-am putut conecta la modulul Bluetooth.');
    }
  };

  const sendCmd = async (cmd: string) => {
    if (!connectedDevice) {
      Alert.alert('Atenție', 'Conectează mai întâi modulul Bluetooth!');
      return;
    }
    await connectedDevice.write(cmd);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!res.canceled) {
      setImageUri(res.assets[0].uri);
    }
  };

  return (
    <ImageBackground
      source={imageUri ? { uri: imageUri } : undefined}
      style={styles.bg}
    >
      <View style={styles.card}>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.banner} />}

        <TouchableOpacity style={[styles.btn, { backgroundColor: '#5c6bc0' }]} onPress={pickImage}>
          <Text style={styles.btnText}>Alege poza ta</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, { backgroundColor: '#00c853' }]} onPress={scanDevices}>
          <Text style={styles.btnText}>
            {connectedDevice ? `Conectat: ${connectedDevice.name}` : 'Conectează Bluetooth'}
          </Text>
        </TouchableOpacity>

        {devices.length > 0 && (
          <FlatList
            data={devices}
            keyExtractor={(item) => item.address}
            style={styles.list}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.deviceItem} onPress={() => connectToDevice(item)}>
                <Text style={{ color: 'white' }}>{item.name} ({item.address})</Text>
              </TouchableOpacity>
            )}
          />
        )}

        <View style={styles.grid}>
          <TouchableOpacity style={[styles.colorBtn, { backgroundColor: '#e53935' }]} onPress={() => sendCmd('1')}>
            <Text style={styles.btnText}>Roșu</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.colorBtn, { backgroundColor: '#43a047' }]} onPress={() => sendCmd('2')}>
            <Text style={styles.btnText}>Verde</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.colorBtn, { backgroundColor: '#1e88e5' }]} onPress={() => sendCmd('3')}>
            <Text style={styles.btnText}>Albastru</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.colorBtn, { backgroundColor: '#ffffff' }]} onPress={() => sendCmd('4')}>
            <Text style={[styles.btnText, { color: '#000' }]}>Alb</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.btn, { backgroundColor: '#ff9800' }]} onPress={() => sendCmd('5')}>
          <Text style={styles.btnText}>Curcubeu</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, { backgroundColor: '#333333' }]} onPress={() => sendCmd('0')}>
          <Text style={styles.btnText}>Oprit</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#111', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: 18, padding: 18 },
  banner: { width: '100%', height: 150, borderRadius: 12, marginBottom: 12 },
  btn: { padding: 14, borderRadius: 12, alignItems: 'center', marginVertical: 6 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginVertical: 6 },
  colorBtn: { width: '48%', padding: 16, borderRadius: 12, alignItems: 'center', marginVertical: 5 },
  list: { maxHeight: 120, backgroundColor: '#222', borderRadius: 10, marginVertical: 6 },
  deviceItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#444' },
});
          
