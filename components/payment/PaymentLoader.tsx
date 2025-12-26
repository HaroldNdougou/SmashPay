import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Easing } from 'react-native';

const PaymentLoader = () => {
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 1200,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, []);

    const translateX = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-300, 300],
    });

    return (
        <View style={styles.loaderContainer}>
            <View style={styles.shimmerBox}>
                <Animated.View style={[styles.shimmerLine, { transform: [{ translateX }] }]} />
            </View>
            <View style={[styles.shimmerBox, { height: 150, borderRadius: 15 }]}>
                <Animated.View style={[styles.shimmerLine, { transform: [{ translateX }] }]} />
            </View>
            <View style={[styles.shimmerBox, { width: '60%', alignSelf: 'center' }]}>
                <Animated.View style={[styles.shimmerLine, { transform: [{ translateX }] }]} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    loaderContainer: { padding: 25, paddingTop: 60, flex: 1, backgroundColor: '#fff' },
    shimmerBox: { 
        width: '100%', 
        height: 35, 
        backgroundColor: '#f2f2f2', 
        marginBottom: 15, 
        borderRadius: 10, 
        overflow: 'hidden' 
    },
    shimmerLine: { 
        width: '100%', 
        height: '100%', 
        backgroundColor: 'rgba(255,255,255,0.7)', 
        position: 'absolute' 
    },
});

export default PaymentLoader;