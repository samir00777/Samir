import {
  AppWindow,
  CreditCard,
  Cpu,
  Database,
  FileText,
  Layers,
  List,
  type LucideIcon,
  type LucideProps,
  Mail,
  Mic,
  Monitor,
  Package,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Star,
  User,
  Webhook,
} from "lucide-react";

import type { ArchitectureNode } from "@/types/content";

const ICONS: Record<ArchitectureNode["icon"], LucideIcon> = {
  user: User,
  browser: AppWindow,
  "credit-card": CreditCard,
  webhook: Webhook,
  "shield-check": ShieldCheck,
  database: Database,
  star: Star,
  search: Search,
  "shopping-cart": ShoppingCart,
  package: Package,
  "file-text": FileText,
  layers: Layers,
  mail: Mail,
  list: List,
  mic: Mic,
  cpu: Cpu,
  monitor: Monitor,
  server: Server,
};

export function NodeIcon({ name, ...props }: { name: ArchitectureNode["icon"] } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon aria-hidden strokeWidth={1.5} {...props} />;
}
