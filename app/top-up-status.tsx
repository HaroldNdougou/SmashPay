import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import React, { useMemo, useEffect } from 'react'; 
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 

// Définir la clé de stockage (doit correspondre à celle de top-up.tsx)
const BALANCE_KEY = 'user_account_balance'; 

type TopUpStatusParams = {
    amount?: string;
    status?: 'success' | 'failure' | string; 
    transactionId?: string;
    currentBalance?: string; 
    newBalance?: string;     
};

const TopUpStatusScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams<TopUpStatusParams>();

    const { amount, status, transactionId, currentBalance, newBalance } = params;
    const isSuccess = status === 'success';

    // Fonction utilitaire pour le formatage monétaire
    const formatAmount = (value: string | undefined) => {
        if (!value) return '0';
        return parseFloat(value).toLocaleString('fr-FR');
    };

    // --- Fonction de Sauvegarde Asynchrone (Déclenchée au Succès) ---
    const saveNewBalance = async () => {
        if (newBalance) {
            try {
                // Sauvegarder le nouveau solde calculé (qui est passé dans les params)
                await AsyncStorage.setItem(BALANCE_KEY, newBalance);
                console.log(`AsyncStorage mis à jour avec le nouveau solde : ${newBalance}`);
            } catch (e) {
                console.error("Erreur de sauvegarde du nouveau solde", e);
                Alert.alert("Erreur critique", "Impossible de sauvegarder le nouveau solde localement.");
            }
        }
    };
    
    // --- Déclenchement de la Sauvegarde au chargement de l'écran (si Succès) ---
    useEffect(() => {
        if (isSuccess) {
            // Sauvegarde immédiate du nouveau solde dans AsyncStorage
            saveNewBalance();
        }
    }, [isSuccess]);


    // --- Logique d'affichage ---
    const transactionDetails = useMemo(() => {
        const iconName: keyof typeof Ionicons.glyphMap = isSuccess ? "checkmark-circle" : "close-circle";
        const iconColor = isSuccess ? "#4CAF50" : "#F44336";
        const title = isSuccess ? "Recharge Réussie !" : "Recharge Échouée";
        const message = isSuccess 
            ? `Votre solde a été crédité de ${formatAmount(amount)} XAF.`
            : `La tentative de recharge de ${formatAmount(amount)} XAF a échoué. Veuillez réessayer ou contacter le support.`;
        
        return { isSuccess, iconName, iconColor, title, message };
    }, [amount, status]); 

    // --- Fonctions de navigation ---
    const handleGoHome = () => {
        // Retour à la page de recharge.
        // Puisque la sauvegarde AsyncStorage a été faite (si succès),
        // top-up.tsx lira automatiquement la nouvelle valeur au focus/montage.
        router.replace('/payment');
    };

    const handleRetry = () => {
        router.replace('/top-up'); 
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.card, { borderColor: transactionDetails.iconColor }]}>
                
                <Ionicons 
                    name={transactionDetails.iconName} 
                    size={80} 
                    color={transactionDetails.iconColor} 
                    style={styles.icon}
                />
                
                <Text style={[styles.title, { color: transactionDetails.iconColor }]}>
                    {transactionDetails.title}
                </Text>
                
                <Text style={styles.message}>
                    {transactionDetails.message}
                </Text>

                {transactionDetails.isSuccess && (
                    <View style={styles.detailContainer}>
                        
                        {/* AFFICHAGE DU SOLDE (avant/après) */}
                        <Text style={styles.detailText}>
                            Ancien Solde : <Text style={styles.bold}>{formatAmount(currentBalance)} XAF</Text>
                        </Text>
                        
                        <Text style={styles.detailText}>
                            Montant Rechargé : <Text style={[styles.bold, styles.highlight]}>+{formatAmount(amount)} XAF</Text>
                        </Text>
                        
                        <View style={styles.separator} />
                        
                        <Text style={styles.detailText}>
                            Nouveau Solde : <Text style={[styles.bold, styles.newBalance]}>{formatAmount(newBalance)} XAF</Text>
                        </Text>
                        
                        <Text style={styles.smallText}>ID Transaction: {transactionId}</Text>
                        
                    </View>
                )}
                
                {!transactionDetails.isSuccess && (
                    <View style={styles.detailContainer}>
                         <Text style={styles.smallText}>ID Transaction: {transactionId || 'Non spécifié'}</Text>
                         <Text style={styles.detailText}>Solde Actuel : <Text style={styles.bold}>{formatAmount(currentBalance)} XAF</Text></Text>
                    </View>
                )}


                {!transactionDetails.isSuccess && (
                    <TouchableOpacity
                        onPress={handleRetry}
                        style={[styles.button, styles.retryButton]}
                    >
                        <Text style={styles.buttonText}>Réessayer la Recharge</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    onPress={handleGoHome}
                    style={[styles.button, transactionDetails.isSuccess ? styles.successButton : styles.homeButton]}
                >
                    <Text style={[styles.buttonText, { color: transactionDetails.isSuccess ? '#fff' : '#192741' }]}>
                        {transactionDetails.isSuccess ? "Continuer" : "Retour à l'Accueil"}
                    </Text>
                </TouchableOpacity>

            </View>
        </SafeAreaView>
    );
};

export default TopUpStatusScreen;

// --- Styles (inchangés) ---

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center', },
    card: {
        width: '90%', maxWidth: 400, backgroundColor: '#fff', borderRadius: 15,
        padding: 30, alignItems: 'center', borderWidth: 3, shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 8,
    },
    icon: { marginBottom: 20, },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, },
    message: { fontSize: 16, textAlign: 'center', color: '#444', marginBottom: 25, },
    detailContainer: {
        width: '100%', paddingVertical: 15, paddingHorizontal: 20, backgroundColor: '#f9f9f9',
        borderRadius: 10, marginBottom: 25, borderLeftWidth: 4, borderLeftColor: '#52bbb7',
    },
    detailText: { fontSize: 15, color: '#192741', lineHeight: 28, },
    bold: { fontWeight: 'bold', },
    highlight: { color: '#4CAF50', },
    newBalance: { fontSize: 18, color: '#192741', },
    smallText: { fontSize: 12, color: '#888', marginTop: 10, },
    separator: { height: 1, backgroundColor: '#ddd', marginVertical: 10, width: '100%', },
    button: { padding: 15, borderRadius: 8, width: '100%', alignItems: 'center', marginTop: 15, },
    retryButton: { backgroundColor: '#F44336', borderColor: '#F44336', borderWidth: 0, },
    successButton: { backgroundColor: '#52bbb7', borderWidth: 0, },
    homeButton: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', },
    buttonText: { fontSize: 18, fontWeight: 'bold', color: '#fff', }
});