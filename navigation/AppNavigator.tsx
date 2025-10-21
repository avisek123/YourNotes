import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import AddEditNoteScreen from '../screens/AddEditNoteScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';

export type RootStackParamList = {
  Home: undefined;
  AddEdit: { id?: string } | undefined;
  Detail: { id: string };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AddEdit" component={AddEditNoteScreen} />
      <Stack.Screen name="Detail" component={NoteDetailScreen} />
    </Stack.Navigator>
  );
}
