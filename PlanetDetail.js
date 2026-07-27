import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export default function PlanetDetail({ route }) {
  const { planetUrl, planetName } = route.params;

  const [planet, setPlanet] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(planetUrl)
      .then(response => response.json())
      .then(data => setPlanet(data.result.properties))
      .catch(() => setError('Unable to load planet details.'));
  }, [planetUrl]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!planet) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loading}>Loading {planetName}...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>{planet.name}</Text>
      <Text style={styles.subtitle}>Planet information</Text>

      <DetailCard label="Climate" value={planet.climate} />
      <DetailCard label="Terrain" value={planet.terrain} />
      <DetailCard label="Population" value={planet.population} />
      <DetailCard label="Diameter" value={`${planet.diameter} km`} />
      <DetailCard label="Gravity" value={planet.gravity} />

      <DetailCard
        label="Rotation Period"
        value={`${planet.rotation_period} hours`}
      />

      <DetailCard
        label="Orbital Period"
        value={`${planet.orbital_period} days`}
      />

      <DetailCard
        label="Surface Water"
        value={`${planet.surface_water}%`}
      />
    </ScrollView>
  );
}

function DetailCard({ label, value }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || 'Unknown'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eeeeee',
  },

  content: {
    padding: 18,
    paddingBottom: 35,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 18,
  },

  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    color: '#666666',
    textTransform: 'uppercase',
    marginBottom: 5,
  },

  value: {
    fontSize: 18,
    fontWeight: '600',
  },

  loading: {
    marginTop: 12,
    fontSize: 16,
  },

  error: {
    color: '#b00020',
    fontSize: 17,
    textAlign: 'center',
  },
});