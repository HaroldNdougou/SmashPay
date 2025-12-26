import React, { useState, useMemo, useRef, useCallback } from 'react';
import { 
    StyleSheet, Text, TextInput, View, TouchableOpacity, 
    ScrollView, Image, Modal, Linking, Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import { Audio } from 'expo-av';

const STORAGE_KEY = '@RecentTransactions';
const COMMON_DESCRIPTIONS = ['Camair', 'Ecole de Police', 'Poste Centrale', 'Carrefour Ekounou', 'Total Fouda', 'Texaco Omnisports'];
const QUICK_AMOUNTS_TAXI = ['100', '150', '200', '250', '300', '350', '400', '500'];

const FAVORITE_PAYMENTS = [
    { label: 'LIS', combined: '400 Ecole de Police' },
    { label: 'Maison', combined: '400 Total Fouda' },
    { label: 'Entraînement', combined: '100 Texaco Omnisports' },
];

interface TaxiPaymentBlockProps {
    detectedEntity: any;
    onValidate: () => void;
}

export default function TaxiPaymentBlock({ detectedEntity, onValidate }: TaxiPaymentBlockProps) {
    const router = useRouter();
    const [combinedInput, setCombinedInput] = useState('');
    const [isSuggesting, setIsSuggesting] = useState(true);
    const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const inputRef = useRef<TextInput>(null);

    async function playSound() {
        try {
            const { sound } = await Audio.Sound.createAsync(require('../../assets/audios/bip.mp3'));
            await sound.playAsync();
        } catch (e) { console.log("Erreur son", e); }
    }

    useFocusEffect(useCallback(() => {
        const loadData = async () => {
            try {
                const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
                if (jsonValue !== null) {
                    const parsed = JSON.parse(jsonValue);
                    setRecentTransactions(parsed.sort((a: any, b: any) => 
                        new Date(b.fullDateTime).getTime() - new Date(a.fullDateTime).getTime()
                    ));
                }
            } catch (e) { console.error(e); }
        };
        loadData();
    }, []));

    const { amount, description } = useMemo(() => {
        const parts = combinedInput.trim().split(/\s+/);
        const amt = (parts[0] || '').replace(/[^0-9]/g, '');
        const desc = parts.slice(1).join(' ').trim();
        return { amount: amt, description: desc };
    }, [combinedInput]);

    const recentMatchSuggestion = useMemo(() => {
        if (!amount) return null;
        const match = recentTransactions.find(t => t.amount === amount && t.description);
        return match ? match.description : null;
    }, [amount, recentTransactions]);

    const filteredSuggestions = useMemo(() => {
        let results = [...COMMON_DESCRIPTIONS];
        if (recentMatchSuggestion) {
            results = [recentMatchSuggestion, ...results.filter(s => s !== recentMatchSuggestion)];
        }
        if (description) {
            return results.filter(s => s.toLowerCase().includes(description.toLowerCase()));
        }
        return (amount && recentMatchSuggestion) ? [recentMatchSuggestion] : [];
    }, [description, amount, recentMatchSuggestion]);

    const handleQuickAmountPress = (amt: string) => {
        playSound();
        setCombinedInput(amt + " ");
        setIsSuggesting(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleInitiatePayment = () => {
        if (parseFloat(amount) > 0) {
            playSound();
            onValidate();
            router.replace({ pathname: '/scan-recipient', params: { amount, description: description || 'Course Taxi' } });
        }
    };

    const selectSuggestion = (s: string) => {
        playSound();
        setCombinedInput(`${amount} ${s}`);
        setIsSuggesting(false);
        Keyboard.dismiss();
    };

    const isAmountValid = parseFloat(amount) > 0;

    return (
        <View style={styles.blockContainer}>
            <View style={styles.inputWrapper}>
                <Text style={styles.label}>Montant / Destination</Text>
                <View style={styles.inputWithIcon}>
                    <TextInput
                        ref={inputRef}
                        style={styles.input}
                        placeholder="Ex: 250 Camair"
                        placeholderTextColor="#52bbb7"
                        value={combinedInput}
                        onChangeText={(t) => { setCombinedInput(t); setIsSuggesting(true); }}
                    />
                    {combinedInput.length > 0 && (
                        <TouchableOpacity onPress={() => setCombinedInput('')} style={{ padding: 5 }}>
                            <Ionicons name="close-circle" size={22} color="#ccc" />
                        </TouchableOpacity>
                    )}
                    
                    {isAmountValid && (
                        <TouchableOpacity 
                            onPress={handleInitiatePayment} 
                            style={styles.quickValidateBtn}
                        >
                            <Ionicons name="send" size={10} color="#fff" />
                        </TouchableOpacity>
                    )}
                </View>

                {isSuggesting && filteredSuggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                        <ScrollView keyboardShouldPersistTaps="always" nestedScrollEnabled>
                            {filteredSuggestions.map((s, i) => (
                                <TouchableOpacity 
                                    key={i} 
                                    style={styles.dropdownItem} 
                                    onPress={() => selectSuggestion(s)}
                                >
                                    <Ionicons 
                                        name={s === recentMatchSuggestion ? "time" : "flash"} 
                                        size={14} 
                                        color={s === recentMatchSuggestion ? "#f39c12" : "#52bbb7"} 
                                        style={{marginRight: 8}} 
                                    />
                                    <Text style={[styles.suggestionText, s === recentMatchSuggestion && { fontWeight: 'bold' }]}>
                                        {s}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}
            </View>

            <Text style={styles.sectionTitle}>Montants Fréquents</Text>
            <View style={styles.quickAmountsContainer}>
                {QUICK_AMOUNTS_TAXI.map(amt => (
                    <TouchableOpacity key={amt} style={styles.quickAmountButton} onPress={() => handleQuickAmountPress(amt)}>
                        <Text style={styles.quickAmountText}>{amt} F</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {recentTransactions.length > 0 && (
                <>
                    <Text style={styles.sectionTitle}>Transactions Récentes</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favoritesScroll} keyboardShouldPersistTaps="always">
                        {recentTransactions.slice(0, 8).map((t, i) => (
                            <TouchableOpacity key={i} style={styles.recentTransactionButton} onPress={() => { playSound(); setCombinedInput(`${t.amount} ${t.description}`); }}>
                                <Ionicons name="time-outline" size={18} color="#192741" style={{ marginRight: 5 }} />
                                <View>
                                    <Text style={styles.favoriteLabel}>{t.amount}F {t.description}</Text>
                                    <Text style={styles.favoriteDate}>{t.displayDate || 'Récemment'}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </>
            )}

            <Text style={styles.sectionTitle}>Mes Favoris</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favoritesScroll} keyboardShouldPersistTaps="always">
                {FAVORITE_PAYMENTS.map((f, i) => (
                    <TouchableOpacity key={i} style={styles.favoriteButton} onPress={() => { playSound(); setCombinedInput(f.combined); }}>
                        <Ionicons name="star" size={16} color="#f39c12" style={{ marginRight: 5 }} />
                        <View>
                            <Text style={styles.favoriteLabel}>{f.label}</Text>
                            <Text style={styles.favoriteValue}>{f.combined}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <TouchableOpacity onPress={handleInitiatePayment} style={[styles.button, !isAmountValid && styles.buttonDisabled]}>
                <Text style={styles.buttonText}>Payer le taxi</Text>
            </TouchableOpacity>

            <Modal visible={isModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity onPress={() => setIsModalVisible(false)} style={styles.closeBtn}><Ionicons name="close" size={28} /></TouchableOpacity>
                        <Image source={detectedEntity?.photo} style={styles.modalPhoto} />
                        <Text style={styles.modalName}>{detectedEntity?.name}</Text>
                        <Text style={styles.modalPlate}>{detectedEntity?.plate}</Text>
                        <TouchableOpacity style={styles.callBtn} onPress={() => Linking.openURL(`tel:${detectedEntity?.phone}`)}>
                            <Text style={{ color: '#fff', fontWeight: 'bold' }}>Appeler</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    blockContainer: { width: '100%', padding: 20 },
    inputWrapper: { marginBottom: 15, zIndex: 1000 },
    label: { fontSize: 14, marginBottom: 5, color: '#666' },
    inputWithIcon: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#52bbb7', borderRadius: 10, height: 55, paddingRight: 8 },
    input: { flex: 1, paddingHorizontal: 15, fontSize: 18, fontWeight: '500' },
    quickValidateBtn: { backgroundColor: '#52bbb7', padding: 7, borderRadius: 25, marginLeft: 5 },
    suggestionsContainer: { 
        position: 'absolute', top: 80, left: 0, right: 0, 
        backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', 
        borderRadius: 8, elevation: 10, zIndex: 2000, maxHeight: 200, overflow: 'hidden' 
    },
    dropdownItem: { padding: 12, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0.5, borderBottomColor: '#eee' },
    suggestionText: { fontSize: 15, color: '#192741' },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', marginTop: 20, marginBottom: 5, color: '#192741' },
    quickAmountsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    quickAmountButton: { padding: 10, borderRadius: 20, backgroundColor: '#e0f7f6', minWidth: 60, alignItems: 'center' },
    quickAmountText: { fontWeight: 'bold', color: '#192741' },
    favoritesScroll: { paddingVertical: 5 },
    favoriteButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 12, marginRight: 10 },
    recentTransactionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 12, borderRadius: 12, marginRight: 10, borderColor: '#ddd', borderWidth: 1 },
    favoriteLabel: { fontWeight: 'bold', fontSize: 14, color: '#192741' },
    favoriteValue: { fontSize: 12, color: '#52bbb7' },
    favoriteDate: { fontSize: 11, color: '#999' },
    button: { backgroundColor: "#52bbb7", padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', padding: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25, alignItems: 'center' },
    modalPhoto: { width: 80, height: 80, borderRadius: 40 },
    modalName: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
    modalPlate: { color: 'gray', marginBottom: 15 },
    callBtn: { backgroundColor: '#192741', padding: 15, borderRadius: 10, width: '100%', alignItems: 'center' },
    closeBtn: { alignSelf: 'flex-end' }
});