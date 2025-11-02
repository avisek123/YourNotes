import Realm from 'realm';

export type NaamType = {
  _id: Realm.BSON.ObjectId;
  name: string;
  createdAt: Date;
  updatedAt?: Date | null;
};

export class Naam extends Realm.Object<NaamType> implements NaamType {
  _id!: Realm.BSON.ObjectId;
  name!: string;
  createdAt!: Date;
  updatedAt?: Date | null;

  static schema: Realm.ObjectSchema = {
    name: 'Naam',
    primaryKey: '_id',
    properties: {
      _id: 'objectId',
      name: 'string',
      createdAt: 'date',
      updatedAt: 'date?',
    },
  };
}
