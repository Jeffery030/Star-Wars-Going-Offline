import 'react-native-gesture-handler';
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Modal,
  Pressable,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';

import { Image } from 'expo-image';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Swipeable } from 'react-native-gesture-handler';

import PlanetDetail from './PlanetDetail';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

function ListScreen({
  title,
  url,
  image,
  film = false,
  planetDetails = false,
  navigation,
}) {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    fetch(url)
      .then(response => response.json())
      .then(data => {
        setItems(film ? data.result : data.results);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),

          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
          }),
        ]).start();
      })
      .catch(error => console.log(error));
  }, [url, film]);

  function getName(item) {
    return film ? item.properties.title : item.name;
  }

  function handleSwipe(item) {
    if (planetDetails) {
      navigation.navigate('PlanetDetails', {
        planetUrl: item.url,
        planetName: item.name,
      });
    } else {
      setSelectedItem(getName(item));
      setModalVisible(true);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <Image
        source={{ uri: image }}
        style={styles.heroImage}
        contentFit="cover"
        transition={500}
        cachePolicy="memory-disk"
      />

      <Animated.View
        style={[
          styles.listArea,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {items.map(item => (
            <Swipeable
              key={item.uid}
              renderRightActions={() => (
                <Pressable
                  style={styles.swipeAction}
                  onPress={() => handleSwipe(item)}
                >
                  <Text style={styles.swipeText}>
                    {planetDetails ? 'Details' : 'View'}
                  </Text>
                </Pressable>
              )}
              onSwipeableOpen={() => handleSwipe(item)}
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

function Planets({ navigation }) {
  return (
    <ListScreen
      title="Planets"
      url="https://www.swapi.tech/api/planets"
      image="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa"
      planetDetails
      navigation={navigation}
    />
  );
}

function Films() {
  return (
    <ListScreen
      title="Films"
      url="https://www.swapi.tech/api/films"
      image="https://images.unsplash.com/photo-1485846234645-a62644f84728"
      film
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

function MainNavigator() {
  return Platform.OS === 'ios' ? <Tabs /> : <Drawers />;
}

export default function StarWarsApp() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Main"
          component={MainNavigator}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="PlanetDetails"
          component={PlanetDetail}
          options={({ route }) => ({
            title: route.params.planetName,
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#eeeeee',
  },

  listArea: {
    flex: 1,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  heroImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#cccccc',
  },

  item: {
    backgroundColor: '#ffffff',
    padding: 18,
    marginBottom: 8,
    borderRadius: 8,
  },

  itemText: {
    fontSize: 17,
  },

  swipeAction: {
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1565c0',
    marginBottom: 8,
    borderRadius: 8,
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
    borderRadius: 12,
    alignItems: 'center',
  },

  modalText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },

  closeButton: {
    backgroundColor: '#1565c0',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 6,
  },

  closeText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});