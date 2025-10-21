import Realm from 'realm';

export type NoteType = {
  _id: Realm.BSON.ObjectId;
  topic: string;
  title: string;
  details: string;
  createdAt: Date;
  updatedAt?: Date | null;
  starred?: boolean;
};

export class Note extends Realm.Object<NoteType> implements NoteType {
  _id!: Realm.BSON.ObjectId;
  topic!: string;
  title!: string;
  details!: string;
  createdAt!: Date;
  updatedAt?: Date | null;
  starred?: boolean;

  static schema: Realm.ObjectSchema = {
    name: 'Note',
    primaryKey: '_id',
    properties: {
      _id: 'objectId',
      topic: 'string',
      title: 'string',
      details: 'string',
      createdAt: 'date',
      updatedAt: 'date?',
      starred: { type: 'bool', default: false },
    },
  };
}
