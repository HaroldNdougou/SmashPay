import { StyleSheet, Text, TextInput, View, TouchableOpacity, Alert, ActivityIndicator, Keyboard } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'expo-router'

const SignupName = () => {
    const router = useRouter();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Références pour le focus
    const firstNameRef = useRef<TextInput>(null);
    const lastNameRef = useRef<TextInput>(null);

    // 🚀 Autofocus au montage de la page
    useEffect(() => {
        const timer = setTimeout(() => {
            firstNameRef.current?.focus();
        }, 500); // Petit délai pour assurer que l'animation de transition est finie
        return () => clearTimeout(timer);
    }, []);

    const handleContinue = () => {
        // if (!firstName.trim() || !lastName.trim()) {
        //     Alert.alert("Erreur", "Veuillez entrer votre prénom et votre nom légal.");
        //     return;
        // }
        
        Keyboard.dismiss();
        setIsSubmitting(true);

        // Simulation de sauvegarde (1.2s)
        setTimeout(() => {
            setIsSubmitting(false);
            router.push('/set-pin');
        }, 1200);
    };

    const isFormValid = firstName.trim().length > 0 && lastName.trim().length > 0;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Votre Nom Légal</Text>
            <Text style={styles.subtitle}>
                Entrez votre prénom et votre nom tels qu'ils apparaissent sur vos documents d'identité.
            </Text>

            {/* --- Champ Prénom --- */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>Prénom</Text>
                <TextInput
                    ref={firstNameRef}
                    style={[styles.input, isSubmitting && { opacity: 0.5 }]}
                    placeholder='Entrez votre prénom'
                    placeholderTextColor='#67c2ba'
                    value={firstName}
                    onChangeText={setFirstName}
                    autoCapitalize="words"
                    editable={!isSubmitting}
                    returnKeyType="next"
                    onSubmitEditing={() => lastNameRef.current?.focus()} // Passe au suivant
                    blurOnSubmit={false}
                />
            </View>

            {/* --- Champ Nom de Famille --- */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>Nom (de famille)</Text>
                <TextInput
                    ref={lastNameRef}
                    style={[styles.input, isSubmitting && { opacity: 0.5 }]}
                    placeholder='Entrez votre nom légal'
                    placeholderTextColor='#67c2ba'
                    value={lastName}
                    onChangeText={setLastName}
                    autoCapitalize="words"
                    editable={!isSubmitting}
                    returnKeyType="done"
                    onSubmitEditing={handleContinue} // Valide directement
                />
            </View>
            
            <TouchableOpacity
                onPress={handleContinue}
                style={[styles.button, (!isFormValid || isSubmitting) && styles.buttonDisabled]}
                disabled={!isFormValid || isSubmitting}
            >
                {isSubmitting ? (
                    <ActivityIndicator color="#e0f7f6" />
                ) : (
                    <Text style={styles.buttonText}>Continuer</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

export default SignupName;

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", backgroundColor: "#fff", paddingTop: 80, paddingHorizontal: 30 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#192741', marginBottom: 10 },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#192741', marginBottom: 40, lineHeight: 22 },
    inputGroup: { marginBottom: 20, width: '100%', maxWidth: 350 },
    label: { fontSize: 16, marginBottom: 5, color: '#192741' },
    input: { width: '100%', height: 50, borderWidth: 1, borderColor: '#52bbb7', borderRadius: 5, paddingHorizontal: 10, fontSize: 18, color: '#192741' },
    button: { backgroundColor: "#52bbb7", padding: 15, borderRadius: 8, width: '100%', maxWidth: 350, height: 55, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
    buttonDisabled: { backgroundColor: '#67c2ba', opacity: 0.6 },
    buttonText: { color: '#e0f7f6', fontSize: 18, fontWeight: 'bold' },
});