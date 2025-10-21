import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useRealm, useQuery } from '@realm/react';
import { Note } from '../models/Note';
import Realm from 'realm';
import firestore from '@react-native-firebase/firestore';
import { Star } from 'lucide-react-native';

const AddEditNoteScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const realm = useRealm();
  const notes = useQuery(Note);

  const { id } = (route.params as { id?: string }) || {};
  const isEditing = !!id;

  const [topic, setTopic] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [starred, setStarred] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      const note = notes?.find(n => n._id.toHexString() === id);
      if (note) {
        setTopic(note.topic);
        setTitle(note.title);
        setDetails(note.details);
        setStarred(note.starred || false);
      }
    }
  }, [isEditing, id, notes]);

  //   if (!topic.trim() || !title.trim() || !details.trim()) {
  //     Alert.alert('Missing Information', 'Please fill in all fields');
  //     return;
  //   }

  //   try {
  //     if (isEditing && id) {
  //       // Update existing note
  //       const note = notes.find(n => n._id.toHexString() === id);
  //       if (note) {
  //         realm.write(() => {
  //           note.topic = topic.trim();
  //           note.title = title.trim();
  //           note.details = details.trim();
  //           note.starred = starred;
  //           note.updatedAt = new Date();
  //         });
  //       }
  //     } else {
  //       // Create new note
  //       realm.write(() => {
  //         realm.create('Note', {
  //           _id: new Realm.BSON.ObjectId(),
  //           topic: topic.trim(),
  //           title: title.trim(),
  //           details: details.trim(),
  //           starred: starred,
  //           createdAt: new Date(),
  //         });
  //       });
  //     }
  //     navigation.goBack();
  //   } catch {
  //     Alert.alert('Error', 'Failed to save note');
  //   }
  // };
  const handleSave = async () => {
    if (!topic.trim() || !title.trim() || !details.trim()) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }

    try {
      let noteId = id; // reuse existing id if editing

      // ---------- Realm Part ----------
      if (isEditing && id) {
        const note = notes.find(n => n._id.toHexString() === id);
        if (note) {
          realm.write(() => {
            note.topic = topic.trim();
            note.title = title.trim();
            note.details = details.trim();
            note.starred = starred;
            note.updatedAt = new Date();
          });
        }
      } else {
        const newNoteId = new Realm.BSON.ObjectId();
        noteId = newNoteId.toHexString();

        realm.write(() => {
          realm.create('Note', {
            _id: newNoteId,
            topic: topic.trim(),
            title: title.trim(),
            details: details.trim(),
            starred: starred,
            createdAt: new Date(),
          });
        });
      }

      // ---------- Firebase Part ----------
      const noteData = {
        id: noteId,
        topic: topic.trim(),
        title: title.trim(),
        details: details.trim(),
        starred,
        updatedAt: new Date().toISOString(),
        // only include createdAt if it's a new note
        ...(isEditing ? {} : { createdAt: new Date().toISOString() }),
      };

      await firestore()
        .collection('notes')
        .doc(noteId)
        .set(noteData, { merge: true });

      navigation.goBack();
    } catch (error) {
      console.error('Save Error:', error);
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const handleCancel = () => {
    if (topic.trim() || title.trim() || details.trim()) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard your changes?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } else {
      navigation.goBack();
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <View style={styles.headerContent}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Note' : 'New Note'}
        </Text>

        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderForm = () => (
    <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
      {/* Topic Input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Topic</Text>
        <TextInput
          style={styles.topicInput}
          value={topic}
          onChangeText={setTopic}
          placeholder="e.g., Work, Personal, Ideas..."
          placeholderTextColor="#9ca3af"
          maxLength={50}
        />
      </View>

      {/* Title Input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.titleInput}
          value={title}
          onChangeText={setTitle}
          placeholder="Enter note title..."
          placeholderTextColor="#9ca3af"
          maxLength={100}
        />
      </View>

      {/* Starred Toggle */}
      <View style={styles.inputGroup}>
        <TouchableOpacity
          style={styles.starToggle}
          onPress={() => setStarred(!starred)}
        >
          <Star
            size={20}
            color={starred ? '#f59e0b' : '#6b7280'}
            fill={starred ? '#f59e0b' : 'none'}
          />
          <Text style={styles.starText}>
            {starred ? 'Starred' : 'Add to favorites'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Details Input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Details</Text>
        <TextInput
          style={styles.detailsInput}
          value={details}
          onChangeText={setDetails}
          placeholder="Write your note details here..."
          placeholderTextColor="#9ca3af"
          multiline
          textAlignVertical="top"
          maxLength={2000}
        />
        <Text style={styles.characterCount}>
          {details.length}/2000 characters
        </Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {renderHeader()}
        {renderForm()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardAvoidingView: {
    flex: 1,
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
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  saveButton: {
    backgroundColor: '#667eea',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  saveText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
  },
  inputGroup: {
    marginTop: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  topicInput: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  titleInput: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  starToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  starText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  detailsInput: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1f2937',
    minHeight: 200,
    lineHeight: 24,
  },
  characterCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 8,
  },
});

export default AddEditNoteScreen;
