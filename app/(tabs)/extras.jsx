import { View, Text, StyleSheet } from 'react-native';

export default function Extras() {
    return (
        <View style={styles.container}>
            <Text>Extras</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF8F2',
    },
});