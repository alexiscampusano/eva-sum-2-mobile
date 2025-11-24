import { Redirect } from 'expo-router';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

/**
 * Index - Redirige al usuario según su estado de autenticación
 */

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Redirigir según el estado de autenticación
  if (isAuthenticated) {
    return <Redirect href="/tasks/list" />;
  }

  return <Redirect href="/auth/login" />;
}
