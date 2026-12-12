import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [location, setLocation] = useState('');

  const refreshAppointments = useCallback(async (uid) => setAppointments(await api.getAppointments(uid)), []);
  useEffect(() => { if (user) refreshAppointments(user.id).catch(() => {}); }, [user?.id, refreshAppointments]);

  const signIn = useCallback(async (credentials) => setUser(await api.login(credentials)), []);
  const signUp = useCallback(async (data) => setUser(await api.register(data)), []);
  const signOut = useCallback(() => { setUser(null); setPets([]); setAppointments([]); }, []);

  const addPet = useCallback((pet) => setPets((prev) => [...prev, { ...pet, id: `pet${Date.now()}` }]), []);
  const removePet = useCallback((id) => setPets((prev) => prev.filter((p) => p.id !== id)), []);

  const addAppointment = useCallback(async (a) => {
    const created = await api.createAppointment({ userId: user.id, ...a });
    setAppointments((prev) => [created, ...prev]);
    return created;
  }, [user]);

  const becomeProfessional = useCallback(async (data) => {
    await api.registerProfessional(user.id, data);
    setUser((u) => ({ ...u, isProfessional: true, professional: data }));
  }, [user]);

  const value = useMemo(
    () => ({ user, pets, appointments, location, setLocation, signIn, signUp, signOut, addPet, removePet, addAppointment, becomeProfessional }),
    [user, pets, appointments, location, signIn, signUp, signOut, addPet, removePet, addAppointment, becomeProfessional]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
