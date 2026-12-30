import {
  Briefcase,
  Globe,
  Headphones,
  Mail,
  MessageCircle,
  Package,
  Receipt,
  RotateCcw,
  Truck,
  Webhook,
  Wrench,
} from 'lucide-react'

export function KairoLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#0F6E56" />
      <path
        d="M10.5 9.5V26.5"
        stroke="#F7F6F2"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M23.5 9.5L13.5 18L23.5 26.5"
        stroke="#F7F6F2"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="18" r="2.3" fill="#6EE7B7" />
    </svg>
  )
}

const CATEGORY_ICON_MAP = {
  Logística: Truck,
  Facturación: Receipt,
  'Soporte Técnico': Wrench,
  Devoluciones: RotateCcw,
  Ventas: Briefcase,
  'Atención General': Headphones,
}

export function CategoryIcon({ category, className = 'h-3.5 w-3.5' }) {
  const Icon = CATEGORY_ICON_MAP[category] || Package
  return <Icon className={className} strokeWidth={1.75} />
}

const CHANNEL_ICON_MAP = {
  'Formulario Web': Globe,
  Email: Mail,
  WhatsApp: MessageCircle,
  'n8n Webhook': Webhook,
}

export function ChannelIcon({ channel, className = 'h-3.5 w-3.5' }) {
  const Icon = CHANNEL_ICON_MAP[channel] || Globe
  return <Icon className={className} strokeWidth={1.75} />
}

const PRESET_ICON_MAP = {
  'logistics-5days': Truck,
  'billing-urgent': Receipt,
  'tech-error': Wrench,
  'returns-warranty': RotateCcw,
  'sales-b2b': Briefcase,
}

export function PresetIcon({ presetId, className = 'h-3.5 w-3.5' }) {
  const Icon = PRESET_ICON_MAP[presetId] || Package
  return <Icon className={className} strokeWidth={1.75} />
}
