import { Text, View } from "react-native";
import { Link } from 'expo-router';
import ImageViewer from '@/components/ImageViewer';

const PlaceholderImage = require('@/assets/images/logo-smash-pay.png');

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
      }}
    >
      <ImageViewer imgSource={PlaceholderImage} />
      <Text style={{ fontSize: 18 }} > Bienvenue sur{' '}
        <Text style={{ color: "#52bbb7" }}>Smash Pay</Text>
      </Text>
      <Link
        href="/signup-phone"
        style={{
          marginTop: 20,
          borderRadius: 5,
          fontSize: 18,
          color: "#52bbb7",
          backgroundColor: "#e0f7f6",
          padding: 10,
          paddingHorizontal: 20,
          width: 200,
          textAlign: "center",
        }}
      >Créer un compte</Link>
      <Link
        href="/"
        style={{
          marginTop: 10,
          borderRadius: 5,
          fontSize: 18,
          color: "#52bbb7",
          backgroundColor: "#e0f7f6",
          padding: 10,
          paddingHorizontal: 20,
          width: 200,
          textAlign: "center",
        }}
      >Se connecter</Link>
    </View >
  );
}
