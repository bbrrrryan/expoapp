import React, { useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, Surface, RadioButton, useTheme } from 'react-native-paper';
import usePosStore from '../store/usePosStore';
import { Role } from '../types';

export default function LoginScreen() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STAFF');

  const { login, register, loading, error } = usePosStore();
  const theme = useTheme();

  const handleLogin = async () => {
    if (!email || !password) return;
    await login(email, password);
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !role) {
      Alert.alert('Validation Error', 'All fields are required.');
      return;
    }
    const success = await register(name, email, password, role);
    if (success) {
      Alert.alert(
        'Success',
        'Account created successfully! You can now log in using these credentials.',
        [{ text: 'OK', onPress: () => {
          setIsRegistering(false);
          setName('');
        }}]
      );
    }
  };

  const fillCredentials = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Surface style={styles.card} elevation={4}>
          {/* Logo & Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>⚡</Text>
            </View>
            <Text style={styles.title}>SmartPOS Lite</Text>
            <Text style={styles.subtitle}>
              {isRegistering ? 'Create New Account' : 'F&B Restaurant Management POS'}
            </Text>
          </View>

          {/* Form Fields */}
          <View style={styles.form}>
            {isRegistering && (
              <TextInput
                label="Full Name"
                value={name}
                onChangeText={setName}
                mode="outlined"
                style={styles.input}
                outlineColor="#334155"
                activeOutlineColor="#6366f1"
                textColor="#f8fafc"
              />
            )}

            <TextInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              outlineColor="#334155"
              activeOutlineColor="#6366f1"
              textColor="#f8fafc"
            />
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              outlineColor="#334155"
              activeOutlineColor="#6366f1"
              textColor="#f8fafc"
            />

            {/* Role Selection (Only for Register) */}
            {isRegistering && (
              <View style={styles.roleSelectionContainer}>
                <Text style={styles.roleLabel}>Select User Role</Text>
                <RadioButton.Group onValueChange={(val) => setRole(val as Role)} value={role}>
                  <View style={styles.roleOptions}>
                    <View style={styles.radioOption}>
                      <RadioButton.Android value="ADMIN" color="#a78bfa" uncheckedColor="#475569" />
                      <Text style={[styles.radioLabel, { color: role === 'ADMIN' ? '#a78bfa' : '#cbd5e1' }]}>
                        ADMIN
                      </Text>
                    </View>
                    <View style={styles.radioOption}>
                      <RadioButton.Android value="STAFF" color="#34d399" uncheckedColor="#475569" />
                      <Text style={[styles.radioLabel, { color: role === 'STAFF' ? '#34d399' : '#cbd5e1' }]}>
                        STAFF
                      </Text>
                    </View>
                    <View style={styles.radioOption}>
                      <RadioButton.Android value="KITCHEN" color="#f43f5e" uncheckedColor="#475569" />
                      <Text style={[styles.radioLabel, { color: role === 'KITCHEN' ? '#f43f5e' : '#cbd5e1' }]}>
                        CHEF
                      </Text>
                    </View>
                  </View>
                </RadioButton.Group>
              </View>
            )}

            {error && <Text style={styles.errorText}>{error}</Text>}

            {isRegistering ? (
              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading || !name || !email || !password}
                style={styles.button}
                buttonColor="#6366f1"
                textColor="#fff"
                labelStyle={styles.buttonLabel}
              >
                Register Account
              </Button>
            ) : (
              <Button
                mode="contained"
                onPress={handleLogin}
                loading={loading}
                disabled={loading || !email || !password}
                style={styles.button}
                buttonColor="#6366f1"
                textColor="#fff"
                labelStyle={styles.buttonLabel}
              >
                Sign In
              </Button>
            )}
          </View>

          {/* Toggle Login/Register */}
          <TouchableOpacity 
            onPress={() => setIsRegistering(!isRegistering)}
            style={styles.toggleContainer}
          >
            <Text style={styles.toggleText}>
              {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>

          {/* Preset Credentials (Only for Login) */}
          {!isRegistering && (
            <View style={styles.presets}>
              <Text style={styles.presetsTitle}>Quick-Connect Accounts</Text>
              
              <View style={styles.presetButtons}>
                <Button
                  mode="outlined"
                  onPress={() => fillCredentials('admin@smartpos.com', 'adminpassword')}
                  style={styles.presetButton}
                  textColor="#a78bfa"
                  labelStyle={styles.presetLabel}
                >
                  ADMIN
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => fillCredentials('staff@smartpos.com', 'staffpassword')}
                  style={styles.presetButton}
                  textColor="#34d399"
                  labelStyle={styles.presetLabel}
                >
                  STAFF
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => fillCredentials('kitchen@smartpos.com', 'kitchenpassword')}
                  style={styles.presetButton}
                  textColor="#f43f5e"
                  labelStyle={styles.presetLabel}
                >
                  CHEF
                </Button>
              </View>
              <Text style={styles.presetsHint}>Select a preset role to auto-populate credentials.</Text>
            </View>
          )}
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#151c2c',
    borderRadius: 24,
    padding: 32,
    borderColor: '#232d45',
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#6366f120',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderColor: '#6366f140',
    borderWidth: 1.5,
  },
  logoText: {
    fontSize: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#f8fafc',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 6,
    textAlign: 'center',
  },
  form: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#0c0f17',
  },
  roleSelectionContainer: {
    backgroundColor: '#0c0f17',
    borderRadius: 12,
    borderColor: '#232d45',
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  roleLabel: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  roleOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  button: {
    marginTop: 8,
    paddingVertical: 6,
    borderRadius: 12,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  errorText: {
    color: '#f43f5e',
    fontSize: 13,
    marginBottom: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  toggleContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 16,
  },
  toggleText: {
    color: '#6366f1',
    fontWeight: '700',
    fontSize: 13,
  },
  presets: {
    borderTopWidth: 1,
    borderTopColor: '#232d45',
    paddingTop: 20,
    alignItems: 'center',
  },
  presetsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  presetButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 12,
  },
  presetButton: {
    flex: 1,
    borderColor: '#232d45',
    borderRadius: 10,
  },
  presetLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  presetsHint: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
  },
});
