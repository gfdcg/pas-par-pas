import { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { register } from "../../services/api";

export default function Register({ navigation }) {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [poids, setPoids] = useState("");

  const handleRegister = async () => {
    try {
      await register({ nom, email, password, age, poids });
      Alert.alert("Succès", "Utilisateur enregistré !");
      navigation.navigate("Login");
    } catch (error) {
      console.log(error);
      let errMsg = error.message;
      if (error.response) {
        errMsg += `\nStatus: ${error.response.status}`;
        errMsg += `\nData: ${JSON.stringify(error.response.data)}`;
      }
      Alert.alert("Erreur Détail", errMsg);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Nom :</Text>
      <TextInput value={nom} onChangeText={setNom} style={{ borderWidth: 1, marginBottom: 10 }} />
      <Text>Email :</Text>
      <TextInput value={email} onChangeText={setEmail} style={{ borderWidth: 1, marginBottom: 10 }} />
      <Text>Mot de passe :</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, marginBottom: 10 }} />
      <Text>Age :</Text>
      <TextInput value={age} onChangeText={setAge} keyboardType="numeric" style={{ borderWidth: 1, marginBottom: 10 }} />
      <Text>Poids (kg) :</Text>
      <TextInput value={poids} onChangeText={setPoids} keyboardType="numeric" style={{ borderWidth: 1, marginBottom: 10 }} />
      <Button title="S'inscrire (v10 - Final)" onPress={handleRegister} />
      <Text style={{ marginTop: 20, color: 'red', fontSize: 12 }}>
        Debug URL: {require('../../services/api').API_URL}
      </Text>
    </View>
  );
}
