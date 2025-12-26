import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, Vibration } from 'react-native';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUCCESS_SOUND = require('../assets/audios/success_sound.mp3');
const STORAGE_KEY = '@RecentTransactions';

type TransactionStatus = 'success' | 'failure' | 'pending';

const TransactionStatusScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();

    const {
        amount = '',
        recipient = 'N/A',
        description = '',
        status: initialStatus = 'success',
        plate = 'CE-000-XX',
        rating = '4.9'
    } = params as any;

    const [transactionStatus, setTransactionStatus] = useState<TransactionStatus>(initialStatus);
    const isSoa = description.includes("- Soa");

    const recordSuccessTransaction = useCallback(async () => {
        const now = new Date();
        const timeString = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        const newTransaction = {
            amount, recipient, description,
            fullDateTime: now.toISOString(),
            displayDate: `Aujourd'hui ${timeString}`,
        };
        try {
            const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
            const current = jsonValue ? JSON.parse(jsonValue) : [];
            const updated = [newTransaction, ...current.filter((t: any) =>
                !(t.amount === amount && t.description === description)
            )].slice(0, 50);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch (e) { console.error(e); }
    }, [amount, recipient, description]);

    const playSuccessFeedback = useCallback(async () => {
        try {
            const { sound } = await Audio.Sound.createAsync(SUCCESS_SOUND);
            await sound.playAsync();
        } catch (e) { }
        let speechMessage = isSoa
            ? `${amount} francs payés pour ${description.split('-')[0].trim()}.`
            : `${amount} francs ${description || 'payés'}.`;
        setTimeout(() => Speech.speak(speechMessage, { language: 'fr' }), 2000);
    }, [amount, description, isSoa]);

    useEffect(() => {
        if (transactionStatus === 'success') {
            Vibration.vibrate(500);
            playSuccessFeedback();
        } else if (transactionStatus === 'failure') {
            Vibration.vibrate([0, 400, 200, 400]);
        }
    }, [transactionStatus, playSuccessFeedback]);

    const statusConfig = useMemo(() => ({
        success: { icon: 'checkmark-circle' as const, color: '#2ecc71', title: `${amount} XAF` },
        failure: { icon: 'close-circle' as const, color: '#e74c3c', title: 'Échec 😢' },
        pending: { icon: 'time' as const, color: '#f39c12', title: 'Traitement...' }
    })[transactionStatus], [transactionStatus, amount]);

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Partie supérieure et centrale */}
            <View style={styles.contentContainer}>
                <View style={styles.centerBox}>
                    {/* Icône de Statut */}
                    <Ionicons name={statusConfig.icon} size={120} color={statusConfig.color} />

                    {/* Summary Box */}
                    <View style={styles.summaryBox}>
                        <Text style={styles.summaryText}>Montant : <Text style={styles.bold}>{amount} XAF</Text></Text>
                        <Text style={styles.summaryText}>Vers : <Text style={styles.bold}>{recipient}</Text></Text>
                        <Text style={styles.summaryText}>Pour : <Text style={styles.bold}>{description}</Text></Text>
                        <Text style={styles.id}>ID: #SMASH-{Math.floor(Math.random() * 1000000)}</Text>
                        <TouchableOpacity style={styles.historyLink} onPress={() => router.push('/transaction-history')} >
                            <Text style={styles.historyLinkText}>Consulter l'historique des transactions</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Partie basse : Bouton Continuer */}
            <View style={styles.footer}>
                <TouchableOpacity
                    onPress={async () => {
                        if (transactionStatus === 'success') await recordSuccessTransaction();
                        router.replace('/payment');
                    }}
                    style={[styles.button, { backgroundColor: statusConfig.color }]}
                >
                    <Text style={styles.buttonText}>Continuer</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#fff' },
    contentContainer: { flex: 1, paddingHorizontal: 30 },
    centerBox: { alignItems: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', marginVertical: 15 },
    summaryBox: { padding: 20, borderRadius: 12, width: '100%', textAlign: 'center' },
    summaryText: { fontSize: 16, color: '#192741', marginBottom: 5, textAlign: 'center' },
    bold: { fontWeight: 'bold' },
    id: { fontSize: 11, color: '#aaa', marginTop: 10, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: '#ddd' },
    historyLink: { marginTop: 5 },
    historyLinkText: { color: '#666', fontSize: 14, textDecorationLine: 'underline' },
    footer: { padding: 30, paddingBottom: 20 },
    button: { padding: 18, borderRadius: 12, width: '100%', alignItems: 'center' },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default TransactionStatusScreen;