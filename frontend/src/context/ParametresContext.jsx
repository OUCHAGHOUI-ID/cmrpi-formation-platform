import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import parametreService from '../services/parametre.service';
import ParametresContext from './parametres.context';

const publicDefaults = {
  nom_organisation: '',
  site_web: '',
  email_contact: '',
  telephone: '',
  adresse: '',
  facebook: '',
  linkedin: '',
  twitter: '',
  youtube: '',
  bank_name: '',
  bank_account_holder: '',
  rib: '',
  iban: '',
  bic_swift: '',
};

const getParametre = (data) => (Array.isArray(data) ? data[0] : data);

export function ParametresProvider({ children }) {
  const location = useLocation();
  const [parametres, setParametres] = useState(publicDefaults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const loadedRef = useRef(false);
  const requestRef = useRef(null);
  const isPublicRoute = !['/admin', '/apprenant', '/login', '/register'].some(
    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  const refreshParametres = useCallback(async () => {
    if (requestRef.current) return requestRef.current;

    setLoading(true);
    setError(null);
    requestRef.current = parametreService.getParametres()
      .then((data) => {
        setParametres({ ...publicDefaults, ...(getParametre(data) || {}) });
        loadedRef.current = true;
        return data;
      })
      .catch((requestError) => {
        setError(requestError);
        return null;
      })
      .finally(() => {
        setLoading(false);
        requestRef.current = null;
      });

    return requestRef.current;
  }, []);

  useEffect(() => {
    if (isPublicRoute && !loadedRef.current) {
      refreshParametres();
    }
  }, [isPublicRoute, refreshParametres]);

  const value = useMemo(
    () => ({ parametres, loading, error, refreshParametres }),
    [parametres, loading, error, refreshParametres]
  );

  return <ParametresContext.Provider value={value}>{children}</ParametresContext.Provider>;
}