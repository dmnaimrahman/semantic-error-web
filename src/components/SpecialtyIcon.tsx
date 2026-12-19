import {
  Bot,
  Code2,
  Compass,
  Globe,
  Megaphone,
  Search,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Workflow,
} from 'lucide-react';

const ICON_MAP = {
  Megaphone,
  TrendingUp,
  Code2,
  Compass,
  Target,
  Search,
  Share2,
  Bot,
  Workflow,
  Globe,
  Sparkles,
};

export function SpecialtyIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] || Sparkles;
  return <Icon className={className} />;
}
