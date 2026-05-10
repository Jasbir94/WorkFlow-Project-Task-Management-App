import { useAuth as useAuthFromContext } from '../context/AuthContext';

export const useAuth = () => {
  const ctx = useAuthFromContext();
  const isAdminOrManager = ctx?.user?.role === 'admin' || ctx?.user?.role === 'manager';
  return { ...ctx, isAdminOrManager };
};

export default useAuth;
