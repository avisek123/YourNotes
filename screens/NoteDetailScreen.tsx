import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useRealm, useQuery } from '@realm/react';
import { Note } from '../models/Note';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ArrowLeft, Star, Edit, Trash2 } from 'lucide-react-native';
import firestore from '@react-native-firebase/firestore';

type NoteDetailScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Detail'
>;

const NoteDetailScreen = () => {
  const navigation = useNavigation<NoteDetailScreenNavigationProp>();
  const route = useRoute();
  const realm = useRealm();
  const notes = useQuery(Note);

  const { id } = route.params as { id: string };
  const note = notes?.find(n => n._id.toHexString() === id);

  const [isStarred, setIsStarred] = useState(false);

  useEffect(() => {
    if (note) {
      setIsStarred(note.starred || false);
    }
  }, [note]);

  if (!note) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📝</Text>
          <Text style={styles.errorTitle}>Note Not Found</Text>
          <Text style={styles.errorSubtitle}>
            The note you're looking for doesn't exist or has been deleted.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleEdit = () => {
    navigation.navigate('AddEdit', { id: note._id.toHexString() });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // ---------- Realm Delete ----------
              const note = notes.find(n => n._id.toHexString() === id);
              if (note) {
                realm.write(() => {
                  realm.delete(note);
                });
              }

              // ---------- Firebase Delete ----------
              await firestore().collection('notes').doc(id).delete();

              navigation.goBack();
            } catch (error) {
              console.error('Delete Error:', error);
              Alert.alert('Error', 'Failed to delete note');
            }
          },
        },
      ],
    );
  };

  const toggleStar = () => {
    try {
      realm.write(() => {
        note.starred = !isStarred;
      });
      setIsStarred(!isStarred);
    } catch {
      Alert.alert('Error', 'Failed to update note');
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <View style={styles.headerContent}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleStar} style={styles.actionButton}>
            <Star
              size={18}
              color={isStarred ? '#f59e0b' : '#6b7280'}
              fill={isStarred ? '#f59e0b' : 'none'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleEdit} style={styles.actionButton}>
            <Edit size={18} color="#6b7280" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Trash2 size={18} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderContent = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Topic Badge */}
      <View style={styles.topicContainer}>
        <View style={styles.topicBadge}>
          <Text style={styles.topicText}>{note.topic}</Text>
        </View>
        {isStarred && (
          <View style={styles.starBadge}>
            <Star size={12} color="#d97706" fill="#d97706" />
            <Text style={styles.starText}> Starred</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={styles.title}>{note.title}</Text>

      {/* Metadata */}
      <View style={styles.metadataContainer}>
        <View style={styles.metadataItem}>
          <Text style={styles.metadataLabel}>
            {note.updatedAt ? 'Modified' : 'Created'}
          </Text>
          <Text style={styles.metadataValue}>
            {formatDate(note.updatedAt ? note.updatedAt : note.createdAt)}
          </Text>
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.detailsLabel}>Details</Text>
        <Text style={styles.detailsText}>{note.details}</Text>
      </View>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      {renderContent()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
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
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backIcon: {
    fontSize: 20,
    color: '#374151',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginLeft: 8,
  },
  actionIcon: {
    fontSize: 18,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  topicContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 16,
  },
  topicBadge: {
    backgroundColor: '#f0f4ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  topicText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  starBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  starText: {
    fontSize: 12,
    color: '#d97706',
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1f2937',
    lineHeight: 36,
    marginBottom: 20,
  },
  metadataContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  metadataItem: {
    marginBottom: 12,
  },
  metadataLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metadataValue: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 20,
  },
  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  detailsLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
  },
  detailsText: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
  },
  bottomSpacing: {
    height: 40,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  backButtonText: {
    fontSize: 16,
    color: '#667eea',
    fontWeight: '600',
  },
});

export default NoteDetailScreen;
