import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@RecentTransactions';

const TransactionHistoryScreen = () => {
    const router = useRouter();
    const [groupedHistory, setGroupedHistory] = useState<{title: string, data: any[]}[]>([]);

    useEffect(() => {
        loadAndGroupHistory();
    }, []);

    const loadAndGroupHistory = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
            if (jsonValue) {
                const rawData = JSON.parse(jsonValue);
                const groups: { [key: string]: any[] } = {};

                rawData.forEach((item: any) => {
                    const dateKey = item.displayDate.split(' ')[0]; 
                    if (!groups[dateKey]) groups[dateKey] = [];
                    groups[dateKey].push(item);
                });

                const formattedGroups = Object.keys(groups).map(key => ({
                    title: key,
                    data: groups[key]
                }));
                setGroupedHistory(formattedGroups);
            }
        } catch (e) { console.error(e); }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.receiptWrapper}>
            <View style={styles.zigzagContainer}>
                {[...Array(20)].map((_, i) => (
                    <View key={i} style={styles.zigzagTooth} />
                ))}
            </View>

            <View style={styles.receiptBody}>
                <View style={styles.row}>
                    <Text style={styles.description} numberOfLines={0}>{item.description}</Text>
                    <Text style={styles.amount}>{item.amount} XAF</Text>
                </View>

                <Text style={styles.recipient} numberOfLines={0}>Taxi : {item.recipient}</Text>

                <View style={styles.footerRow}>
                    <Text style={styles.date}>{item.displayDate.split(' ').slice(1).join(' ')}</Text>
                    <Ionicons name="checkmark-done" size={16} color="#2ecc71" />
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Bouton Retour Flottant */}
            <TouchableOpacity style={styles.fab} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <FlatList
                data={groupedHistory}
                keyExtractor={(item) => item.title}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <Text style={styles.mainTitle}>Dernières transactions</Text>
                }
                renderItem={({ item }) => (
                    <View>
                        <View style={styles.dateHeader}>
                            <View style={styles.line} />
                            <Text style={styles.dateTitle}>{item.title}</Text>
                            <View style={styles.line} />
                        </View>
                        {item.data.map((trans, index) => (
                            <View key={index}>{renderItem({ item: trans })}</View>
                        ))}
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={60} color="#ddd" />
                        <Text style={styles.emptyText}>Aucun reçu disponible</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#f4f4f4' },
    mainTitle: { 
        fontSize: 24, 
        fontWeight: '900', 
        color: '#192741', 
        marginBottom: 10, 
        marginTop: 10,
        textAlign: 'left'
    },
    listContent: { padding: 25, paddingTop: 100 },
    fab: {
        position: 'absolute',
        top: 50,
        left: 20,
        backgroundColor: '#192741',
        width: 45,
        height: 45,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        elevation: 5
    },
    dateHeader: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
    dateTitle: { marginHorizontal: 10, fontSize: 11, fontWeight: 'bold', color: '#192741', textTransform: 'uppercase' },
    line: { flex: 1, height: 1, backgroundColor: '#eee' },
    
    receiptWrapper: { marginBottom: 20, elevation: 2 },
    zigzagContainer: { flexDirection: 'row', overflow: 'hidden', height: 10, marginBottom: -1 },
    zigzagTooth: {
        width: 15,
        height: 15,
        backgroundColor: '#fff',
        transform: [{ rotate: '45deg' }],
        marginTop: 5,
        marginHorizontal: -2,
    },
    receiptBody: { 
        backgroundColor: '#fff', 
        padding: 20, 
        paddingTop: 10,
        borderBottomLeftRadius: 4, 
        borderBottomRightRadius: 4 
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    description: { fontSize: 14, fontWeight: '900', color: '#192741', flex: 1, marginRight: 10, textTransform: 'uppercase' },
    amount: { fontSize: 15, fontWeight: 'bold', color: '#000' },
    recipient: { fontSize: 12, color: '#666', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5', paddingBottom: 8 },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    date: { fontSize: 10, color: '#aaa', fontStyle: 'italic' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { marginTop: 10, color: '#aaa', fontSize: 14 }
});

export default TransactionHistoryScreen;