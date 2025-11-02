// realm/realm.ts
import Realm from 'realm';
import { Note } from '../models/Note';
import { Naam } from '../models/Naam';

const realmConfig: Realm.Configuration = {
  schema: [Note, Naam],
  schemaVersion: 3,
  // optional migration function if you change schema later
  migration: (oldRealm, newRealm) => {
    // Migration from version 3: Removed Hooponopono model
    // Any existing Hooponopono data will be ignored since it's not in the schema
  },
};

export default realmConfig;
