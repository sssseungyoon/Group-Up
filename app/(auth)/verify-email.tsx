import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { resendVerificationEmail, logout } from '@/services/auth.service';
import { auth } from '@/services/firebase';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';

export default function VerifyEmailScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  async function handleCheckVerification() {
    setLoading(true);
    try {
      await auth.currentUser?.reload();
      if (auth.currentUser?.emailVerified) {
        router.replace('/(tabs)/map');
      } else {
        Alert.alert('Not Verified', 'Your email has not been verified yet. Please check your inbox.');
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to check verification';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    try {
      await resendVerificationEmail();
      Alert.alert('Sent', 'Verification email has been resent.');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to resend';
      Alert.alert('Error', message);
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/login');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Your Email</Text>
      <Text style={styles.description}>
        {"We've sent a verification email to"}{'\n'}
        <Text style={styles.email}>{user?.email}</Text>
      </Text>
      <Text style={styles.instructions}>
        Click the link in the email, then tap the button below.
      </Text>

      <Button title="I've Verified My Email" onPress={handleCheckVerification} loading={loading} />

      <View style={styles.spacer} />
      <Button title="Resend Email" onPress={handleResend} variant="outline" />

      <View style={styles.spacer} />
      <Button title="Log Out" onPress={handleLogout} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  email: {
    fontWeight: '600',
    color: Colors.text,
  },
  instructions: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 32,
  },
  spacer: {
    height: 12,
  },
});
