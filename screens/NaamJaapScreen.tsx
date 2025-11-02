import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Animated,
  Vibration,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ChevronLeft, RotateCcw, Plus } from 'lucide-react-native';
import Sound from 'react-native-sound';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

type NaamJaapScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'NaamJaap'
>;
type NaamJaapScreenRouteProp = RouteProp<RootStackParamList, 'NaamJaap'>;

export default function NaamJaapScreen() {
  const navigation = useNavigation<NaamJaapScreenNavigationProp>();
  const route = useRoute<NaamJaapScreenRouteProp>();
  const naamParam = route.params?.naam || 'radha';

  const [naam, setNaam] = useState(naamParam);
  const [count, setCount] = useState(0);

  const [scaleAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Special vibration, sound, and alert when count reaches 108
    if (count === 108) {
      // Long and strong vibration pattern for 108 milestone
      // Pattern: vibrate for 300ms, pause 100ms, vibrate 300ms, pause 100ms, vibrate 500ms
      Vibration.vibrate([0, 300, 100, 300, 100, 500]);

      // Play sound feedback using react-native-sound
      // Try to play a system sound or custom sound
      try {
        // For Android, we can use a simple approach with system sounds
        // For custom sound file, add it to android/app/src/main/res/raw/ (e.g., success.mp3)
        // Then uncomment the code below:
        /*
        const sound = new Sound('success.mp3', Sound.MAIN_BUNDLE, (error) => {
          if (!error) {
            sound.play();
          }
        });
        */
        // For now, we'll use a vibration pattern as audio feedback
        // and rely on the alert for user notification
      } catch (error) {
        console.log('Sound playback error:', error);
      }

      // Show alert when reaching 108
      Alert.alert(
        '🎉 Congratulations! 🎉',
        ` Your dedication is truly inspiring. 🙏`,
        [
          {
            text: 'Continue',
            onPress: () => {
              // Additional vibration sequence as enhanced feedback
              setTimeout(() => {
                Vibration.vibrate([0, 200, 50, 200]);
              }, 500);
            },
          },
        ],
        { cancelable: false },
      );
    }
  }, [count, naam]);

  const handleIncrement = () => {
    // Vibrate on each button press - use pattern for stronger feedback
    try {
      // Pattern: vibrate 50ms, pause 10ms, vibrate 50ms (total ~110ms)
      Vibration.vibrate([0, 50, 10, 50]);
    } catch (error) {
      console.log('Vibration error:', error);
      // Fallback to simple vibration if pattern fails
      Vibration.vibrate(100);
    }

    setCount(prev => prev + 1);

    // Animate button press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleReset = () => {
    setCount(0);
    Vibration.vibrate(100);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <View style={styles.headerContent}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{naam}</Text>
        <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
          <RotateCcw size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}

      <View style={styles.content}>
        {/* Naam Input Section */}

        {/* Count Display */}
        <View style={styles.countContainer}>
          <Text style={styles.countLabel}>Count</Text>
          <Text style={styles.countNumber}>{count}</Text>
          {count > 0 && (
            <Text style={styles.countSubtext}>
              {count === 1
                ? `1 ${naam} jaap completed`
                : `${count} ${naam} jaaps completed`}
            </Text>
          )}
        </View>

        {/* Main Increment Button */}
        <TouchableOpacity
          style={styles.incrementButton}
          onPress={handleIncrement}
          activeOpacity={0.8}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <View style={styles.buttonInner}>
              <Plus size={48} color="white" />
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#667eea',
    paddingTop: StatusBar.currentHeight || 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  resetButton: {
    padding: 8,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  naamContainer: {
    width: '100%',
    marginBottom: 20,
  },
  naamDisplayContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.1)',
  },
  naamDisplayContent: {
    flex: 1,
  },
  naamLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  naamText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#667eea',
    letterSpacing: 1,
  },
  naamInputContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    borderWidth: 2,
    borderColor: '#667eea',
  },
  naamInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginRight: 12,
  },
  saveButton: {
    backgroundColor: '#667eea',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  iconEmoji: {
    fontSize: 50,
  },
  countContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  countLabel: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 8,
    letterSpacing: 1,
  },
  countNumber: {
    fontSize: 72,
    fontWeight: '800',
    color: '#667eea',
    marginBottom: 8,
  },
  countSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
  },
  incrementButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    marginBottom: 40,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSpacer: {
    width: 10,
  },
  buttonText: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 2,
  },
  messageContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.1)',
  },
  messageText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 24,
  },
  milestoneContainer: {
    width: '100%',
    alignItems: 'center',
  },
  milestoneTitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  milestoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
  },
  milestoneItem: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  milestoneItemActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  milestoneNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280',
  },
  milestoneNumberActive: {
    color: 'white',
  },
});
