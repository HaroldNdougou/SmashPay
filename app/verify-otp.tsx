import { StyleSheet, Text, View, TouchableOpacity, TextInput, Keyboard, Alert, ActivityIndicator } from 'react-native';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';

const OTP_LENGTH = 6;
const RESEND_TIMER = 30;

const VerifyOtp = () => {
    const router = useRouter();
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [timeLeft, setTimeLeft] = useState(RESEND_TIMER);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const intervalId = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(intervalId);
    }, [timeLeft]);

    const handleVerify = useCallback((currentOtp: string[]) => {
        const fullOtp = currentOtp.join('');
        if (fullOtp.length !== OTP_LENGTH) return;

        Keyboard.dismiss();
        setIsSubmitting(true);

        setTimeout(() => {
            setIsSubmitting(false);
            router.push('/signup-name');
        }, 1200);
    }, [router]);

    const handleOtpChange = (text: string, index: number) => {
        if (isSubmitting) return;
        const newOtp = [...otp];
        const numericText = text.replace(/[^0-9]/g, '');

        if (!numericText) {
            newOtp[index] = '';
            setOtp(newOtp);
            return;
        }

        newOtp[index] = numericText;
        setOtp(newOtp);

        if (newOtp.every(digit => digit.length === 1)) {
            setTimeout(() => handleVerify(newOtp), 50);
            return;
        }

        if (index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && index > 0 && !otp[index]) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => inputRefs.current[0]?.focus(), 100);
        return () => clearTimeout(timer);
    }, []);

    const isOtpComplete = otp.every(digit => digit.length === 1);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Vérification</Text>
            <Text style={styles.subtitle}>
                Code envoyé au <Text style={{ fontWeight: 'bold' }}>+237 6 XX XX XX XX</Text>
            </Text>
            
            {/* 🛑 BOUTON MODIFIER LE NUMÉRO */}
            <TouchableOpacity onPress={() => router.back()} disabled={isSubmitting}>
                <Text style={styles.changeNumberText}>Modifier le numéro</Text>
            </TouchableOpacity>

            <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                    <TextInput
                        key={index}
                        ref={(ref) => { inputRefs.current[index] = ref; }}
                        style={[styles.otpInput, isSubmitting && { opacity: 0.5 }]}
                        value={digit}
                        onChangeText={(text) => handleOtpChange(text, index)}
                        onKeyPress={(e) => handleKeyPress(e, index)}
                        keyboardType="number-pad"
                        maxLength={1}
                        textAlign="center"
                        editable={!isSubmitting}
                        caretHidden={true} 
                    />
                ))}
            </View>

            <TouchableOpacity
                onPress={() => handleVerify(otp)}
                style={[styles.button, (!isOtpComplete || isSubmitting) && styles.buttonDisabled]}
                disabled={!isOtpComplete || isSubmitting}
            >
                {isSubmitting ? <ActivityIndicator color="#e0f7f6" /> : <Text style={styles.buttonText}>Vérifier</Text>}
            </TouchableOpacity>

            <View style={styles.resendContainer}>
                <TouchableOpacity onPress={() => timeLeft === 0 && setTimeLeft(RESEND_TIMER)} disabled={timeLeft > 0 || isSubmitting}>
                    <Text style={[styles.resendText, (timeLeft > 0 || isSubmitting) && styles.resendDisabled]}>
                        {timeLeft > 0 ? `Renvoyer le code (${timeLeft}s)` : "Renvoyer le code"}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default VerifyOtp;

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", backgroundColor: "#fff", paddingTop: 80, paddingHorizontal: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#192741', marginBottom: 10 },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#192741', marginBottom: 5 },
    changeNumberText: { color: '#52bbb7', fontWeight: 'bold', marginBottom: 30, textDecorationLine: 'underline' },
    otpContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '90%', maxWidth: 350, marginBottom: 40 },
    otpInput: { width: 45, height: 55, borderWidth: 2, borderRadius: 8, borderColor: '#67c2ba', fontSize: 24, fontWeight: 'bold', color: '#192741' },
    button: { backgroundColor: "#52bbb7", padding: 15, borderRadius: 8, width: 300, height: 55, justifyContent: 'center', alignItems: 'center' },
    buttonDisabled: { backgroundColor: '#67c2ba', opacity: 0.6 },
    buttonText: { color: '#e0f7f6', fontSize: 18, fontWeight: 'bold' },
    resendContainer: { marginTop: 30 },
    resendText: { color: '#52bbb7', fontSize: 16, fontWeight: '600' },
    resendDisabled: { color: '#aaa' }
});