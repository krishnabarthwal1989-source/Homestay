import {
  Mountain,
  Coffee,
  Utensils,
  Car,
  Flame,
  Sun,
  TreePine,
  Bed,
  BedDouble,
  ShowerHead,
  Store,
  Footprints,
  Wifi,
  Home,
  DoorOpen,
  ParkingSquare,
  Wind,
  VolumeX,
  BatteryCharging,
  Check,
  CheckCircle2,
  Info,
  HelpCircle,
  Phone,
  MapPin,
  MessageSquare,
  User,
  Sparkles,
  Star,
  Heart,
  Shield,
  Clock,
  Compass,
  Tent,
  Leaf,
  KeyRound,
  Camera,
  Award,
  Bell,
} from 'lucide-react';

export const ICON_REGISTRY = {
  Mountain,
  TreePine,
  Sun,
  Wind,
  Leaf,
  Compass,
  Tent,
  Home,
  Store,
  Bed,
  BedDouble,
  DoorOpen,
  ShowerHead,
  Utensils,
  Coffee,
  Flame,
  Car,
  ParkingSquare,
  Footprints,
  VolumeX,
  BatteryCharging,
  Wifi,
  Check,
  CheckCircle2,
  Info,
  HelpCircle,
  Phone,
  MapPin,
  MessageSquare,
  User,
  KeyRound,
  Camera,
  Sparkles,
  Star,
  Heart,
  Shield,
  Clock,
  Award,
  Bell,
};

export const ICON_NAMES = Object.keys(ICON_REGISTRY);

export const ICON_SHAPES = [
  { id: 'rounded', label: 'Rounded', defaultRadius: 12 },
  { id: 'square', label: 'Square', defaultRadius: 2 },
  { id: 'circle', label: 'Circular', defaultRadius: 999 },
  { id: 'rectangle', label: 'Rectangular', defaultRadius: 10 },
];

export const PALETTE_SWATCHES = [
  '#1E4620',
  '#163618',
  '#EDF3ED',
  '#FFFFFF',
  '#FAF9F6',
  '#1F2937',
  '#52606D',
  '#B45309',
  '#FEF3C7',
  '#0F766E',
  '#CCFBF1',
  '#991B1B',
  '#FEE2E2',
  'transparent',
];

export function getIconComponent(name, fallbackName = 'Mountain') {
  return ICON_REGISTRY[name] || ICON_REGISTRY[fallbackName] || Mountain;
}

export function resolveIconStyle(iconStyles, id, device = 'desktop') {
  const entry = iconStyles?.[id];
  if (!entry || typeof entry !== 'object') return {};
  const devicePatch = entry[device] && typeof entry[device] === 'object' ? entry[device] : {};
  const { desktop: _d, mobile: _m, ...base } = entry;
  return { ...base, ...devicePatch };
}

export function resolveShapeRadius(shape, customRadius) {
  if (customRadius !== undefined && customRadius !== null && customRadius !== '') {
    return `${Number(customRadius)}px`;
  }
  if (shape === 'circle') return '9999px';
  if (shape === 'square') return '2px';
  if (shape === 'rectangle') return '10px';
  return '12px';
}

export function resolveResponsiveLayoutStyle(layoutStyles, id, device = 'desktop') {
  const entry = layoutStyles?.[id];
  if (!entry || typeof entry !== 'object') return {};
  const { desktop, mobile, ...legacyBase } = entry;
  const devicePatch = device === 'mobile' ? mobile : desktop;
  return {
    ...legacyBase,
    ...(devicePatch && typeof devicePatch === 'object' ? devicePatch : {}),
  };
}
