import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import AddEditNoteScreen from '../screens/AddEditNoteScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';
import NaamJaapScreen from '../screens/NaamJaapScreen';
import NaamJaapListScreen from '../screens/NaamJaapListScreen';
import AddEditNaamScreen from '../screens/AddEditNaamScreen';

export type RootStackParamList = {
  Home: undefined;
  AddEdit: { id?: string } | undefined;
  Detail: { id: string };
  NaamJaapList: undefined;
  NaamJaap: { naam: string };
  AddEditNaam: { id?: string } | undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AddEdit" component={AddEditNoteScreen} />
      <Stack.Screen name="Detail" component={NoteDetailScreen} />
      <Stack.Screen name="NaamJaapList" component={NaamJaapListScreen} />
      <Stack.Screen name="NaamJaap" component={NaamJaapScreen} />
      <Stack.Screen name="AddEditNaam" component={AddEditNaamScreen} />
    </Stack.Navigator>
  );
}
