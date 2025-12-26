import { StyleSheet, Text, View, TouchableOpacity, TextInput, Modal, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import React, { useState, useCallback, useRef, useEffect } from 'react'; 
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const PIN_LENGTH = 4;

const ConfirmPaymentPin = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { amount = '0', description = '', recipient = 'N/A' } = params as { amount: string, description: string, recipient: string }; 

    const [pin, setPin] = useState(''); 
    const [isErrorVisible, setIsErrorVisible] = useState(false);
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 100);
        return () => clearTimeout(timer);
    }, []);

    const handleConfirmPayment = useCallback((currentPin: string) => {
        if (currentPin.length !== PIN_LENGTH) return;

        if (currentPin !== '1234') {
            setIsErrorVisible(true);
            return;
        }

        router.replace({
            pathname: '/transaction-status',
            params: { amount, description, recipient }
        });
        
    }, [amount, description, recipient, router]);

    const handlePinChange = (text: string) => {
        const cleanedText = text.replace(/[^0-9]/g, '');
        setPin(cleanedText);
        if (cleanedText.length === PIN_LENGTH) {
            handleConfirmPayment(cleanedText);
        }
    };

    const closeErrorAndRetry = () => {
        setIsErrorVisible(false);
        setPin('');
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const renderDots = () => {
        const dots = [];
        for (let i = 0; i < PIN_LENGTH; i++) {
            const isFilled = pin.length > i;
            dots.push(<View key={i} style={[styles.dot, isFilled && styles.dotFilled]} />);
        }
        return dots;
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Finaliser le Paiement</Text>
                
                <View style={styles.summaryBox}>
                    <Text style={styles.summaryText}>Destinataire : <Text style={styles.boldText}>{recipient}</Text></Text>
                    <Text style={styles.summaryText}>Montant : <Text style={styles.boldText}>{amount} XAF</Text></Text>
                    {description ? <Text style={styles.summaryText}>Destination : <Text style={styles.boldText}>{description}</Text></Text> : null}
                </View>

                <Text style={styles.subtitle}>Entrez votre **Code Secret (PIN)**</Text>
                
                <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()} style={styles.dotsContainer}>
                    {renderDots()}
                </TouchableOpacity>

                <TextInput
                    ref={inputRef}
                    style={styles.hiddenInput}
                    keyboardType='number-pad'
                    maxLength={PIN_LENGTH}
                    value={pin}
                    onChangeText={handlePinChange}
                    autoFocus={true}
                />
                
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 25 }}>
                    <Text style={styles.cancelText}>Annuler et Retourner</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* MODAL D'ERREUR VISUELLE */}
            <Modal visible={isErrorVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.errorIconCircle}>
                            <Ionicons name="close" size={40} color="#fff" />
                        </View>
                        <Text style={styles.errorTitle}>Code Incorrect</Text>
                        <Text style={styles.errorMessage}>Le code secret saisi est invalide. Veuillez réessayer.</Text>
                        <TouchableOpacity style={styles.retryBtn} onPress={closeErrorAndRetry}>
                            <Text style={styles.retryBtnText}>Réessayer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
};

export default ConfirmPaymentPin;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    scrollContent: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 30, flexGrow: 1, justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#192741', marginBottom: 10 },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#192741', marginBottom: 30 },
    summaryBox: { backgroundColor: '#e0f7f6', padding: 15, borderRadius: 8, width: '100%', marginBottom: 30 },
    summaryText: { fontSize: 18, color: '#192741', marginBottom: 4 },
    boldText: { fontWeight: 'bold' },
    dotsContainer: { flexDirection: 'row', justifyContent: 'space-between', width: 160, marginBottom: 40 },
    dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#52bbb7' },
    dotFilled: { backgroundColor: '#192741', borderColor: '#192741' },
    hiddenInput: { position: 'absolute', opacity: 0, width: 0, height: 0 },
    cancelText: { color: '#192741', fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
    
    // Styles Modal Erreur
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '80%', backgroundColor: '#fff', padding: 25, borderRadius: 20, alignItems: 'center' },
    errorIconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#e74c3c', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    errorTitle: { fontSize: 20, fontWeight: 'bold', color: '#192741', marginBottom: 10 },
    errorMessage: { fontSize: 14, color: '#7f8c8d', textAlign: 'center', marginBottom: 20 },
    retryBtn: { backgroundColor: '#192741', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25 },
    retryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});