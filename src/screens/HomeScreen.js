import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, ScrollView, FlatList, Image, Pressable, Alert, useWindowDimensions, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input, Card, IconBubble } from '../components';
import { colors, radius, shadow } from '../theme';
import { BANNERS, SERVICES } from '../data/mock';
import { useApp } from '../context/AppContext';

export function HomeHeader({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  return (
    <View style={[st.header, { paddingTop: insets.top + 10 }]}>
      <View style={st.row}>
        <Image source={require('../../assets/logo.png')} style={st.mini} />
        <Text style={st.brand}>PetCare</Text>
      </View>
      <View style={st.row}>
        <Pressable hitSlop={8} style={st.hIcon} onPress={() => navigation.navigate(user?.isProfessional ? 'ProfessionalDashboard' : 'ProfessionalRegister')}>
          <Feather name="briefcase" size={20} color="#fff" />
        </Pressable>
        <Pressable hitSlop={8} style={st.hIcon} onPress={() => Alert.alert('Notificações', 'Você não tem notificações novas.')}>
          <Feather name="bell" size={20} color="#fff" />
        </Pressable>
        <Pressable hitSlop={8} style={st.hIcon} onPress={() => navigation.navigate('Perfil')}>
          <Feather name="user" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

function Banner() {
  const { width } = useWindowDimensions();
  const w = width - 32;
  const [i, setI] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const t = setInterval(() => {
      setI((cur) => {
        const next = (cur + 1) % BANNERS.length;
        ref.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <View style={{ height: 200, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.soft }}>
      <FlatList
        ref={ref}
        data={BANNERS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(b) => b.id}
        getItemLayout={(_, index) => ({ length: w, offset: w * index, index })}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / w))}
        renderItem={({ item }) => <Image source={{ uri: item.uri }} style={{ width: w, height: 200 }} resizeMode="cover" />}
      />
      <View style={st.dots}>
        {BANNERS.map((b, idx) => (
          <View key={b.id} style={[st.dot, idx === i && st.dotOn]} />
        ))}
      </View>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { location, setLocation, user } = useApp();
  const [query, setQuery] = useState('');
  const services = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SERVICES;
    return SERVICES.filter((s) => (s.title + s.description + s.subtitle).toLowerCase().includes(q));
  }, [query]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HomeHeader navigation={navigation} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Input icon="map-pin" value={location} onChangeText={setLocation} placeholder="Digite seu endereço" style={{ marginBottom: 12 }} inputStyle={{ fontSize: 14 }} />
        <Banner />
        <Input icon="search" value={query} onChangeText={setQuery} placeholder="Buscar serviços..." style={{ marginTop: 16 }} />

        <Pressable onPress={() => navigation.navigate(user?.isProfessional ? 'ProfessionalDashboard' : 'ProfessionalRegister')}>
          <LinearGradient colors={[colors.primary, '#E5546F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={st.pro}>
            <View style={st.proIcon}><Feather name="briefcase" size={20} color="#fff" /></View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>É Profissional?</Text>
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2 }}>Cadastre-se como cuidador ou veterinário</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>

        <Text style={st.hello}>Olá! 👋</Text>
        <Text style={{ color: colors.muted, marginBottom: 14 }}>Como podemos cuidar do seu pet hoje?</Text>

        {services.length === 0 && <Text style={{ color: colors.muted, textAlign: 'center', marginVertical: 20 }}>Nenhum serviço encontrado para “{query}”.</Text>}
        {services.map((sv) => (
          <Card key={sv.id} style={{ marginBottom: 14 }}>
            <View style={st.row}>
              <IconBubble name={sv.icon} lib="mci" />
              <View style={{ marginLeft: 12 }}>
                <Text style={st.svTitle}>{sv.title}</Text>
                <Text style={st.svSub}>{sv.subtitle}</Text>
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, marginVertical: 12 }}>{sv.description}</Text>
            <Button title={sv.cta} onPress={() => navigation.navigate('Caregivers', { type: sv.id, title: sv.title })} />
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  header: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mini: { width: 30, height: 30, borderRadius: 15 },
  brand: { color: '#fff', fontSize: 20, fontWeight: '800', marginLeft: 8 },
  hIcon: { marginLeft: 18 },
  dots: { position: 'absolute', bottom: 10, alignSelf: 'center', flexDirection: 'row' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)', marginHorizontal: 3 },
  dotOn: { width: 20, backgroundColor: '#fff' },
  pro: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: 16, marginTop: 16, ...shadow },
  proIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  hello: { color: colors.primary, fontSize: 18, fontWeight: '700', marginTop: 22, marginBottom: 2 },
  svTitle: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  svSub: { color: colors.muted, fontSize: 12, marginTop: 1 },
});
