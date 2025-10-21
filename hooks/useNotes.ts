import { useRealm, useQuery } from '@realm/react';
import { Note } from '../models/Note';
import Realm from 'realm';

export function useNotes() {
  const realm = useRealm();
  const notes = useQuery(Note);

  function createNote({
    topic,
    title,
    details,
  }: {
    topic: string;
    title: string;
    details: string;
  }) {
    realm.write(() => {
      realm.create(Note.schema.name, {
        _id: new Realm.BSON.ObjectId(),
        topic,
        title,
        details,
        createdAt: new Date(),
        updatedAt: null,
        starred: false,
      });
    });
  }

  function updateNote(id: Realm.BSON.ObjectId | string, patch: Partial<any>) {
    realm.write(() => {
      const obj = realm.objectForPrimaryKey(
        Note,
        typeof id === 'string' ? new Realm.BSON.ObjectId(id) : id,
      );
      if (obj) {
        Object.assign(obj, { ...patch, updatedAt: new Date() });
      }
    });
  }

  function deleteNote(id: Realm.BSON.ObjectId | string) {
    realm.write(() => {
      const obj = realm.objectForPrimaryKey(
        Note,
        typeof id === 'string' ? new Realm.BSON.ObjectId(id) : id,
      );
      if (obj) realm.delete(obj);
    });
  }

  return { notes, createNote, updateNote, deleteNote, realm };
}
