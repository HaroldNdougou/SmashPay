import { StyleSheet, Text, View, Alert, Dimensions, TouchableOpacity } from 'react-native';
import React, { useState, useEffect, useRef } from 'react'; // 🛑 Import de useRef
import { CameraView, Camera } from 'expo-camera'; 
import { useLocalSearchParams, useRouter } from 'expo-router';

// Dimensions pour définir la zone de scan
const { width } = Dimensions.get('window');
const SCANNER_SIZE = width * 0.8;

const ScanRecipient = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { amount, description } = params;

    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [isProcessing, setIsProcessing] = useState(false); // État pour l'interface utilisateur (facultatif)
    
    // 🛑 NOUVEAU : Référence mutable pour bloquer les scans multiples
    const scannedRef = useRef(false);

    useEffect(() => {
        (async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        })();
    }, []);

    // Gère le résultat du scan
    const handleBarCodeScanned = ({ data }: { data: string }) => {
        
        // 🛑 GARDE-FOU PRINCIPAL : Utilisation du Ref
        if (scannedRef.current) {
            return;
        }
        
        // 🛑 Blocage immédiat des exécutions futures (y compris les lectures concurrentes)
        scannedRef.current = true; 
        setIsProcessing(true); // Indiquer à l'interface qu'un traitement est en cours (utile si on veut afficher un loader)

        const recipientPhoneNumber = data.trim();

        // Validation simple du numéro
        if (!recipientPhoneNumber) {
            Alert.alert("Erreur de QR Code", "Le code scanné n'est pas un numéro Smash Pay valide.", [
                { 
                    text: "Réessayer", 
                    onPress: () => {
                        // 🛑 Réinitialiser le Ref et l'état
                        scannedRef.current = false;
                        setIsProcessing(false);
                    } 
                }
            ]);
            return;
        }
        
        // Simuler un léger délai pour s'assurer que le ref a été mis à jour partout
        setTimeout(() => {
            // Naviguer vers la confirmation finale du PIN, en incluant le destinataire
            router.push({
                pathname: '/confirm-payment-pin',
                params: {
                    amount,
                    description,
                    recipient: recipientPhoneNumber
                }
            });
        }, 100); 
    };

    if (hasPermission === null) {
        return <View style={styles.container}><Text>Demande de permission caméra...</Text></View>;
    }
    if (hasPermission === false) {
        return <View style={styles.container}><Text>Accès caméra refusé. Veuillez l'activer dans les réglages.</Text></View>;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Scanner le Code Destinataire</Text>
            <View style={styles.scannerContainer}>
                <CameraView
                    onBarcodeScanned={handleBarCodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: ["qr"], 
                    }}
                    style={StyleSheet.absoluteFillObject}
                />
                <View style={styles.qrFrame} />
            </View>
            <Text style={styles.instruction}>
                Placez le **QR Code** de votre destinataire dans le cadre.
            </Text>

            {/* 🛑 Feedback visuel (facultatif) */}
            {isProcessing && <Text style={styles.processingText}>Scan Détecté, Traitement...</Text>}

            <TouchableOpacity
                onPress={() => router.back()}
                style={styles.cancelButton}
                disabled={isProcessing} // Désactiver pendant le traitement
            >
                <Text style={styles.cancelButtonText}>Annuler le paiement</Text>
            </TouchableOpacity>
        </View>
    );
};

export default ScanRecipient;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingTop: 50,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#192741',
        marginBottom: 30,
    },
    scannerContainer: {
        width: SCANNER_SIZE,
        height: SCANNER_SIZE,
        overflow: 'hidden',
        borderRadius: 10,
        marginBottom: 20,
    },
    qrFrame: {
        width: SCANNER_SIZE,
        height: SCANNER_SIZE,
        borderWidth: 4,
        borderColor: '#52bbb7', 
        borderRadius: 10,
        backgroundColor: 'transparent',
    },
    instruction: {
        fontSize: 16,
        color: '#192741',
        textAlign: 'center',
        marginHorizontal: 30,
        marginBottom: 20,
    },
    processingText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#52bbb7',
        marginBottom: 20,
    },
    cancelButton: {
        padding: 10,
        marginTop: 10,
    },
    cancelButtonText: {
        color: '#192741',
        fontSize: 16,
        fontWeight: '600',
    }
});