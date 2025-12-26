import React, { useState, useRef, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Easing, ScrollView, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import TaxiPaymentBlock from '../components/payment/TaxiPaymentBlock';
import SoaPaymentBlock from '../components/payment/CarSoaBlock';

const PaymentScreen = () => {
    const router = useRouter();
    const [isSearchingBeacon, setIsSearchingBeacon] = useState(true);
    const [detectedEntity, setDetectedEntity] = useState<any>(null);
    const [showMap, setShowMap] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    const shimmerAnim = useRef(new Animated.Value(0)).current;
    const fadeOutAnim = useRef(new Animated.Value(1)).current;
    const progress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(shimmerAnim, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true })
        ).start();
        setupTestNotification();
    }, []);

    const translateX = shimmerAnim.interpolate({
        inputRange: [0, 1], outputRange: [-300, 300],
    });

    const setupTestNotification = async () => {
        try {
            await Notifications.cancelAllScheduledNotificationsAsync();
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "🚖 Taxi détecté",
                    body: "Pressez fort ici pour payer (3D Touch).",
                    categoryIdentifier: 'TAXI_PAYMENT',
                    sound: true,
                },
                trigger: {
                    type: SchedulableTriggerInputTypes.TIME_INTERVAL,
                    seconds: 10,
                    repeats: false,
                } as Notifications.TimeIntervalTriggerInput,
            });
        } catch (e) { console.log(e); }
    };

    const stopNotifications = async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();
        Alert.alert("Désactivé", "Rappels stoppés.");
    };

    const playDetectionSound = async () => {
        try {
            const { sound } = await Audio.Sound.createAsync(require('../assets/audios/pop.mp3'));
            await sound.playAsync();
        } catch (e) { console.log(e); }
    };

    useFocusEffect(useCallback(() => {
        startDetection();
        return () => { progress.removeAllListeners(); };
    }, []));

    const startDetection = () => {
        setIsSearchingBeacon(true);
        setDetectedEntity(null);
        fadeOutAnim.setValue(1);
        setTimeout(async () => {
            await playDetectionSound();
            setIsSearchingBeacon(false);
            const isSoa = Math.random() > 0.5;
            if (isSoa) {
                setDetectedEntity({ type: 'car_soa' });
                startBusSimulation();
            } else {
                setDetectedEntity({ type: 'taxi', plate: "CE 123 AA", photo: require('../assets/images/taxi.jpg') });
            }
        }, 2500);
    };

    const startBusSimulation = () => {
        progress.setValue(0);
        Animated.loop(
            Animated.sequence([
                Animated.timing(progress, { toValue: 1, duration: 60000, easing: Easing.linear, useNativeDriver: false }),
                Animated.timing(progress, { toValue: 0, duration: 60000, easing: Easing.linear, useNativeDriver: false })
            ])
        ).start();
        progress.addListener(({ value }) => { setCurrentStep(Math.round(value * 8)); });
    };

    if (isSearchingBeacon) {
        return (
            <View style={styles.container}>
                <View style={{ padding: 25, paddingTop: 60 }}>
                    <View style={styles.shimmerBox}><Animated.View style={[styles.shimmerLine, { transform: [{ translateX }] }]} /></View>
                    <View style={[styles.shimmerBox, { height: 150, borderRadius: 15 }]}><Animated.View style={[styles.shimmerLine, { transform: [{ translateX }] }]} /></View>
                </View>
            </View>
        );
    }

    const isSoa = detectedEntity?.type === 'car_soa';

    return (
        <Animated.View style={[styles.container, { backgroundColor: isSoa ? '#1e3799' : '#fff', opacity: fadeOutAnim }]}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => {
                Animated.timing(fadeOutAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(startDetection);
            }}>
                <Ionicons name="close-circle" size={32} color={isSoa ? "#fff" : "#2c3e50"} />
            </TouchableOpacity>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={{ width: '100%', alignItems: 'center' }}>
                    <Ionicons name={isSoa ? "bus" : "car"} size={50} color={isSoa ? "#fff" : "#2c3e50"} style={{ marginTop: 30 }} />
                    <Text style={[styles.title, { color: isSoa ? "#fff" : "#2c3e50" }]}>
                        {isSoa ? "Ligne Soa - Direct" : `Taxi - ${detectedEntity?.plate}`}
                    </Text>

                    {isSoa ? (
                        <SoaPaymentBlock
                            onValidate={(amt, dest) => router.replace({
                                pathname: '/scan-recipient',
                                params: {
                                    amount: amt.toString(),
                                    description: dest // Reçoit "X places - Soa"
                                }
                            })}
                            showMap={showMap}
                            setShowMap={setShowMap}
                            currentStep={currentStep}
                            progress={progress}
                        />
                    ) : (
                        <>
                            <TaxiPaymentBlock
                                detectedEntity={detectedEntity}
                                onValidate={() => { }}
                            />
                            <TouchableOpacity onPress={stopNotifications} style={styles.stopNotifBtn}>
                                <Ionicons name="notifications-off-outline" size={16} color="#e74c3c" />
                                <Text style={styles.stopNotifText}>Arrêter les rappels</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    shimmerBox: { width: '100%', height: 35, backgroundColor: '#f2f2f2', marginBottom: 15, borderRadius: 10 },
    shimmerLine: { width: '100%', height: '100%', backgroundColor: 'rgba(255,255,255,0.5)', position: 'absolute' },
    title: { fontSize: 20, fontWeight: 'bold', marginVertical: 10 },
    closeBtn: { position: 'absolute', top: 45, right: 20, zIndex: 100 },
    stopNotifBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 20, padding: 10 },
    stopNotifText: { color: '#e74c3c', marginLeft: 8, fontSize: 13, fontWeight: '500' }
});

export default PaymentScreen;