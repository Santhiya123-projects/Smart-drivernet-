import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/format';

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  label?: string;
  variant?: 'solid' | 'outline' | 'compact';
  className?: string;
}

export function WhatsAppButton({
  phone,
  message,
  label = 'WhatsApp',
  variant = 'solid',
  className = '',
}: WhatsAppButtonProps) {
  const url = buildWhatsAppUrl(phone, message);

  const styles =
    variant === 'solid'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-medium rounded-lg shadow-sm'
      : variant === 'outline'
        ? 'border border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 px-4 py-2.5 text-sm font-medium rounded-lg'
        : 'bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-medium rounded-lg';

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${styles} ${className}`}
    >
      <MessageCircle className={variant === 'compact' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{label}</span>
    </a>
  );
}
