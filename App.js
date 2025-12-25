import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  TextInput
} from 'react-native';


import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {
  // -- ÉTATS (STATE) --
  const [users, setUsers] = useState([]); 
  const [favorites, setFavorites] = useState([]); 
  const [isLoading, setIsLoading] = useState(true); 
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false); 
  const [newUserName, setNewUserName] = useState(''); 
  const [newUserEmail, setNewUserEmail] = useState(''); 

  // -- CYCLE DE VIE (EFFECTS) --
  useEffect(() => {
    loadData();
  }, []); // S'exécute une seule fois au montage

  // -- LOGIQUE MÉTIER --

  // 1. Fonction pour charger les données (API + Storage)
  const loadData = async () => {
    setIsLoading(true);
    try {
      // A. Appel API avec Axios
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);

      // B. Chargement des favoris locaux
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs)); // Conversion JSON -> Tableau
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les données");
      console.error(error);
    } finally {
      setIsLoading(false); // Arrêt du chargement quoi qu'il arrive
    }
  };

  
  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        
        newFavorites = [...favorites, userId];
      }

      
      setFavorites(newFavorites);

      
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));

    } catch (error) {
      console.error("Erreur de sauvegarde", error);
      Alert.alert("Erreur", "Impossible de sauvegarder le favori");
    }
  };

  
  const clearAllFavorites = async () => {
    try {
      Alert.alert(
        "Confirmation",
        "Voulez-vous vraiment supprimer tous les favoris?",
        [
          { text: "Annuler", style: "cancel" },
          { 
            text: "Supprimer", 
            onPress: async () => {
              await AsyncStorage.removeItem(FAVORITES_KEY);
              setFavorites([]);
              Alert.alert("Succès", "Tous les favoris ont été supprimés");
            }
          }
        ]
      );
    } catch (error) {
      console.error("Erreur lors de la suppression", error);
      Alert.alert("Erreur", "Impossible de supprimer les favoris");
    }
  };

  
  const addNewUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    try {
      const newUser = {
        name: newUserName,
        email: newUserEmail,
        id: users.length + 100 
      };

      // Appel API POST
      const response = await axios.post(
        'https://jsonplaceholder.typicode.com/users',
        newUser
      );
      
      
      setUsers([...users, response.data]);
      
      
      setNewUserName('');
      setNewUserEmail('');
      
      Alert.alert("Succès", "Utilisateur ajouté avec succès");
    } catch (error) {
      console.error("Erreur lors de l'ajout", error);
      Alert.alert("Erreur", "Impossible d'ajouter l'utilisateur");
    }
  };

  
  const displayedUsers = showFavoritesOnly 
    ? users.filter(user => favorites.includes(user.id))
    : users;

  
  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);

    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
          <Text style={styles.company}>{item.company?.name}</Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? "★" : "☆"}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Affichage principal
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>📱 CryptoWatch</Text>
      
      {/* Défi API POST - Formulaire d'ajout */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Ajouter un utilisateur</Text>
        <TextInput
          style={styles.input}
          placeholder="Nom complet"
          value={newUserName}
          onChangeText={setNewUserName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={newUserEmail}
          onChangeText={setNewUserEmail}
          keyboardType="email-address"
        />
        <TouchableOpacity
          style={styles.addButton}
          onPress={addNewUser}
        >
          <Text style={styles.addButtonText}>➕ Ajouter</Text>
        </TouchableOpacity>
      </View>

      {/* Contrôles - Défis Filtrage et Sécurité */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.controlButton, showFavoritesOnly && styles.activeControl]}
          onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Text style={styles.controlText}>
            {showFavoritesOnly ? "👁️ Afficher tous" : "⭐ Favoris seulement"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.clearButton]}
          onPress={clearAllFavorites}
        >
          <Text style={styles.controlText}>🗑️ Effacer tout</Text>
        </TouchableOpacity>
      </View>

      {/* Indicateur de chargement */}
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Chargement des contacts...</Text>
        </View>
      ) : (
        /* Liste des utilisateurs */
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {showFavoritesOnly 
                  ? "Aucun favori pour le moment" 
                  : "Aucun utilisateur trouvé"}
              </Text>
            </View>
          }
        />
      )}

      {/* Footer avec statistiques */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          👥 {users.length} utilisateurs | ⭐ {favorites.length} favoris
        </Text>
      </View>
    </SafeAreaView>
  );
}

// -- STYLES --
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5', 
    paddingTop: 40 
  },
  header: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 20,
    color: '#2c3e50'
  },
  
  // Formulaire
  formContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#2c3e50'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9'
  },
  addButton: {
    backgroundColor: '#3498db',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center'
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  
  // Contrôles
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16
  },
  controlButton: {
    flex: 1,
    backgroundColor: '#ecf0f1',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4
  },
  activeControl: {
    backgroundColor: '#fff3cd'
  },
  clearButton: {
    backgroundColor: '#f8d7da'
  },
  controlText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50'
  },
  
  // Chargement
  loaderContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#7f8c8d'
  },
  
  // Liste
  list: { 
    paddingHorizontal: 16 
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#2c3e50' 
  },
  email: { 
    fontSize: 14, 
    color: '#3498db', 
    marginTop: 2 
  },
  company: { 
    fontSize: 13, 
    color: '#7f8c8d', 
    marginTop: 4 
  },
  
  // Bouton favori
  favButton: { 
    padding: 12, 
    borderRadius: 20 
  },
  favActive: { 
    backgroundColor: '#fff3cd' 
  },
  favInactive: { 
    backgroundColor: '#f0f0f0' 
  },
  favText: { 
    fontSize: 24, 
    color: '#f1c40f' 
  },
  
  // Liste vide
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40
  },
  emptyText: {
    fontSize: 16,
    color: '#95a5a6',
    textAlign: 'center'
  },
  
  // Footer
  footer: {
    padding: 12,
    backgroundColor: '#2c3e50',
    alignItems: 'center'
  },
  footerText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500'
  }
});