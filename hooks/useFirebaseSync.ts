import { useEffect, useState, useCallback } from 'react';
import { useRealm } from '@realm/react';
import firestore from '@react-native-firebase/firestore';
import { Note } from '../models/Note';
import Realm from 'realm';

export function useFirebaseSync() {
  const realm = useRealm();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const syncNotesFromFirebase = useCallback(async () => {
    try {
      setIsSyncing(true);
      setSyncError(null);

      // Fetch all notes from Firebase Firestore
      const notesCollection = firestore().collection('notes');
      const snapshot = await notesCollection.get();

      if (snapshot.empty) {
        console.log('No notes found in Firebase');
        setIsSyncing(false);
        setLastSyncTime(new Date());
        return;
      }

      // Sync each note to Realm
      realm.write(() => {
        snapshot.forEach(doc => {
          const firebaseData = doc.data();

          // Helper function to convert Firebase Timestamp or date to Date
          const toDate = (value: any): Date | null => {
            if (!value) return null;
            // Firebase Timestamp has toDate() method
            if (value && typeof value.toDate === 'function') {
              return value.toDate();
            }
            // If it's already a Date object
            if (value instanceof Date) {
              return value;
            }
            // If it's a timestamp number
            if (typeof value === 'number') {
              return new Date(value);
            }
            // If it's a string, try to parse it
            if (typeof value === 'string') {
              const parsed = new Date(value);
              return isNaN(parsed.getTime()) ? null : parsed;
            }
            return null;
          };

          // Convert Firebase _id string to Realm ObjectId, or use doc.id as fallback
          let noteId: Realm.BSON.ObjectId;
          try {
            if (firebaseData._id) {
              if (typeof firebaseData._id === 'string') {
                noteId = new Realm.BSON.ObjectId(firebaseData._id);
              } else {
                noteId = firebaseData._id;
              }
            } else {
              // Use document ID from Firebase as fallback
              noteId = new Realm.BSON.ObjectId(doc.id);
            }
          } catch (error) {
            // If ObjectId conversion fails, generate new one
            noteId = new Realm.BSON.ObjectId();
          }

          // Map Firebase data to Realm schema
          const noteData = {
            _id: noteId,
            topic: firebaseData.topic || '',
            title: firebaseData.title || '',
            details: firebaseData.details || '',
            createdAt: toDate(firebaseData.createdAt) || new Date(),
            updatedAt: toDate(firebaseData.updatedAt),
            starred: firebaseData.starred || false,
          };

          // Check if note already exists in Realm
          const existingNote = realm.objectForPrimaryKey(Note, noteData._id);

          if (existingNote) {
            // Update existing note (only if Firebase version is newer)
            const firebaseUpdated = noteData.updatedAt || noteData.createdAt;
            const realmUpdated =
              existingNote.updatedAt || existingNote.createdAt;

            if (
              firebaseUpdated &&
              realmUpdated &&
              firebaseUpdated > realmUpdated
            ) {
              Object.assign(existingNote, {
                topic: noteData.topic,
                title: noteData.title,
                details: noteData.details,
                updatedAt: firebaseUpdated,
                starred: noteData.starred,
              });
            }
          } else {
            // Create new note in Realm
            realm.create(Note.schema.name, noteData);
          }
        });
      });

      setLastSyncTime(new Date());
      console.log(
        `Successfully synced ${snapshot.size} notes from Firebase to Realm`,
      );
    } catch (error: any) {
      console.error('Error syncing notes from Firebase:', error);
      setSyncError(error.message || 'Failed to sync notes from Firebase');
    } finally {
      setIsSyncing(false);
    }
  }, [realm]);

  // Auto-sync on mount
  useEffect(() => {
    syncNotesFromFirebase();
  }, [syncNotesFromFirebase]);

  return {
    syncNotesFromFirebase,
    isSyncing,
    syncError,
    lastSyncTime,
  };
}
