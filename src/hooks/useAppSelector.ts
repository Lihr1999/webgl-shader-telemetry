import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/app/store';

export const useTypedDispatch: () => AppDispatch = useDispatch;
export function useTypedSelector<T>(selector: (state: RootState) => T): T {
  return useSelector(selector);
}
