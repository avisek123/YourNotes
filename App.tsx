import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { RealmProvider } from '@realm/react';
import realmConfig from './realm/realm';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  return (
    <RealmProvider {...realmConfig}>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </RealmProvider>
  );
}

{
  /*  

  The simplest way for me to look at the law of attraction is if
I think of myself as a magnet, and I know that a magnet wilt
attract to it 

  You become what
you think about most but you also attract what you think
about most. 

If you see it in your mind, you're going to hold it in your
hand. 

Thoughts become things!
  
  */
}
