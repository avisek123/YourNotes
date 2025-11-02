import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@realm/react';
import { Note } from '../models/Note';
import NoteCard from '../components/NoteCard';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useFirebaseSync } from '../hooks/useFirebaseSync';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const notes = useQuery(Note);
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [showPrayer, setShowPrayer] = useState(false);
  const { syncNotesFromFirebase, isSyncing } = useFirebaseSync();

  const togglePrayer = () => {
    setShowPrayer(!showPrayer);
  };

  const renderHeader = () => (
    <View style={styles.headerGradient}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <View style={styles.headerContent}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good {getTimeOfDay()} Avisek</Text>
            <Text style={styles.appTitle}>YourNotes</Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.naamJaapHeaderButton}
              onPress={() => navigation.navigate('NaamJaapList')}
            >
              <Text style={styles.naamJaapHeaderIcon}>🙏</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => navigation.navigate('AddEdit')}
            >
              <Plus size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{notes.length}</Text>
            <Text style={styles.statLabel}>Total Notes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {notes.filtered('starred == true').length}
            </Text>
            <Text style={styles.statLabel}>Starred</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📝</Text>
      <Text style={styles.emptyTitle}>No Notes Yet</Text>
      <Text style={styles.emptySubtitle}>
        Start creating your first note by tapping the + button above
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}

      <View style={styles.content}>
        {/* Prayer dropdown */}
        <View style={styles.affCard}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.affHeader}
            onPress={togglePrayer}
          >
            <View style={styles.affHeaderLeft}>
              <View style={styles.affIconContainer}>
                <Text style={styles.affIcon}>🙏</Text>
              </View>
              <Text style={styles.affTitle}>The Power of Gratitude</Text>
            </View>
            {showPrayer ? (
              <ChevronUp size={20} color="#667eea" />
            ) : (
              <ChevronDown size={20} color="#667eea" />
            )}
          </TouchableOpacity>

          {showPrayer && (
            <View style={styles.affContent}>
              <View style={styles.affLineContainer}>
                <Text style={styles.affLine}>I am sorry</Text>
              </View>
              <View style={styles.affLineContainer}>
                <Text style={styles.affLine}>Please forgive me</Text>
              </View>

              <View style={styles.affLineContainer}>
                <Text style={styles.affLine}>Thank you</Text>
              </View>
              <View style={styles.affLineContainer}>
                <Text style={styles.affLine}>I love you</Text>
              </View>
            </View>
          )}
        </View>

        {notes.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={notes.sorted('createdAt', true)}
            keyExtractor={(item: any) => item._id.toHexString()}
            renderItem={({ item }) => (
              <NoteCard
                note={item}
                onPress={() =>
                  navigation.navigate('Detail', { id: item._id.toHexString() })
                }
              />
            )}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isSyncing}
                onRefresh={syncNotesFromFirebase}
                tintColor="#667eea"
                colors={['#667eea']}
              />
            }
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
  headerGradient: {
    backgroundColor: '#667eea',
    paddingTop: StatusBar.currentHeight || 0,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  naamJaapHeaderButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginRight: 12,
  },
  naamJaapHeaderIcon: {
    fontSize: 24,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 20,
  },
  content: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContainer: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  affCard: {
    marginTop: 16,
    marginHorizontal: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    shadowColor: '#667eea',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.1)',
  },
  affHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  affHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  affIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  affIcon: {
    fontSize: 20,
  },
  affTitle: {
    fontSize: 18,
    color: '#1f2937',
    fontWeight: '700',
    flex: 1,
  },
  affContent: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  affLineContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginVertical: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  affLine: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 24,
  },
});
