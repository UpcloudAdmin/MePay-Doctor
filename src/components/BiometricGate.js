/**
 * Face ID / fingerprint lock shown when the app is opened by a logged-in user
 * who turned on "Face ID Login" in Settings. The app stays behind the lock
 * until the check passes; "Use phone login" logs out as the way out.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  authenticateWithBiometrics,
  getBiometricStatus,
  isBiometricEnabled,
} from '../utils/biometricHelper';
import { logoutUser } from '../utils/logoutHelper';

const BiometricGate = ({ active, children }) => {
  // Decided once, at launch: logging in later (OTP) never shows the lock
  const [locked, setLocked] = useState(() => Boolean(active) && isBiometricEnabled());
  const [checking, setChecking] = useState(false);
  const [label, setLabel] = useState('Face ID');
  const triedOnce = useRef(false);

  const unlock = useCallback(async () => {
    if (checking) return;
    setChecking(true);
    try {
      const status = await getBiometricStatus();
      setLabel(status.label);
      if (!status.available) {
        // Face ID was removed / turned off on the phone: don't trap the user
        setLocked(false);
        return;
      }
      const ok = await authenticateWithBiometrics(`Unlock with ${status.label}`);
      if (ok) setLocked(false);
    } finally {
      setChecking(false);
    }
  }, [checking]);

  useEffect(() => {
    if (locked && !triedOnce.current) {
      triedOnce.current = true;
      unlock();
    }
  }, [locked, unlock]);

  if (!locked) return children;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MePay Doctor</Text>
      <Text style={styles.subtitle}>Locked</Text>
      {checking ? (
        <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 32 }} />
      ) : (
        <TouchableOpacity activeOpacity={0.8} style={styles.button} onPress={unlock}>
          <Text style={styles.buttonText}>Unlock with {label}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.linkButton}
        onPress={async () => {
          await logoutUser();
          setLocked(false);
        }}
      >
        <Text style={styles.linkText}>Use phone login instead</Text>
      </TouchableOpacity>
    </View>
  );
};

export default BiometricGate;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 8,
  },
  button: {
    marginTop: 32,
    backgroundColor: '#3B82F6',
    height: 52,
    borderRadius: 14,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  linkButton: {
    marginTop: 20,
    padding: 8,
  },
  linkText: {
    color: '#3B82F6',
    fontSize: 15,
    fontWeight: '600',
  },
});
