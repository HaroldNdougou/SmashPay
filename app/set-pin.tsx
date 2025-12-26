import { StyleSheet, Text, View, TouchableOpacity, TextInput, Keyboard, Alert, ActivityIndicator, Vibration } from 'react-native';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';

const PIN_LENGTH = 4;

const SetPin = () => {
    const router = useRouter();

    const [pin, setPin] = useState(Array(PIN_LENGTH).fill(''));
    const [confirmPin, setConfirmPin] = useState(Array(PIN_LENGTH).fill(''));
    const [step, setStep] = useState<'saisie' | 'confirmation'>('saisie');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const pinInputRefs = useRef<(TextInput | null)[]>([]);
    const confirmInputRefs = useRef<(TextInput | null)[]>([]);

    const currentRefs = step === 'saisie' ? pinInputRefs : confirmInputRefs;
    const currentPinArray = step === 'saisie' ? pin : confirmPin;
    const setCurrentPinArray = step === 'saisie' ? setPin : setConfirmPin;

    const title = step === 'saisie' ? "Créez votre Code Secret" : "Confirmez votre Code";
    const buttonText = step === 'saisie' ? "Continuer" : "Créer mon Compte";

    const isCurrentPinComplete = currentPinArray.every(digit => digit.length === 1);
    
    const handleContinue = useCallback((currentInputPinArray: string[], isSaisieStep: boolean) => {
        const finalPinValue = isSaisieStep ? currentInputPinArray.join('') : pin.join('');
        const finalConfirmPinValue = isSaisieStep ? confirmPin.join('') : currentInputPinArray.join('');

        if (isSaisieStep) {
            setStep('confirmation');
            return;
        }

        if (finalPinValue !== finalConfirmPinValue) {
            // Pas de vibration ici
            Alert.alert("Erreur", "Les codes secrets ne correspondent pas.");
            setConfirmPin(Array(PIN_LENGTH).fill(''));
            setPin(Array(PIN_LENGTH).fill(''));
            setStep('saisie');
            return;
        }

        Keyboard.dismiss();
        
        // 🟢 Vibration de succès simple (une seule fois)
        Vibration.vibrate(400); 
        
        setIsSubmitting(true);

        setTimeout(() => {
            setIsSubmitting(false);
            router.push('/top-up');
        }, 1500);
    }, [pin, confirmPin, router]);

    const handlePinChange = (text: string, index: number, pinArray: string[], updateFn: React.Dispatch<React.SetStateAction<string[]>>) => {
        if (isSubmitting) return;

        const newPin = [...pinArray];
        const numericText = text.replace(/[^0-9]/g, '').substring(0, 1);
        const isSaisieStep = pinArray === pin;

        if (!numericText) {
            newPin[index] = '';
            updateFn(newPin);
            return;
        }

        newPin[index] = numericText;
        updateFn(newPin);

        if (newPin.every(digit => digit.length === 1)) {
            setTimeout(() => handleContinue(newPin, isSaisieStep), 100);
            return;
        }

        if (index < PIN_LENGTH - 1) {
            currentRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number, pinArray: string[]) => {
        if (e.nativeEvent.key === 'Backspace' && index > 0 && !pinArray[index]) {
            currentRefs.current[index - 1]?.focus();
        }
    };
    
    useEffect(() => {
        const timer = setTimeout(() => currentRefs.current[0]?.focus(), 500);
        return () => clearTimeout(timer);
    }, [step]);

    const renderPinInputs = (pinArray: string[], refs: React.MutableRefObject<(TextInput | null)[]>, updateFn: React.Dispatch<React.SetStateAction<string[]>>) => (
        <View style={styles.pinContainer}>
            {pinArray.map((digit, index) => (
                <TextInput
                    key={index}
                    ref={(ref) => { refs.current[index] = ref; }}
                    style={[styles.pinInput, isSubmitting && { opacity: 0.5 }]}
                    value={digit}
                    onChangeText={(text) => handlePinChange(text, index, pinArray, updateFn)}
                    onKeyPress={(e) => handleKeyPress(e, index, pinArray)}
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    secureTextEntry 
                    caretHidden={true} 
                    editable={!isSubmitting} 
                />
            ))}
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
                Ce code à 4 chiffres sécurise vos transactions.
            </Text>

            {step === 'saisie' ? 
                renderPinInputs(pin, pinInputRefs, setPin) : 
                renderPinInputs(confirmPin, confirmInputRefs, setConfirmPin)}

            <TouchableOpacity
                onPress={() => handleContinue(currentPinArray, step === 'saisie')} 
                style={[styles.button, (!isCurrentPinComplete || isSubmitting) && styles.buttonDisabled]}
                disabled={!isCurrentPinComplete || isSubmitting}
            >
                {isSubmitting ? (
                    <ActivityIndicator color="#e0f7f6" />
                ) : (
                    <Text style={styles.buttonText}>{buttonText}</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

export default SetPin;

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", backgroundColor: "#fff", paddingTop: 80, paddingHorizontal: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#192741', marginBottom: 10 },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#192741', marginBottom: 40, width: '80%' },
    pinContainer: { flexDirection: 'row', justifyContent: 'space-between', width: 250, marginBottom: 40 },
    pinInput: { width: 50, height: 55, borderWidth: 2, borderRadius: 8, borderColor: '#52bbb7', fontSize: 24, fontWeight: 'bold', color: '#192741' },
    button: { backgroundColor: "#52bbb7", padding: 15, borderRadius: 8, width: 300, height: 55, justifyContent: 'center', alignItems: 'center' },
    buttonDisabled: { backgroundColor: '#67c2ba', opacity: 0.6 },
    buttonText: { color: '#e0f7f6', fontSize: 18, fontWeight: 'bold' },
});