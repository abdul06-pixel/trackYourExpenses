import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export function useCategoryLimits(userId: string) {
  const [limits, setLimits] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!userId) return;
    
    const q = query(
      collection(db, 'categoryLimits'), 
      where('userId', '==', userId)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newLimits: Record<string, number> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        newLimits[data.categoryId] = data.limit;
      });
      setLimits(newLimits);
    });
    
    return unsubscribe;
  }, [userId]);

  return limits;
}
