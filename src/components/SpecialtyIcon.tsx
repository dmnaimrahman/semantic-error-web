import {
  Bot,
  Code2,
  Compass,
  Film,
  Globe,
  Megaphone,
  MousePointerClick,
  Search,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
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
  Film,
  MousePointerClick,
  UserCheck,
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
