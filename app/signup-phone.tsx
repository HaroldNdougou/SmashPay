import { StyleSheet, Text, TextInput, View, TouchableOpacity, Alert, Keyboard, ActivityIndicator } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'expo-router'
import { Image } from 'expo-image';

const CAMEROON_FLAG = require('@/assets/images/cm-flag.png'); 

const formatPhoneNumber = (text: string) => {
    let cleanText = text.replace(/\D/g, ''); 
    if (cleanText.length > 9) cleanText = cleanText.substring(0, 9);
    let formattedText = '';
    if (cleanText.length > 0) formattedText += cleanText.substring(0, 1);
    for (let i = 1; i < cleanText.length; i += 2) {
        formattedText += ' ' + cleanText.substring(i, i + 2);
    }
    return formattedText.trim();
};

const SignupPhone = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter(); 
    const phoneInputRef = useRef<TextInput>(null);

    useEffect(() => {
        const timer = setTimeout(() => phoneInputRef.current?.focus(), 100); 
        return () => clearTimeout(timer);
    }, []);

    // 🛑 Déclenchement automatique dès que les 9 chiffres bruts sont là
    useEffect(() => {
        if (phoneNumber.length === 9 && !isSubmitting) {
            handleContinue();
        }
    }, [phoneNumber]);

    const handleContinue = () => {
        if (phoneNumber.length === 9) {
            if (!phoneNumber.startsWith('6')) {
                Alert.alert("Erreur", "Le numéro doit commencer par 6.");
                return;
            }
            
            Keyboard.dismiss();
            setIsSubmitting(true);

            setTimeout(() => {
                setIsSubmitting(false);
                router.push('/verify-otp'); 
            }, 800); 
        }
    };

    return (
        <View style={styles.container} >
            <View style={styles.inputGroup}>
                <Text style={styles.label}>Numéro de téléphone</Text>
                <View style={styles.phoneInputContainer}>
                    <View style={styles.countryCodeBox}>
                        <Image source={CAMEROON_FLAG} style={styles.flagIcon} contentFit="cover" />
                        <Text style={styles.countryCodeText}>+237</Text>
                    </View>
                    <TextInput
                        ref={phoneInputRef} 
                        style={styles.phoneNumberInput}
                        keyboardType='phone-pad'
                        maxLength={13} 
                        editable={!isSubmitting}
                        placeholder='6 96 25 86 98'
                        placeholderTextColor='#67c2ba'
                        value={formatPhoneNumber(phoneNumber)} 
                        onChangeText={(text) => {
                            // 🛑 IMPORTANT : On nettoie le texte avant de le stocker
                            const clean = text.replace(/\D/g, '');
                            setPhoneNumber(clean);
                        }} 
                        onSubmitEditing={handleContinue} 
                    />
                </View>
            </View>
            
            <TouchableOpacity
                onPress={handleContinue}
                style={[styles.button, (phoneNumber.length !== 9 || isSubmitting) && { opacity: 0.6 }]}
                disabled={phoneNumber.length !== 9 || isSubmitting} 
            >
                {isSubmitting ? (
                    <ActivityIndicator color="#e0f7f6" />
                ) : (
                    <Text style={styles.buttonText}>Continuer</Text>
                )}
            </TouchableOpacity>
        </View>
    )
}

export default SignupPhone

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", backgroundColor: "#fff", paddingTop: 50 },
    inputGroup: { marginBottom: 25 },
    label: { fontSize: 20, marginBottom: 5, width: 300, color: '#192741' },
    phoneInputContainer: { flexDirection: 'row', width: 300, height: 50, borderWidth: 1, borderColor: '#52bbb7', borderRadius: 5, overflow: 'hidden' },
    countryCodeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', backgroundColor: '#e0f7f6', paddingHorizontal: 10, borderRightWidth: 1, borderRightColor: '#52bbb7', width: 110 },
    flagIcon: { width: 20, height: 20, borderRadius: 10 },
    countryCodeText: { fontSize: 18, color: '#192741', fontWeight: 'bold' },
    phoneNumberInput: { flex: 1, paddingHorizontal: 10, fontSize: 18, color: '#192741' },
    button: { backgroundColor: "#52bbb7", padding: 15, borderRadius: 8, width: 300, height: 55, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
    buttonText: { color: '#e0f7f6', fontSize: 18, fontWeight: 'bold' }
})