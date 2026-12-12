import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input } from '../components';
import { colors, radius } from '../theme';
import { SPECIES, BREEDS, PET_COLORS } from '../data/mock';
import { useApp } from '../context/AppContext';

const Label = ({ children }) => <Text style={st.label}>{children}</Text>;

function Check({ label, hint, value, onToggle }) {
  return (
    <Pressable onPress={onToggle} style={st.check}>
      <View style={[st.circle, value && st.circleOn]}>{value && <Feather name="check" size={12} color="#fff" />}</View>
      <View style={{ marginLeft: 12 }}>
        <Text style={{ fontWeight: '600', fontSize: 14 }}>{label}</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }}>{hint}</Text>
      </View>
    </Pressable>
  );
}

/** Cadastro de pet em 2 etapas. */
export default function PetFormScreen({ navigation }) {
  const { addPet } = useApp();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [openBreeds, setOpenBreeds] = useState(false);
  const [pet, setPet] = useState({
    species: 'dog', name: '', color: PET_COLORS[0], gender: 'Macho',
    breed: '', age: '', weight: '', neutered: false, vaccinated: false, notes: '',
  });
  const set = (k) => (v) => setPet((p) => ({ ...p, [k]: v }));

  const next = () => {
    if (!pet.name.trim()) return Alert.alert('Preencha este campo', 'Informe o nome do pet.');
    setStep(2);
  };
  const finish = () => {
    addPet({ ...pet, name: pet.name.trim() });
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAFB' }}>
      <View style={[st.bar, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => (step === 2 ? setStep(1) : navigation.goBack())} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </Pressable>
        <Text style={st.barTitle}>Cadastrar Pet</Text>
        <Text style={{ color: colors.muted }}>{step}/2</Text>
      </View>
      <View style={st.progress}>
        <View style={st.seg} />
        <View style={[st.seg, step < 2 && { backgroundColor: '#E4E4E8' }]} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {step === 1 ? (
          <>
            <Label>ESPÉCIE</Label>
            <View style={st.grid}>
              {SPECIES.map((sp) => {
                const on = pet.species === sp.id;
                return (
                  <Pressable key={sp.id} onPress={() => setPet((p) => ({ ...p, species: sp.id, breed: '' }))} style={[st.species, on && st.speciesOn]}>
                    <MaterialCommunityIcons name={sp.icon} size={22} color={on ? colors.primary : colors.muted} />
                    <Text style={{ fontSize: 12, marginTop: 4, color: on ? colors.primary : colors.muted, fontWeight: '600' }}>{sp.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Input label="Nome do pet *" value={pet.name} onChangeText={set('name')} placeholder="Ex: Rex" style={{ marginTop: 18 }} />

            <Label>Cor identificadora</Label>
            <View style={[st.grid, { marginBottom: 18 }]}>
              {PET_COLORS.map((c) => (
                <Pressable key={c} onPress={() => set('color')(c)} style={[st.swatch, { backgroundColor: c }, c === '#FFFFFF' && { borderWidth: 1, borderColor: '#DDD' }]}>
                  {pet.color === c && <Feather name="check" size={16} color={c === '#FFFFFF' || c === '#C8C8CC' ? colors.text : '#fff'} />}
                </Pressable>
              ))}
            </View>

            <Label>Gênero</Label>
            <View style={{ flexDirection: 'row' }}>
              {['Macho', 'Fêmea'].map((g) => (
                <Pressable key={g} onPress={() => set('gender')(g)} style={[st.gender, pet.gender === g && st.speciesOn, g === 'Macho' && { marginRight: 10 }]}>
                  <Text style={{ fontWeight: '600', color: pet.gender === g ? colors.primary : colors.text }}>{g}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <>
            <Label>Raça</Label>
            <Pressable onPress={() => setOpenBreeds((o) => !o)} style={st.select}>
              <Text style={{ color: pet.breed ? colors.text : '#A9A3A8', fontSize: 15 }}>{pet.breed || 'Selecionar raça'}</Text>
              <Feather name={openBreeds ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {openBreeds && (
              <View style={st.dropdown}>
                {BREEDS[pet.species].map((b) => (
                  <Pressable key={b} onPress={() => { set('breed')(b); setOpenBreeds(false); }} style={{ paddingVertical: 12, paddingHorizontal: 14 }}>
                    <Text style={{ fontWeight: '600', fontSize: 13 }}>{b}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={{ flexDirection: 'row', marginTop: 16 }}>
              <Input label="Idade" value={pet.age} onChangeText={set('age')} placeholder="Anos" keyboardType="numeric" style={{ flex: 1, marginRight: 10 }} />
              <Input label="Peso (kg)" value={pet.weight} onChangeText={set('weight')} placeholder="Ex: 5.5" keyboardType="decimal-pad" style={{ flex: 1 }} />
            </View>

            <Label>Saúde</Label>
            <Check label="Castrado(a)" hint="Pet foi castrado/esterilizado" value={pet.neutered} onToggle={() => set('neutered')(!pet.neutered)} />
            <Check label="Vacinado(a)" hint="Vacinas em dia" value={pet.vaccinated} onToggle={() => set('vaccinated')(!pet.vaccinated)} />

            <Label>Observações especiais</Label>
            <TextInput
              value={pet.notes}
              onChangeText={set('notes')}
              multiline
              placeholder="Alergias, medicamentos, comportamento, cuidados especiais..."
              placeholderTextColor="#A9A3A8"
              style={st.notes}
            />
          </>
        )}
      </ScrollView>

      <View style={[st.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step === 1 ? (
          <Button title="Continuar" onPress={next} style={{ flex: 1 }} />
        ) : (
          <>
            <Button title="Voltar" variant="outline" onPress={() => setStep(1)} style={{ flex: 1, marginRight: 10, borderColor: '#E4E4E8' }} />
            <Button title="Cadastrar pet" onPress={finish} style={{ flex: 1 }} />
          </>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  bar: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  barTitle: { flex: 1, marginLeft: 16, fontSize: 17, fontWeight: '700' },
  progress: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 14 },
  seg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.primary, marginRight: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  species: { width: '31%', marginRight: '2.3%', marginBottom: 10, backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: '#E4E4E8', paddingVertical: 14, alignItems: 'center' },
  speciesOn: { borderColor: colors.primary, backgroundColor: colors.softer },
  swatch: { width: 34, height: 34, borderRadius: 17, marginRight: 10, marginBottom: 10, alignItems: 'center', justifyContent: 'center' },
  gender: { flex: 1, backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: '#E4E4E8', paddingVertical: 14, alignItems: 'center' },
  select: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1, borderColor: '#E4E4E8', paddingHorizontal: 14, height: 48 },
  dropdown: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1, borderColor: '#E4E4E8', marginTop: 6 },
  check: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1, borderColor: '#E4E4E8', padding: 14, marginBottom: 10 },
  circle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#CFCFD6', alignItems: 'center', justifyContent: 'center' },
  circleOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  notes: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1, borderColor: '#E4E4E8', minHeight: 90, padding: 12, textAlignVertical: 'top', fontSize: 14 },
  footer: { flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#EEE' },
});
