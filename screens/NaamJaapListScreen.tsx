import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
} from 'lucide-react-native';
import { useQuery, useRealm } from '@realm/react';
import { Naam } from '../models/Naam';
import Realm from 'realm';

type NaamJaapListScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'NaamJaapList'
>;

export default function NaamJaapListScreen() {
  const navigation = useNavigation<NaamJaapListScreenNavigationProp>();
  const naams = useQuery(Naam);
  const realm = useRealm();

  const handleNaamSelect = (selectedNaam: string) => {
    navigation.navigate('NaamJaap', { naam: selectedNaam });
  };

  const handleDeleteNaam = (naamId: string, naamName: string, event: any) => {
    event.stopPropagation();
    realm.write(() => {
      const naam = realm.objectForPrimaryKey(
        Naam,
        new Realm.BSON.ObjectId(naamId),
      );
      if (naam) {
        realm.delete(naam);
      }
    });
  };

  const handleEditNaam = (naamId: string, event: any) => {
    event.stopPropagation();
    navigation.navigate('AddEditNaam', { id: naamId });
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
        <Text style={styles.headerTitle}>Naam Jaap</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddEditNaam')}
          style={styles.addButton}
        >
          <Plus size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNaamItem = ({ item }: { item: Naam }) => (
    <TouchableOpacity
      style={styles.naamItem}
      onPress={() => handleNaamSelect(item.name)}
      activeOpacity={0.7}
    >
      <View style={styles.naamItemContent}>
        <View style={styles.naamItemText}>
          <Text style={styles.naamItemTitle}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <Text style={styles.naamItemSubtitle}>
            Start counting {item.name} jaap
          </Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            onPress={e => handleEditNaam(item._id.toHexString(), e)}
            style={styles.editButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Edit2 size={18} color="#667eea" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={e =>
              handleDeleteNaam(item._id.toHexString(), item.name, e)
            }
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Trash2 size={18} color="#ef4444" />
          </TouchableOpacity>
          <ChevronRight size={20} color="#667eea" style={styles.chevron} />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <View style={styles.content}>
        <View style={styles.introContainer}>
          <Text style={styles.introTitle}>Your Naam Jaap</Text>
          <Text style={styles.introSubtitle}>
            {naams.length === 0
              ? 'Create your first naam to start your spiritual practice'
              : 'Select a naam to start counting jaap'}
          </Text>
        </View>
        {naams.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No Naam Created Yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button above to create your first naam
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('AddEditNaam')}
            >
              <Plus size={20} color="white" />
              <Text style={styles.createButtonText}>Create Naam</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={naams.sorted('createdAt', true)}
            keyExtractor={item => item._id.toHexString()}
            renderItem={renderNaamItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
  addButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  content: {
    flex: 1,
    paddingTop: 20,
  },
  introContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  introTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 8,
  },
  introSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  naamItem: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.1)',
  },
  naamItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  naamItemText: {
    flex: 1,
  },
  naamItemTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  naamItemSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    padding: 6,
    marginRight: 8,
  },
  deleteButton: {
    padding: 6,
    marginRight: 8,
  },
  chevron: {
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  createButton: {
    backgroundColor: '#667eea',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});
