import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Accelerometer, Pedometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { stepApi } from '../../services/api';
import { getUser, logoutUser } from '../../services/storage';

export default function HomeScreen() {
  const [currentStepCount, setCurrentStepCount] = useState(0);
  const [pastStepCount, setPastStepCount] = useState(0);
  const [pedometerStatus, setPedometerStatus] = useState('checking');
  const [accelerometerActive, setAccelerometerActive] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [calories, setCalories] = useState(0);
  const [synced, setSynced] = useState(false);
  const [lastPedometerSteps, setLastPedometerSteps] = useState(0);

  const loadUser = async () => {
    const userData = await getUser();
    if (!userData) {
      router.replace('/(auth)/login');
      return;
    }
    setUser(userData);
  };

  useEffect(() => {
    let pedometerSub: any = null;
    let accelerometerSub: any = null;
    let _lastPedometerValue = 0;

    const startTracking = async () => {
      await loadUser();

      // 1. Vérifier la disponibilité du Podomètre
      const isAvailable = await Pedometer.isAvailableAsync();
      setPedometerStatus(isAvailable ? 'granted' : 'unavailable');

      if (isAvailable) {
        const { status } = await Pedometer.requestPermissionsAsync();
        setPedometerStatus(status);

        if (status === 'granted') {
          // Historique de la journée
          const end = new Date();
          const start = new Date();
          start.setHours(0, 0, 0, 0);
          try {
            const history = await Pedometer.getStepCountAsync(start, end);
            if (history) setPastStepCount(history.steps);
          } catch (e) {
            console.log("Erreur historique:", e);
          }

          // Écoute en temps réel (Delta-based pour ne pas écraser l'accéléromètre)
          pedometerSub = Pedometer.watchStepCount(result => {
            const delta = result.steps - _lastPedometerValue;
            if (_lastPedometerValue > 0 && delta > 0) {
              setCurrentStepCount(prev => prev + delta);
            }
            _lastPedometerValue = result.steps;
          });
        }
      }

      // 2. Accéléromètre : Toujours actif comme renfort pour Expo Go
      setAccelerometerActive(true);
      let lastX = 0, lastY = 0, lastZ = 0;
      let lastUpdate = 0;
      const STEP_THRESHOLD = 1.0;

      accelerometerSub = Accelerometer.addListener(data => {
        let { x, y, z } = data;
        let curTime = Date.now();

        if ((curTime - lastUpdate) > 100) {
          let diffTime = (curTime - lastUpdate);
          lastUpdate = curTime;

          let acceleration = Math.sqrt(x * x + y * y + z * z);
          // Détection d'un pic d'accélération correspondant à un pas
          if (acceleration > 1.2) {
            // On vérifie le changement de direction pour éviter de compter le bruit
            let delta = Math.abs(x + y + z - lastX - lastY - lastZ);
            if (delta > STEP_THRESHOLD) {
              setCurrentStepCount(prev => prev + 1);
            }
          }

          lastX = x; lastY = y; lastZ = z;
        }
      });
      Accelerometer.setUpdateInterval(100);
    };

    startTracking();

    return () => {
      pedometerSub && pedometerSub.remove();
      accelerometerSub && accelerometerSub.remove();
    };
  }, []);

  // Calcul des calories à chaque changement de pas
  useEffect(() => {
    if (!user) return;

    const totalSteps = pastStepCount + currentStepCount;
    const userWeight = user.poids || 70; // Poids par défaut 70kg
    const stepsToKm = totalSteps * 0.000762;
    const calcCalories = userWeight * stepsToKm * 1.036;

    setCalories(parseFloat(calcCalories.toFixed(2)));
  }, [currentStepCount, pastStepCount, user]);

  const syncData = async () => {
    if (!user) return;

    const totalSteps = pastStepCount + currentStepCount;
    const today = new Date().toISOString().split('T')[0];

    try {
      await stepApi.recordStep({
        userId: user.id,
        date: today,
        nbPas: totalSteps,
        calories: calories
      });
      setSynced(true);
      setTimeout(() => setSynced(false), 2000);
    } catch (e) {
      Alert.alert("Erreur Sync", "Impossible de synchroniser avec le serveur.");
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace('/(auth)/login');
  };

  const totalSteps = pastStepCount + currentStepCount;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour,</Text>
          <Text style={styles.username}>{user?.nom || 'Utilisateur'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <View style={styles.circleContainer}>
        <View style={styles.circle}>
          <Ionicons name="footsteps" size={50} color="#007AFF" />
          <Text style={styles.stepCount}>{totalSteps}</Text>
          <Text style={styles.stepLabel}>Pas aujourd'hui</Text>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="flame" size={24} color="#FF9500" />
          <Text style={styles.statValue}>{calories}</Text>
          <Text style={styles.statLabel}>Kcal brûlées</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="body" size={24} color="#34C759" />
          <Text style={styles.statValue}>{(totalSteps * 0.000762).toFixed(2)}</Text>
          <Text style={styles.statLabel}>Km parcourus</Text>
        </View>
      </View>

      <TouchableOpacity style={[styles.syncButton, synced && styles.syncedButton]} onPress={syncData}>
        {synced ? (
          <>
            <Ionicons name="checkmark-circle" size={24} color="#fff" />
            <Text style={styles.syncText}>Synchronisé</Text>
          </>
        ) : (
          <>
            <Ionicons name="cloud-upload" size={24} color="#fff" />
            <Text style={styles.syncText}>Synchroniser mes pas (v13)</Text>
          </>
        )}
      </TouchableOpacity>

      <View style={{ backgroundColor: '#fff', padding: 10, borderRadius: 10, marginTop: 10 }}>
        <Text style={[styles.statusText, { marginTop: 0 }]}>
          🔧 Statut Capteurs :
        </Text>
        <Text style={{ fontSize: 10, textAlign: 'center', color: '#666' }}>
          Podomètre: {pedometerStatus === 'granted' ? '✅ Prêt' : pedometerStatus === 'checking' ? '⏳ Vérification...' : '❌ Indisponible'}
        </Text>
        <Text style={{ fontSize: 10, textAlign: 'center', color: '#666' }}>
          Mouvement (Accéléro): {accelerometerActive ? '✅ Actif' : '⏳ Attente...'}
        </Text>
        {pedometerStatus !== 'granted' && (
          <Text style={{ fontSize: 9, textAlign: 'center', color: '#FF3B30', marginTop: 5 }}>
            Vérifiez les permissions "Activité physique" dans les réglages d'Expo Go.
          </Text>
        )}
      </View>

      <Text style={{ marginTop: 10, color: 'red', fontSize: 10, textAlign: 'center' }}>
        API: {require('../../services/api').API_URL}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  greeting: {
    fontSize: 16,
    color: '#8E8E93',
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  logoutBtn: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 50,
  },
  circleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  circle: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 8,
    borderColor: '#E6F4FE',
  },
  stepCount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 10,
  },
  stepLabel: {
    fontSize: 16,
    color: '#8E8E93',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#000',
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  syncButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    gap: 10,
  },
  syncedButton: {
    backgroundColor: '#34C759',
    shadowColor: '#34C759',
  },
  syncText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusText: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 12,
    color: '#8E8E93',
  },
  debugBtn: {
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#E5E5EA',
    borderRadius: 10,
    gap: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
});
