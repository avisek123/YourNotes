import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ChevronLeft, X } from 'lucide-react-native';
import { useRealm } from '@realm/react';
import { Naam } from '../models/Naam';
import Realm from 'realm';

type AddEditNaamScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'AddEditNaam'
>;
type AddEditNaamScreenRouteProp = RouteProp<RootStackParamList, 'AddEditNaam'>;

export default function AddEditNaamScreen() {
  const navigation = useNavigation<AddEditNaamScreenNavigationProp>();
  const route = useRoute<AddEditNaamScreenRouteProp>();
  const realm = useRealm();
  const naamId = route.params?.id;
  const isEditing = !!naamId;

  const [naamName, setNaamName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && naamId) {
      const naam = realm.objectForPrimaryKey(
        Naam,
        new Realm.BSON.ObjectId(naamId),
      );
      if (naam) {
        setNaamName(naam.name);
      }
    }
  }, [isEditing, naamId, realm]);

  const handleSave = () => {
    const trimmedName = naamName.trim();
    if (!trimmedName) {
      setError('Please enter a naam name');
      return;
    }

    // Check if naam already exists (case insensitive)
    const existingNaam = realm
      .objects(Naam)
      .filtered('name ==[c] $0', trimmedName)
      .filter(naam => {
        if (isEditing && naamId) {
          return naam._id.toHexString() !== naamId;
        }
        return true;
      });

    if (existingNaam.length > 0) {
      setError('This naam already exists');
      return;
    }

    realm.write(() => {
      if (isEditing && naamId) {
        const naam = realm.objectForPrimaryKey(
          Naam,
          new Realm.BSON.ObjectId(naamId),
        );
        if (naam) {
          naam.name = trimmedName;
          naam.updatedAt = new Date();
        }
      } else {
        realm.create(Naam.schema.name, {
          _id: new Realm.BSON.ObjectId(),
          name: trimmedName,
          createdAt: new Date(),
          updatedAt: null,
        });
      }
    });

    navigation.goBack();
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <View style={styles.headerContent}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Naam' : 'Create Naam'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Naam Name</Text>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                value={naamName}
                onChangeText={text => {
                  setNaamName(text);
                  setError('');
                }}
                placeholder="Enter naam name (e.g., radha, krishna)"
                placeholderTextColor="#9ca3af"
                autoFocus
                maxLength={50}
                autoCapitalize="words"
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>
                {isEditing ? 'Update Naam' : 'Create Naam'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#667eea',
    paddingTop: StatusBar.currentHeight || 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  headerSpacer: {
    width: 40,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1f2937',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  inputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 8,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
});
