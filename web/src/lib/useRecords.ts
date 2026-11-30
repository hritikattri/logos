import { useEffect, useState } from 'react';
import { flushAll } from './progress';
import { request } from './api';
import type { Progress } from './types';
export function useRecords() {
  const [records, setRecords] = useState<Progress[]>([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    flushAll()
      .then(() => request<Progress[]>('/api/progress'))
      .then((data) => {
        if (active) {
          setRecords(data);
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (active) {
          setError(String(e));
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  return { records, error, loaded };
}
