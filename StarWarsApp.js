import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Modal,
  Pressable,
  StyleSheet,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';

import { Image } from 'expo-image';
import NetInfo from '@react-native-community/netinfo';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Swipeable } from 'react-native-gesture-handler';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

function ListScreen({ title, url, film = false, image }) {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');

    const networkState = await NetInfo.fetch();

    const hasInternet =
      networkState.isConnected === true &&
      networkState.isInternetReachable !== false;

    if (!hasInternet) {
      setIsOffline(true);
      setLoading(false);
      setErrorMessage(
        'No internet connection. Please connect to Wi-Fi or mobile data.'
      );
      return;
    }

    setIsOffline(false);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Unable to load Star Wars data.');
      }

      const data = await response.json();
      const newItems = film ? data.result : data.results;

      setItems(Array.isArray(newItems) ? newItems : []);

      fadeAnim.setValue(0);
      slideAnim.setValue(30);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      setErrorMessage(
        'The Star Wars data could not be loaded. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [url, film, fadeAnim, slideAnim]);

  useEffect(() => {
    loadData();

    const unsubscribe = NetInfo.addEventListener(networkState => {
      const hasInternet =
        networkState.isConnected === true &&
        networkState.isInternetReachable !== false;

      setIsOffline(!hasInternet);

      if (!hasInternet) {
        setLoading(false);
        setErrorMessage(
          'No internet connection. Please connect to Wi-Fi or mobile data.'
        );
      }
    });

    return () => unsubscribe();
  }, [loadData]);

  function getName(item) {
    return film ? item.properties?.title : item.name;
  }

  function showItem(item) {
    setSelectedItem(getName(item));
    setModalVisible(true);
  }

  if (loading) {
    return (
      <View style={styles.messageContainer}>
        <ActivityIndicator size="large" color="#2196f3" />
        <Text style={styles.loadingText}>Loading {title}...</Text>
      </View>
    );
  }

  if (isOffline || errorMessage) {
    return (
      <View style={styles.messageContainer}>
        <Text style={styles.warningIcon}>⚠️</Text>

        <Text style={styles.errorTitle}>
          {isOffline ? 'No Internet Connection' : 'Unable to Load Data'}
        </Text>

        <Text style={styles.errorText}>{errorMessage}</Text>

        <Pressable style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <Image
        source={image}
        style={styles.heroImage}
        contentFit="cover"
        transition={500}
        cachePolicy="memory-disk"
      />

      <Animated.View
        style={{
          flex: 1,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        <ScrollView>
          {items.map(item => (
            <Swipeable
              key={item.uid}
              renderRightActions={() => (
                <Pressable
                  style={styles.swipeAction}
                  onPress={() => showItem(item)}
                >
                  <Text style={styles.swipeText}>View</Text>
                </Pressable>
              )}
            >
              <View style={styles.item}>
                <Text style={styles.itemText}>{getName(item)}</Text>
              </View>
            </Swipeable>
          ))}
        </ScrollView>
      </Animated.View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>{selectedItem}</Text>

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Planets() {
  return (
    <ListScreen
      title="Planets"
      url="https://www.swapi.tech/api/planets"
      image="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa"
    />
  );
}

function Films() {
  return (
    <ListScreen
      title="Films"
      url="https://www.swapi.tech/api/films"
      film
      image="https://images.unsplash.com/photo-1485846234645-a62644f84728"
    />
  );
}

function Spaceships() {
  return (
    <ListScreen
      title="Spaceships"
      url="https://www.swapi.tech/api/starships"
      image="https://images.unsplash.com/photo-1451187580459-43490279c0fa"
    />
  );
}

function Tabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Planets" component={Planets} />
      <Tab.Screen name="Films" component={Films} />
      <Tab.Screen name="Spaceships" component={Spaceships} />
    </Tab.Navigator>
  );
}

function Drawers() {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="Planets" component={Planets} />
      <Drawer.Screen name="Films" component={Films} />
      <Drawer.Screen name="Spaceships" component={Spaceships} />
    </Drawer.Navigator>
  );
}

export default function StarWarsApp() {
  return (
    <NavigationContainer>
      {Platform.OS === 'ios' ? <Tabs /> : <Drawers />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#eeeeee',
  },

  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#eeeeee',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  heroImage: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#cccccc',
  },

  loadingText: {
    fontSize: 17,
    marginTop: 15,
  },

  warningIcon: {
    fontSize: 50,
    marginBottom: 12,
  },

  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },

  errorText: {
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },

  retryButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 6,
  },

  retryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  item: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 5,
  },

  itemText: {
    fontSize: 17,
  },

  swipeAction: {
    width: 90,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2196f3',
    marginBottom: 8,
    borderRadius: 5,
  },

  swipeText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },

  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },

  modalBox: {
    width: '80%',
    backgroundColor: '#ffffff',
    padding: 25,
    borderRadius: 10,
    alignItems: 'center',
  },

  modalText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },

  closeButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 5,
  },

  closeText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});