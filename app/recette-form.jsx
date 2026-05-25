import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Switch } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { getDb } from '../db/database';
import { Platform } from 'react-native';

const CATEGORIES = ['Viande', 'Poisson', 'Végé', 'Autre'];

export default function RecetteForm() {
    const [nom, setNom] = useState('');
    const [categorie, setCategorie] = useState('Viande');
    const [portions, setPortions] = useState('1');
    const [flexible, setFlexible] = useState(false);
    const [tags, setTags] = useState('');
    const [ingredients, setIngredients] = useState([
        { nom: '', quantite: '', unite: '', optionnel: false }
    ]);

    function ajouterIngredient() {
        setIngredients([...ingredients, { nom: '', quantite: '', unite: '', optionnel: false}]);
    }

    function modifierIngredient(index, champ, valeur) {
        const newIngredients = [...ingredients];
        newIngredients[index][champ] = valeur;
        setIngredients(newIngredients);
    }

    function supprimerIngredients(index) {
        setIngredients(ingredients.filter((_, i) => i !== index));
    }

    function sauvegarder() {
        if (!nom.trim()) return;
        if (Platform.OS === 'web') { router.back(); return; }

        const db = getDb();
        const tagsJson = JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean));

        const result = db.runSync(
            'INSERT INTO recipes (name, category, servings, is_flexible, tags) VALUES (?, ?, ?, ?, ?)',
            [nom.trim(), categorie, parseInt(portions) || 1, flexible ? 1 : 0, tagsJson] 
        );

        const recipeId = result.lastInsertRowId;

        ingredients.forEach(ing => {
            if (!ing.nom.trim()) return;
            db.runSync(
                'INSERT INTO ingredients (recipe_id, name, quantity, unit, is_optional) VALUES (?, ?, ?, ?, ?)',
                [recipeId, ing.nom.trim(), ing.quantite, ing.unite, ing.optionnel ? 1 : 0]
            );
        });

        router.back();
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.annuler}>Annuler</Text>
                </TouchableOpacity>
                <Text style={styles.titre}>Nouvelle recette</Text>
                <TouchableOpacity onPress={sauvegarder}>
                    <Text style={styles.sauvegarder}>Sauvegarder</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.label}>Nom</Text>
                <TextInput
                    style={styles.input}
                    value={nom}
                    onChangeText={setNom}
                    placeholder="Ex: Pâtes bolognaise"
                    placeholderTextColor="#B4B2A9"
                />

                <Text style={styles.label}>Catégories</Text>
                <View style={styles.chips}>
                    {CATEGORIES.map(cat => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.chip, categorie === cat && styles.chipActive]}
                            onPress={() => setCategorie(cat)}
                        >
                            <Text style={[styles.chipText, categorie === cat && styles.chipTextActive]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.label}>Nombre de portions</Text>
                <TextInput
                    style={[styles.input, styles.inputSmall]}
                    value={portions}
                    onChangeText={setPortions}
                    keyboardType="numeric"
                    placeholderTextColor="#B4B2A9"
                />

                <Text style={styles.label}>Tags (séparés par des virgules)</Text>
                <TextInput
                    style={styles.input}
                    value={tags}
                    onChangeText={setTags}
                    placeholder="EX: rapide, hiver, fait à l'avance"
                    placeholderTextColor="#B4B2A9"
                />

                <View style={styles.flexibleRow}>
                    <View>
                        <Text style={styles.label}>Recette flexible</Text>
                        <Text style={styles.flexibleSub}>Les ingrédients optionnels se choisissent au placement</Text>
                    </View>
                    <Switch
                        value={flexible}
                        onValueChange={setFlexible}
                        trackColor={{ true: '#EF9F27' }}
                    />
                </View>

                <Text style={styles.label}>Ingrédients</Text>
                {ingredients.map((ing, index) => (
                    <View key={index} style={styles.ingredientRow}>
                        <TextInput
                            style={[styles.input, styles.inputNom]}
                            value={ing.nom}
                            onChangeText={v => modifierIngredient(index, 'nom', v)}
                            placeholder="Nom"
                            placeholderTextColor="#B4B2A9"
                        />
                        <TextInput
                            style={[styles.input, styles.inputQte]}
                            value={ing.quantite}
                            onChangeText={v => modifierIngredient(index, 'quantite', v)}
                            placeholder="Qté"
                            placeholderTextColor="#B4B2A9"
                        />
                        <TextInput
                            style={[styles.input, styles.inputUnite]}
                            value={ing.unite}
                            onChangeText={v => modifierIngredient(index, 'unite', v)}
                            placeholder="g, ml..."
                            placeholderTextColor="#B4B2A9"
                        />
                        {flexible && (
                            <TouchableOpacity
                                style={[styles.optBtn, ing.optionnel && styles.optBtnActive]}
                                onPress={() => modifierIngredient(index, 'optionnel', !ing.optionnel)}
                            >
                                <Text style={[styles.optBtnText, ing.optionnel && styles.optBtnTextActive]}>opt</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={() => supprimerIngredients(index)}>
                            <Text style={styles.supprimer}>x</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <TouchableOpacity style={styles.ajouterBtn} onPress={ajouterIngredient}>
                    <Text style={styles.ajouterBtnText}>+ Ajouter un ingrédient</Text>
                </TouchableOpacity>
            </ScrollView>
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
        alignContent: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 56,
        paddingBottom: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#D3D1C7',
        backgroundColor: '#fff'
    },
    annuler: {
        fontSize: 16,
        color: '#888780'
    },
    titre: {
        fontSize: 17,
        fontWeight: '500',
        color: '#26215C'
    },
    sauvegarder: {
        fontSize: 16,
        color: '#EF9F27',
        fontWeight: '500'
    },
    scroll: {
        flex: 1
    },
    scrollContent: {
        padding: 16,
        gap: 6
    },
    label: {
        fontSize: 13,
        fontWeight: '500',
        color: "#888780",
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 12,
        marginBottom: 4
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 10,
        borderWidth: 0.5,
        borderColor: '#D3D1C7',
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#26215C'
    },
    inputSmall: {
        width: 80
    },
    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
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
        borderColor: '#EF9F27'
    },
    chipText: {
        fontSize: 13,
        color: '#888780'
    },
    chipTextActive: {
        color: '#fff'
    },
    flexibleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 0.5,
        borderColor: '#D3D1C7',
        padding: 12,
        marginTop: 12
    },
    flexibleSub: {
        fontSize: 12,
        color: '#B4B2A9',
        marginTop: 2,
        maxWidth: 220
    },
    ingredientRow: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
        marginBottom: 6
    },
    inputNom: {
        flex: 1
    },
    inputQte: {
        width: 55
    },
    inputUnite: {
        width: 65
    },
    optBtn: {
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 0.5,
        borderColor: '#D3D1C7',
        backgroundColor: '#fff'
    },
    optBtnActive: {
        backgroundColor: '#FAEEDA',
        borderColor: '#EF9F27'
    },
    optBtnText: {
        fontSize: 11,
        color: '#888780'
    },
    optBtnTextActive: {
        color: '#633806'
    },
    supprimer: {
        fontSize: 16,
        color: '#B4B2A9',
        paddingHorizontal: 4
    },
    ajouterBtn: {
        borderWidth: 0.5,
        borderColor: '#EF9F27',
        borderRadius: 10,
        borderStyle: 'dashed',
        padding: 12,
        alignItems: 'center',
        marginTop: 8
    },
    ajouterBtnText: {
        color: '#EF9F27',
        fontSize: 14
    }
})