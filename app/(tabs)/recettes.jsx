import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import { getDb } from '../../db/database';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

const CATEGORIES = ['Tout', 'Viande', 'Poisson', 'Végé', 'Autre'];

export default function Recettes() {
    const [recettes, setRecettes] = useState([]);
    const [categoriesActive, setCategorieActive] = useState('Tout');

    useEffect(
        useCallback(() => {
            loadRecettes();
    }, [categoriesActive])
);

    function loadRecettes() {
        if (Platform.OS === 'web') {
            setRecettes([]);
            return;
        }
        const db = getDb();
        let rows;
        if (categoriesActive === 'Tout') {
            rows = db.getAllSync('SELECT * FROM recipes ORDER BY name ASC');
        } else {
            rows = db.getAllSync('SELECT * FROM recipes WHERE category = ? ORDER BY name ASC', [categoriesActive]);
        }
        setRecettes(rows);
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Mes recettes</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/recette-form')}>
                    <Text style={styles.addBtnText}>+</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.filtres}>
                {CATEGORIES.map(cat => (
                    <TouchableOpacity
                        key={cat}
                        style={[styles.chip, categoriesActive === cat && styles.chipActive]}
                        onPress={() => setCategorieActive(cat)}
                    >
                        <Text style={[styles.chipText, categoriesActive === cat && styles.chipTextActive]}>
                            {cat}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={recettes}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.liste}
                ListEmptyComponent={
                    <Text style={styles.empty}>Aucune recette pour l'instant</Text>
                }
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.card}>
                        <View style={styles.cardInfo}>
                            <Text style={styles.cardNom}>{item.name}</Text>
                            <Text style={styles.cardMeta}>{item.category} - {item.servings} pers.</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF8F2'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 56,
        paddingBottom: 12
    },
    title: {
        fontSize: 26,
        fontWeight: '500',
        color: '#26215C'
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EF9F27',
        alignItems: 'center',
        justifyContent: 'center'
    },
    addBtnText: {
        color: '#fff',
        fontSize: 24,
        lineHeight: 28
    },
    filtres: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 8,
        marginBottom: 12
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 99,
        borderWidth: 0.5,
        borderColor: '#D3D1C7',
        backgroundColor: '#fff'
    },
    chipActive: {
        backgroundColor: '#EF9F27',
        boderColor: '#EF9F27'
    },
    chipText: {
        fontSize: 13,
        color: '#888780'
    },
    chipTextActive: {
        color: '#fff'
    },
    liste: {
        padding: 16,
        gap: 10
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 14,
        borderWidth: 0.5,
        borderColor: '#D3D1C7',
        padding: 14
    },
    cardNom: {
        fontSize: 15,
        fontWeight: '500',
        color: '#26215C'
    },
    cardMeta: {
        fontSize: 12,
        color: '#888780',
        marginTop: 3
    },
    empty: {
        textAlign: 'center',
        color: '#B4B2A9',
        marginTop: 40
    }
});