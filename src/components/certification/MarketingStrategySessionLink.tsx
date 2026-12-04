import { CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const MARKETING_STRATEGY_SESSION_URL =
  'https://api.leadconnectorhq.com/widget/booking/0NUwxgC6QeUBEr2Muwbo';

interface MarketingStrategySessionLinkProps {
  certificationId?: string | null;
}

export function MarketingStrategySessionLink({
  certificationId,
}: MarketingStrategySessionLinkProps) {
  if (!certificationId) return null;

  return (
    <Button asChild className="w-full gold-gradient text-primary-foreground font-semibold">
      <a
        href={MARKETING_STRATEGY_SESSION_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2"
      >
        <CalendarCheck className="w-4 h-4" />
        Book your Marketing Strategy Session
      </a>
    </Button>
  );
}
