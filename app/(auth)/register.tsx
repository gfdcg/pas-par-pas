import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { authApi } from '../../services/api';

export default function RegisterScreen() {
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        password: '',
        age: '',
        poids: '',
        taille: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegister = async () => {
        const { nom, email, password } = formData;
        if (!nom || !email || !password) {
            Alert.alert("Erreur", "Champs obligatoires : Nom, Email, Mot de passe");
            return;
        }

        setLoading(true);
        try {
            await authApi.register({
                ...formData,
                age: formData.age ? parseInt(formData.age) : null,
                poids: formData.poids ? parseFloat(formData.poids) : null,
                taille: formData.taille ? parseFloat(formData.taille) : null,
            });
            Alert.alert("Succès", "Compte créé ! Veuillez vous connecter.");
            router.back();
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data?.error || error.message || "Erreur lors de l'inscription";
            Alert.alert("Erreur", msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>Rejoignez StepCalorie aujourdhui</Text>

            <View style={styles.form}>
                <Text style={styles.label}>Nom complet *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Votre nom"
                    value={formData.nom}
                    onChangeText={(v) => handleChange('nom', v)}
                />

                <Text style={styles.label}>Email *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="email@exemple.com"
                    value={formData.email}
                    onChangeText={(v) => handleChange('email', v)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Mot de passe *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="********"
                    value={formData.password}
                    onChangeText={(v) => handleChange('password', v)}
                    secureTextEntry
                />

                <View style={styles.row}>
                    <View style={styles.col}>
                        <Text style={styles.label}>Âge</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: 25"
                            value={formData.age}
                            onChangeText={(v) => handleChange('age', v)}
                            keyboardType="numeric"
                        />
                    </View>
                    <View style={styles.col}>
                        <Text style={styles.label}>Poids (kg)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: 70"
                            value={formData.poids}
                            onChangeText={(v) => handleChange('poids', v)}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                <Text style={styles.label}>Taille (cm)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ex: 175"
                    value={formData.taille}
                    onChangeText={(v) => handleChange('taille', v)}
                    keyboardType="numeric"
                />

                <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>S'inscrire (v12 - Sync Fix)</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.back()} style={styles.linkContainer}>
                    <Text style={styles.linkText}>Déjà un compte ? Se connecter</Text>
                </TouchableOpacity>
                <Text style={{ marginTop: 20, color: 'red', fontSize: 12, textAlign: 'center' }}>
                    Debug URL: {require('../../services/api').API_URL}
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#fff',
        padding: 24,
        paddingTop: 60,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
    },
    form: {
        gap: 16,
    },
    row: {
        flexDirection: 'row',
        gap: 16,
    },
    col: {
        flex: 1,
        gap: 16
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: -8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    button: {
        backgroundColor: "#34C759",
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 16,
        shadowColor: '#34C759',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    linkContainer: {
        marginTop: 16,
        alignItems: 'center',
        marginBottom: 40,
    },
    linkText: {
        color: '#007AFF',
        fontSize: 14,
    },
});
