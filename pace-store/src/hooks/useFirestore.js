import { useState, useEffect } from 'react';
import { getDb } from '../firebase/config';
import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  getDoc, query, where, orderBy, limit, onSnapshot,
  serverTimestamp, setDoc
} from 'firebase/firestore';

export function useCollection(collectionName, constraints = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const db = getDb();
    if (!db) { setLoading(false); return; }
    try {
      const q = constraints.length
        ? query(collection(db, collectionName), ...constraints)
        : collection(db, collectionName);
      const unsub = onSnapshot(q, snap => {
        setData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      }, err => { setError(err.message); setLoading(false); });
      return unsub;
    } catch(e) { setError(e.message); setLoading(false); }
  }, [collectionName]);

  return { data, loading, error };
}

export const useProducts = () => useCollection('products', [orderBy('createdAt', 'desc')]);
export const useFeaturedProducts = () => useCollection('products', [where('featured', '==', true)]);
export const useOrders = () => useCollection('orders', [orderBy('createdAt', 'desc')]);
export const useCustomerOrders = (userId) => useCollection('orders', userId ? [where('userId', '==', userId), orderBy('createdAt', 'desc')] : []);
export const useCustomers = () => useCollection('users', []);
export const useDiscounts = () => useCollection('discounts', []);

export const firestoreOps = {
  add: async (col, data) => {
    const db = getDb();
    if (!db) throw new Error('Firebase not connected');
    return addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() });
  },
  update: async (col, id, data) => {
    const db = getDb();
    if (!db) throw new Error('Firebase not connected');
    return updateDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() });
  },
  delete: async (col, id) => {
    const db = getDb();
    if (!db) throw new Error('Firebase not connected');
    return deleteDoc(doc(db, col, id));
  },
  get: async (col, id) => {
    const db = getDb();
    if (!db) throw new Error('Firebase not connected');
    const snap = await getDoc(doc(db, col, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },
  set: async (col, id, data) => {
    const db = getDb();
    if (!db) throw new Error('Firebase not connected');
    return setDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  }
};

export const isConfigured = () => !!getDb();
// No more mock data exported - everything comes from Firebase
