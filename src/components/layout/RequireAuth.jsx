import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/state/Auth';

/** Sends signed-out visitors to the sign-in page, then back to where they were going. */
export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
