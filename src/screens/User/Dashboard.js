import * as Pedometer from "expo-sensors";
import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { addStepRecord, getHistory } from "../../services/api";

export default function Dashboard({ route }) {
  const { userId } = route.params;
  const [steps, setSteps] = useState(0);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    // Watch steps en temps réel
    const subscription = Pedometer.watchStepCount(result => {
      setSteps(result.steps);
      const calories = result.steps * 0.04; // approximation
      addStepRecord({ userId, nbPas: result.steps, calories });
    });

    // Charger historique
    getHistory(userId).then(res => setHistory(res.data));

    return () => subscription && subscription.remove();
  }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text>Pas aujourd'hui: {steps}</Text>
      <Text>Historique:</Text>
      <FlatList
        data={history}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <Text>{item.date} - {item.nbPas_parJours} pas - {item.calories_parJours.toFixed(2)} cal</Text>
        )}
      />
    </View>
  );
}
