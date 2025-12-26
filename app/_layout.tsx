import { Stack } from "expo-router";
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configuration pour afficher la notif même quand l'app est au premier plan
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function RootLayout() {
  useEffect(() => {
    const configureNotifications = async () => {
      // 1. Demande d'autorisation (Obligatoire sur iPhone)
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') return;

      // 2. Enregistrement des boutons pour l'appui forcé (3D Touch)
      await Notifications.setNotificationCategoryAsync('TAXI_PAYMENT', [
        { 
          identifier: 'PAY_100', 
          buttonTitle: 'Payer 100F', 
          options: { opensAppToForeground: false, isAuthenticationRequired: true } 
        },
        { 
          identifier: 'PAY_250', 
          buttonTitle: 'Payer 250F', 
          options: { opensAppToForeground: false, isAuthenticationRequired: true } 
        },
        { 
          identifier: 'VOICE_INPUT', 
          buttonTitle: '🎙️ Saisie Vocale', 
          options: { opensAppToForeground: true }  
        },
      ]);
    };

    configureNotifications();

    // Gestion du clic sur les boutons
    const subscription = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const { actionIdentifier } = response;
      let amount = "";
      if (actionIdentifier === 'PAY_100') amount = "100F";
      if (actionIdentifier === 'PAY_250') amount = "250F";

      if (amount) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "✅ Transaction réussie",
            body: `Votre paiement de ${amount} a été validé.`,
            sound: 'default',
          },
          trigger: null,
        });
      }
    });

    return () => subscription.remove();
  }, []);
  
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Home', headerShown: false }} />
      <Stack.Screen name="signup-phone" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="verify-otp" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="signup-name" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="set-pin" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="top-up" options={{ title: '', headerShown: false }} />
      <Stack.Screen name="top-up-status" options={{ title: '', headerShown: false }} />
      <Stack.Screen name="payment" options={{ title: '', headerShown: false }} />
      <Stack.Screen name="scan-recipient" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="confirm-payment-pin" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="dashboard" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="transaction-status" options={{ title: '', headerTintColor: '#52bbb7', headerBackTitle: 'Retour', }} />
      <Stack.Screen name="transaction-history" options={{ title: '', headerShown: false }} />
    </Stack>
  );
}