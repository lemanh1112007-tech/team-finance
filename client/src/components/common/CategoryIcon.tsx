import {
  Briefcase,
  Car,
  Coffee,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  ShoppingBag,
  Tag,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

interface CategoryIconProps {
  icon?: string;
  isIncome?: boolean;
}

const LUCIDE_ICON_MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  food: Utensils,
  car: Car,
  transport: Car,
  shoppingbag: ShoppingBag,
  shopping: ShoppingBag,
  home: Home,
  house: Home,
  wallet: Wallet,
  salary: Wallet,
  coffee: Coffee,
  gamepad2: Gamepad2,
  entertainment: Gamepad2,
  heartpulse: HeartPulse,
  health: HeartPulse,
  graduationcap: GraduationCap,
  education: GraduationCap,
  gift: Gift,
  briefcase: Briefcase,
  work: Briefcase,
  zap: Zap,
  bill: Zap,
};

export default function CategoryIcon({
  icon,
  isIncome = false,
}: CategoryIconProps) {
  const badgeStyle = isIncome
    ? 'bg-emerald-50 text-income'
    : 'bg-red-50 text-expense';

  if (!icon || !icon.trim()) {
    return (
      <span
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${badgeStyle}`}
      >
        <Tag className="w-4 h-4" />
      </span>
    );
  }

  const trimmed = icon.trim();
  const normalizedKey = trimmed.toLowerCase().replace(/[-_\s]/g, '');
  const MatchedIcon = LUCIDE_ICON_MAP[normalizedKey];

  if (MatchedIcon) {
    return (
      <span
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${badgeStyle}`}
      >
        <MatchedIcon className="w-4 h-4" />
      </span>
    );
  }

  if (/^[a-z0-9-_]+$/i.test(trimmed)) {
    return (
      <span
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${badgeStyle}`}
      >
        <Tag className="w-4 h-4" />
      </span>
    );
  }

  return (
    <span
      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-base leading-none ${badgeStyle}`}
    >
      {trimmed}
    </span>
  );
}