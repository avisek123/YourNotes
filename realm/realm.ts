// realm/realm.ts
import Realm from 'realm';
import { Note } from '../models/Note';

const realmConfig: Realm.Configuration = {
  schema: [Note],
  schemaVersion: 1,
  // optional migration function if you change schema later
  migration: (oldRealm, newRealm) => {
    // no-op for now
  },
};

export default realmConfig;
