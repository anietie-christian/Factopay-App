import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { useAuthStore } from '../../store/authStore';

const ProfileScreen = () => {
  const logout = useAuthStore((state) => state.logout);
  const logoutAll = useAuthStore((state) => state.logoutAll);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAll();
    } catch (e) {
      Alert.alert('Error', 'Failed to log out of all devices.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      <View style={styles.buttonContainer}>
        <Button title="Log Out" onPress={handleLogout} />
      </View>
      
      <View style={styles.buttonContainer}>
        <Button title="Log Out of All Devices" color="red" onPress={handleLogoutAll} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  buttonContainer: { marginVertical: 10 },
});

export default ProfileScreen;
