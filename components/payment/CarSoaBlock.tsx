import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, Text, TextInput, View, TouchableOpacity, Animated, Easing, ActivityIndicator, LayoutAnimation, Platform, UIManager, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import Svg, { Path } from 'react-native-svg';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PARCOURS_SOA = ['Soa', 'Nkolfoulou', 'Fougerole', 'Eleveur', 'Ngousso', 'Omnisports', 'Fouda', 'Elig Essono', 'Camair'];
const MAX_DESTINATIONS = 10;
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface SoaProps {
    onValidate: (amount: number, description: string) => void;
    showMap: boolean;
    setShowMap: (val: boolean) => void;
    currentStep: number;
    progress: Animated.Value;
}

interface SelectedDest {
    id: string;
    name: string;
    price: number;
}

const SoaPaymentBlock = ({ onValidate, showMap, setShowMap, currentStep, progress }: SoaProps) => {
    const [selectedDestinations, setSelectedDestinations] = useState<SelectedDest[]>([]);
    const [combinedInput, setCombinedInput] = useState('');
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const spinAnim = useRef(new Animated.Value(0)).current;
    const lineLength = 1000;

    useEffect(() => {
        const startRotation = () => {
            spinAnim.setValue(0);
            Animated.loop(
                Animated.timing(spinAnim, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })
            ).start();
        };
        startRotation();
        return sound ? () => { sound.unloadAsync(); } : undefined;
    }, []);

    const playPopSound = async () => {
        try {
            const { sound: newSound } = await Audio.Sound.createAsync(require('../../assets/audios/bip.mp3'));
            setSound(newSound);
            await newSound.playAsync();
        } catch (e) { console.log("Erreur son", e); }
    };

    // Synchronisation : Badges -> Champ Texte
    useEffect(() => {
        const textValue = selectedDestinations
            .map(d => `${d.price} ${d.name}`)
            .join(' + ');
        setCombinedInput(textValue);
    }, [selectedDestinations]);

    // Calcul du montant total (Logique originale basée sur les nombres présents dans le texte)
    const totalAmount = useMemo(() => {
        const matches = combinedInput.match(/\d+/g);
        if (!matches) return 0;
        return matches.reduce((acc, val) => acc + parseInt(val, 10), 0);
    }, [combinedInput]);

    const isAmountValid = totalAmount > 0;

    const handleAddDestination = async (name: string) => {
        if (selectedDestinations.length >= MAX_DESTINATIONS) {
            Alert.alert("Limite atteinte", "Maximum 10 destinations par paiement.");
            return;
        }
        LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
        await playPopSound();
        const newDest: SelectedDest = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            price: 350
        };
        setSelectedDestinations(prev => [...prev, newDest]);
    };

    const removeDestination = async (id: string) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        await playPopSound();
        setSelectedDestinations(prev => prev.filter(d => d.id !== id));
    };

    const handlePayPress = async () => {
    if (!isAmountValid || isLoading) return;
    setIsLoading(true);

    const nbPlaces = selectedDestinations.length;
    // On formate la description pour transaction-status
    const descriptionSoa = `${nbPlaces} place${nbPlaces > 1 ? 's' : ''} - Soa`;

    setTimeout(() => {
        // On passe totalAmount et la nouvelle description
        onValidate(totalAmount, descriptionSoa); 
        setIsLoading(false);
    }, 800);
};

    // --- Animations Map ---
    const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
    const strokeDashoffset = progress.interpolate({ inputRange: [0, 1], outputRange: [lineLength, 0] });
    const busLeft = progress.interpolate({
        inputRange: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1],
        outputRange: ['10%', '45%', '80%', '80%', '45%', '10%', '10%', '45%', '80%']
    });
    const busTop = progress.interpolate({
        inputRange: [0, 0.25, 0.375, 0.5, 0.75, 0.875, 1],
        outputRange: [0, 0, 115, 115, 230, 230, 230]
    });
    const pathData = "M 40 10 L 280 10 C 330 10 330 125 280 125 L 40 125 C -10 125 -10 240 40 240 L 280 240";
    const rows = [];
    for (let i = 0; i < PARCOURS_SOA.length; i += 3) { rows.push(PARCOURS_SOA.slice(i, i + 3)); }

    if (showMap) {
        return (
            <View style={{ width: '100%', alignItems: 'center' }}>
                <View style={styles.mapHeader}>
                    <TouchableOpacity style={styles.backBtnAbsolute} onPress={() => setShowMap(false)}>
                        <Ionicons name="arrow-back-circle" size={38} color="#badc58" />
                    </TouchableOpacity>
                    <Text style={styles.mapActiveTitle}>TRAJET EN TEMPS RÉEL</Text>
                </View>
                <View style={styles.snakeContainer}>
                    <Svg style={StyleSheet.absoluteFill}>
                        <Path d={pathData} stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
                        <AnimatedPath d={pathData} stroke="#badc58" strokeWidth="3" fill="none" strokeDasharray={lineLength} strokeDashoffset={strokeDashoffset} />
                    </Svg>
                    <Animated.View style={[styles.busContainer, { left: busLeft, top: busTop }]}>
                        <Ionicons name="bus" size={20} color="#badc58" />
                    </Animated.View>
                    {rows.map((row, rowIndex) => (
                        <View key={rowIndex} style={[styles.snakeRow, { flexDirection: rowIndex % 2 !== 0 ? 'row-reverse' : 'row' }]}>
                            {row.map((dest, dIdx) => {
                                const globalIdx = rowIndex * 3 + dIdx;
                                const isPassed = globalIdx <= currentStep;
                                return (
                                    <View key={dest} style={styles.snakePointWrapper}>
                                        <View style={styles.snakePoint}>
                                            <View style={[styles.innerPoint, isPassed && { backgroundColor: '#badc58', borderColor: '#badc58' }]} />
                                            <Text style={[styles.snakeText, isPassed && { color: '#badc58' }]}>{dest}</Text>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    ))}
                </View>
                <TouchableOpacity style={styles.backToPayBtn} onPress={() => setShowMap(false)}>
                    <Text style={styles.backToPayText}>RETOUR AU PAIEMENT</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ width: '100%' }}>
            <TouchableOpacity style={styles.mapIconBtn} onPress={() => setShowMap(true)}>
                <Animated.View style={[styles.dashedCircle, { transform: [{ rotate: spin }] }]} />
                <Ionicons name="location" size={18} color="#badc58" />
            </TouchableOpacity>

            <View style={styles.soaCard}>
                <Text style={styles.soaLabel}>DESTINATIONS</Text>
                <View style={styles.soaGrid}>
                    {PARCOURS_SOA.map(item => (
                        <TouchableOpacity key={item} style={styles.soaDestBtn} onPress={() => handleAddDestination(item)}>
                            <Text style={styles.soaDestText} numberOfLines={1}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Badges avec FlexWrap pour passage à la ligne */}
            <View style={styles.badgesWrapper}>
                {selectedDestinations.map((dest) => (
                    <View key={dest.id} style={styles.badge}>
                        <Text style={styles.badgeText}>{dest.name}</Text>
                        <TouchableOpacity onPress={() => removeDestination(dest.id)} style={styles.badgeClose}>
                            <Ionicons name="close-circle" size={16} color="#1e3799" />
                        </TouchableOpacity>
                    </View>
                ))}
            </View>

            <View style={styles.inputWrapper}>
                <View style={styles.inputContainer}>
                    <TextInput 
                        style={styles.soaInput} 
                        value={combinedInput} 
                        onChangeText={setCombinedInput} 
                        placeholder="Montant total" 
                        placeholderTextColor="rgba(255,255,255,0.4)" 
                    />
                    {combinedInput.length > 0 && (
                        <TouchableOpacity onPress={() => { setSelectedDestinations([]); setCombinedInput(''); }} style={styles.clearBtn}>
                            <Ionicons name="close-circle" size={22} color="rgba(255,255,255,0.6)" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {totalAmount > 0 && (
                <View style={styles.totalWrapper}>
                    <Text style={styles.totalLabel}>MONTANT TOTAL À PAYER</Text>
                    <Text style={styles.totalValue}>{totalAmount} F CFA</Text>
                </View>
            )}

            <TouchableOpacity 
                style={[styles.payBtn, (!isAmountValid) && { opacity: 0.5 }]} 
                onPress={handlePayPress}
                disabled={!isAmountValid || isLoading}
            >
                {isLoading ? <ActivityIndicator color="#1e3799" /> : <Text style={styles.payBtnText}>PAYER LE CONVOYEUR</Text>}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    mapIconBtn: { position: 'absolute', top: -75, right: '34%', zIndex: 30, width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
    dashedCircle: { position: 'absolute', width: '70%', height: '70%', borderRadius: 18, borderWidth: 1.5, borderColor: '#badc58', borderStyle: 'dashed' },
    mapHeader: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20, height: 40 },
    backBtnAbsolute: { position: 'absolute', left: 0, top: 0, zIndex: 50 },
    mapActiveTitle: { fontWeight: 'bold', fontSize: 14, color: '#badc58' },
    soaCard: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 15, padding: 12 },
    soaLabel: { fontWeight: 'bold', fontSize: 10, color: '#badc58', marginBottom: 10 },
    soaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
    soaDestBtn: { backgroundColor: '#fff', paddingVertical: 10, borderRadius: 8, width: '30%', alignItems: 'center' },
    soaDestText: { color: '#1e3799', fontWeight: 'bold', fontSize: 11 },
    badgesWrapper: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 15, gap: 8, justifyContent: 'flex-start' },
    badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#badc58', borderRadius: 20, paddingLeft: 10, paddingRight: 4, paddingVertical: 4 },
    badgeText: { color: '#1e3799', fontSize: 11, fontWeight: 'bold' },
    badgeClose: { marginLeft: 4 },
    inputWrapper: { width: '100%', marginTop: 20 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.3)' },
    soaInput: { flex: 1, color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center', paddingVertical: 10 },
    clearBtn: { padding: 5, position: 'absolute', right: 0 },
    totalWrapper: { marginTop: 15, alignItems: 'center' },
    totalLabel: { color: '#fff', fontSize: 9, opacity: 0.7, fontWeight: 'bold' },
    totalValue: { color: '#badc58', fontSize: 24, fontWeight: '900' },
    payBtn: { backgroundColor: '#badc58', padding: 16, borderRadius: 12, marginTop: 25, alignItems: 'center', minHeight: 55, justifyContent: 'center' },
    payBtnText: { color: '#1e3799', fontWeight: '900' },
    snakeContainer: { width: '100%', height: 320, position: 'relative' },
    busContainer: { position: 'absolute', zIndex: 100, marginTop: -5, marginLeft: -5 },
    snakeRow: { width: '100%', justifyContent: 'space-between', marginBottom: 80, paddingHorizontal: 10 },
    snakePointWrapper: { alignItems: 'center', flex: 1 },
    snakePoint: { alignItems: 'center', zIndex: 10 },
    innerPoint: { width: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderWidth: 2, borderColor: '#fff' },
    snakeText: { color: '#fff', fontSize: 8, fontWeight: '700', marginTop: 4, textAlign: 'center' },
    backToPayBtn: { borderWidth: 1, borderColor: '#badc58', padding: 12, borderRadius: 10, marginTop: 20 },
    backToPayText: { color: '#badc58', fontWeight: 'bold', fontSize: 12 }
});

export default SoaPaymentBlock;