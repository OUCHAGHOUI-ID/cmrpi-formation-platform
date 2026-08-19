import { useContext } from 'react';
import ParametresContext from './parametres.context';

export function useParametres() {
  const context = useContext(ParametresContext);
  if (!context) {
    throw new Error('useParametres doit être utilisé dans ParametresProvider.');
  }
  return context;
}