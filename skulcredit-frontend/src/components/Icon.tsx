import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart2,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cpu,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  File,
  FileText,
  GraduationCap,
  Headphones,
  Headset,
  HelpCircle,
  Inbox,
  Info,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  PartyPopper,
  PauseCircle,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UploadCloud,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
  LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart2,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cpu,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  File,
  FileText,
  GraduationCap,
  Headphones,
  Headset,
  HelpCircle,
  Inbox,
  Info,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  PartyPopper,
  PauseCircle,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UploadCloud,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
};

interface IconProps extends LucideProps {
  name: string;
}

const Icon: React.FC<IconProps> = ({ name, className, ...props }) => {
  if (!name) return null;

  const componentName = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  const LucideIcon = ICON_MAP[componentName];

  if (!LucideIcon) {
    return null;
  }

  return <LucideIcon className={className} {...props} />;
};

export default Icon;
