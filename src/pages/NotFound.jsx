import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/ui/misc';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <EmptyState
      icon={Compass}
      title="This page doesn’t exist"
      description="Check the address, or go back to the overview."
      action={<Button asChild variant="primary" size="sm" className="mt-2"><Link to="/">Go to overview</Link></Button>}
    />
  );
}
