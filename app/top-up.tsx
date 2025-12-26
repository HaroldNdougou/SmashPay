import { StyleSheet, Text, TextInput, View, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, Keyboard, ActivityIndicator } from 'react-native';
import React, { useState, useMemo, useCallback, useEffect } from 'react'; 
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 

const QUICK_AMOUNTS = ['1000', '2500', '5000', '10000', '25000', '50000'];
const BALANCE_KEY = 'user_account_balance';
const USER_FIRST_NAME = 'Pierre'; 

const TopUpScreen = () => {
    const router = useRouter();
    const lastTransactionParams = useLocalSearchParams(); 

    const [amountInput, setAmountInput] = useState(''); 
    const [currentBalance, setCurrentBalance] = useState(0); 
    const [isLoading, setIsLoading] = useState(true); 
    const [isSubmitting, setIsSubmitting] = useState(false); 

    const amount = useMemo(() => amountInput.replace(/[^0-9]/g, ''), [amountInput]);
    const isFormValid = amount && parseFloat(amount) > 0;
    
    const formatBalance = (value: number) => value.toLocaleString('fr-FR');

    const executeTopUp = (amountToProcess: string) => {
        if (!amountToProcess || parseFloat(amountToProcess) <= 0) return;
        Keyboard.dismiss(); 
        setIsSubmitting(true);

        const simulateSuccess = Math.random() < 0.8;
        setTimeout(() => {
            setIsSubmitting(false);
            router.push({
                pathname: '/top-up-status',
                params: { 
                    amount: amountToProcess, 
                    status: simulateSuccess ? 'success' : 'failure',
                }
            });
        }, 1500); 
    };

    useEffect(() => {
        const loadBalance = async () => {
            try {
                const storedBalance = await AsyncStorage.getItem(BALANCE_KEY);
                setCurrentBalance(storedBalance ? parseFloat(storedBalance) : 0);
            } finally { setIsLoading(false); }
        };
        loadBalance();
    }, []); 

    if (isLoading) return <View style={styles.loadingContainer}><ActivityIndicator color="#52bbb7" /></View>;

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex: 1}}>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                
                {/* Header Solde */}
                <View style={styles.headerWrapper}>
                    <View style={styles.balanceContainerTop}>
                        <Text style={styles.balanceLabelTop}>Solde Actuel</Text>
                        <Text style={styles.balanceValueTop}>{formatBalance(currentBalance)} XAF</Text>
                    </View>
                </View>

                <Text style={styles.title}>Bonjour {USER_FIRST_NAME},</Text>
                <Text style={styles.instructionText}>Rechargez votre compte pour commencer</Text> 
                
                <View style={styles.inputWrapper}> 
                    <View style={styles.inputGroup}>
                        <TextInput
                            style={styles.input}
                            placeholder='Montant'
                            keyboardType='numeric' 
                            value={amountInput}
                            onChangeText={setAmountInput} 
                            editable={!isSubmitting}
                        />
                        {amountInput.length > 0 && !isSubmitting && (
                            <TouchableOpacity onPress={() => setAmountInput('')}>
                                <Ionicons name="close-circle" size={22} color="#aaa" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <View style={styles.quickAmountsContainer}>
                    {QUICK_AMOUNTS.map((amt) => (
                        <TouchableOpacity 
                            key={amt} 
                            style={styles.quickAmountButton} 
                            onPress={() => !isSubmitting && (setAmountInput(amt), executeTopUp(amt))}
                            disabled={isSubmitting}
                        >
                            <Text style={styles.quickAmountText}>{amt} F</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                
                <TouchableOpacity
                    onPress={() => executeTopUp(amount)}
                    style={[styles.button, (!isFormValid || isSubmitting) && styles.buttonDisabled]}
                    disabled={!isFormValid || isSubmitting}
                >
                    {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Recharger {amount} XAF</Text>}
                </TouchableOpacity>

                {/* Espace flexible pour pousser le contenu vers le bas */}
                <View style={{ flex: 1, minHeight: 50 }} />

                {/* --- BOUTONS TOUT EN BAS --- */}
                <TouchableOpacity onPress={() => router.push('/payment')} style={styles.skipButton}>
                    <Text style={styles.skipText}>Plus tard, accéder au compte</Text>
                    <Ionicons name="chevron-forward" size={18} color="#52bbb7" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => { AsyncStorage.setItem(BALANCE_KEY, '0'); setCurrentBalance(0); }} style={styles.resetButton}>
                    <Text style={styles.resetButtonText}>Réinitialiser (Mode Test)</Text>
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default TopUpScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    scrollContent: { flexGrow: 1, alignItems: "center", paddingBottom: 30, paddingHorizontal: 30, backgroundColor: "#fff" },
    headerWrapper: { width: '100%', alignItems: 'flex-end', paddingTop: 20, marginBottom: 30 },
    balanceContainerTop: { alignItems: 'flex-end' },
    balanceLabelTop: { fontSize: 12, color: '#192741' },
    balanceValueTop: { fontSize: 18, fontWeight: 'bold' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#192741', textAlign: 'center' },
    instructionText: { fontSize: 18, marginBottom: 30, textAlign: 'center', color: '#192741' },
    inputWrapper: { width: '100%', maxWidth: 350, marginBottom: 20 },
    inputGroup: { flexDirection: 'row', alignItems: 'center', height: 55, borderWidth: 1, borderColor: '#52bbb7', borderRadius: 8, paddingHorizontal: 15 },
    input: { flex: 1, fontSize: 22, fontWeight: 'bold' },
    quickAmountsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%', maxWidth: 350, marginBottom: 40, justifyContent: 'center' },
    quickAmountButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 25, backgroundColor: '#e0f7f6', borderColor: '#52bbb7', borderWidth: 1 },
    quickAmountText: { color: '#192741', fontWeight: '600' },
    button: { backgroundColor: "#52bbb7", padding: 18, borderRadius: 8, width: '100%', maxWidth: 350, height: 60, justifyContent: 'center', alignItems: 'center' },
    buttonDisabled: { backgroundColor: '#ccc' },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    skipButton: { flexDirection: 'row', alignItems: 'center', marginTop: 10, padding: 10 },
    skipText: { color: '#52bbb7', fontSize: 15, fontWeight: '600' },
    resetButton: { marginTop: 10, padding: 8, borderWidth: 1, borderColor: '#F44336', borderRadius: 8, width: '100%', maxWidth: 350, alignItems: 'center', opacity: 0.5 },
    resetButtonText: { color: '#F44336', fontSize: 12, fontWeight: 'bold' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }
});