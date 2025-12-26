import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
// Utilisez des icônes d'Expo pour simuler un design réel
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'; 

// Données de simulation
const userBalance = '850,750';
const recentTransactions = [
    { id: '1', type: 'Payment', description: 'Loyer du mois', amount: '-50,000 XAF', date: 'Hier', icon: 'send' },
    { id: '2', type: 'Deposit', description: 'Reçu de M. John', amount: '+150,000 XAF', date: '2 jours', icon: 'plus-circle' },
    { id: '3', type: 'Transfer', description: 'Achat en ligne', amount: '-12,500 XAF', date: '01/12/2025', icon: 'cart' },
];

const DashboardScreen = () => {
    const router = useRouter();

    const handleAction = (route: string) => {
        if (route === '/payment') {
            router.push('/payment');
        } else if (route === '/scan') {
            // Vous pouvez choisir d'aller directement au scan ou à une page de menu
            router.push('/scan-recipient'); 
        } else {
            Alert.alert("Action", `L'action ${route} n'est pas encore implémentée.`);
        }
    };

    const ActionButton = ({ iconName, label, onPress, color = '#52bbb7' }: { iconName: any, label: string, onPress: () => void, color?: string }) => (
        <TouchableOpacity style={styles.actionButton} onPress={onPress}>
            <View style={[styles.iconContainer, { backgroundColor: color }]}>
                <Ionicons name={iconName} size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView style={styles.container}>
                
                {/* --- Section Tête (Nom de l'utilisateur) --- */}
                <View style={styles.header}>
                    <Text style={styles.welcomeText}>Bonjour, Harold!</Text>
                    <Ionicons name="notifications-outline" size={24} color="#192741" />
                </View>

                {/* --- Solde du Compte --- */}
                <View style={styles.balanceCard}>
                    <Text style={styles.balanceLabel}>Solde Actuel</Text>
                    <Text style={styles.balanceAmount}>{userBalance} XAF</Text>
                    <TouchableOpacity onPress={() => Alert.alert('Historique', 'Afficher l\'historique complet.')}>
                         <Text style={styles.viewHistory}>Afficher l'historique </Text>
                    </TouchableOpacity>
                </View>

                {/* --- Actions Rapides --- */}
                <View style={styles.quickActionsContainer}>
                    <ActionButton 
                        iconName="arrow-up-circle-outline" 
                        label="Payer" 
                        onPress={() => handleAction('/payment')}
                    />
                    <ActionButton 
                        iconName="qr-code-outline" 
                        label="Scanner" 
                        onPress={() => handleAction('/scan')}
                    />
                    <ActionButton 
                        iconName="arrow-down-circle-outline" 
                        label="Déposer" 
                        onPress={() => handleAction('/deposit')}
                    />
                    <ActionButton 
                        iconName="settings-outline" 
                        label="Gérer" 
                        onPress={() => handleAction('/settings')}
                    />
                </View>

                <Text style={styles.sectionTitle}>Transactions Récentes</Text>

                {/* --- Liste des Transactions Récentes --- */}
                <View style={styles.transactionsContainer}>
                    {recentTransactions.map(transaction => (
                        <View key={transaction.id} style={styles.transactionItem}>
                            <MaterialCommunityIcons 
                                name={transaction.icon as any} 
                                size={24} 
                                color={transaction.type === 'Payment' || transaction.type === 'Transfer' ? '#e74c3c' : '#2ecc71'} 
                                style={{marginRight: 10}}
                            />
                            <View style={styles.transactionDetails}>
                                <Text style={styles.transactionDescription}>{transaction.description}</Text>
                                <Text style={styles.transactionDate}>{transaction.date}</Text>
                            </View>
                            <Text 
                                style={[
                                    styles.transactionAmount, 
                                    { color: transaction.amount.startsWith('+') ? '#2ecc71' : '#e74c3c' }
                                ]}
                            >
                                {transaction.amount}
                            </Text>
                        </View>
                    ))}
                </View>
                
            </ScrollView>
        </SafeAreaView>
    );
};

export default DashboardScreen;

// --- Styles ---

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
    },
    welcomeText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#192741',
    },
    
    // --- Solde ---
    balanceCard: {
        backgroundColor: '#192741', // Bleu foncé/marine
        borderRadius: 15,
        padding: 25,
        marginBottom: 30,
        alignItems: 'center',
    },
    balanceLabel: {
        fontSize: 16,
        color: '#e0f7f6',
        marginBottom: 5,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: '900',
        color: '#52bbb7', // Couleur principale
        marginBottom: 10,
    },
    viewHistory: {
        fontSize: 14,
        color: '#67c2ba',
        fontWeight: '600',
    },

    // --- Actions Rapides ---
    quickActionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    actionButton: {
        alignItems: 'center',
        width: '23%',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
    },
    actionLabel: {
        fontSize: 13,
        color: '#192741',
        textAlign: 'center',
        fontWeight: '600',
    },

    // --- Transactions ---
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#192741',
        marginBottom: 15,
    },
    transactionsContainer: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 10,
        marginBottom: 50,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    transactionDetails: {
        flex: 1,
        marginLeft: 5,
    },
    transactionDescription: {
        fontSize: 16,
        fontWeight: '600',
        color: '#192741',
    },
    transactionDate: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});