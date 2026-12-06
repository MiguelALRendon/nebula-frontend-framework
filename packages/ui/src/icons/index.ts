import {
  House, Activity, CalendarDays, FolderKanban, ListChecks, Building2, Users, ChartNoAxesColumn, ChartPie, Settings,
  Search, Bell, ChevronDown, ChevronRight, ChevronLeft, ChevronsUpDown, PanelLeftClose, PanelLeftOpen, Plus, X, Check,
  CircleCheck, Info, TriangleAlert, CircleX, Sun, Moon, ListFilter, ArrowUpDown, ArrowUp, ArrowDown, Ellipsis, Pencil,
  Trash2, Copy, Archive, Star, Eye, Download, Share2, MessageSquare, GitCommitHorizontal, UserPlus, RefreshCw, Menu,
  Clock, Flag, Paperclip, SlidersHorizontal, Sparkles, LogOut, User, Layers, Minus, ExternalLink, FolderOpen, Columns2,
  Columns3, Square, Rows3, FileChartColumn, Palette, Inbox, Mail, Phone, Globe, MapPin, Wallet, Target, TrendingUp,
  TrendingDown, Zap, CirclePlus, Save, Send, Calendar, Briefcase, Pin, Lock, Keyboard, Languages,
  FilePenLine, Loader, CalendarClock, CircleDashed, ListOrdered, Upload, BadgeCheck, CheckCheck, CircleCheckBig,
  PackageCheck, GitCompare, Wifi, ClockAlert, CircleDotDashed, Pause, CirclePause, CircleMinus, Ban, OctagonAlert,
  CircleAlert, FileX, WifiOff, EyeOff,
} from '@lucide/vue'
import type { Component } from 'vue'

const baseIcons = {
  home: House, activity: Activity, calendar: CalendarDays, projects: FolderKanban, tasks: ListChecks, clients: Building2,
  teams: Users, stats: ChartNoAxesColumn, pie: ChartPie, settings: Settings, search: Search, bell: Bell,
  down: ChevronDown, right: ChevronRight, left: ChevronLeft, updown: ChevronsUpDown, collapse: PanelLeftClose,
  expand: PanelLeftOpen, plus: Plus, close: X, check: Check, success: CircleCheck, info: Info, warning: TriangleAlert,
  error: CircleX, sun: Sun, moon: Moon, filter: ListFilter, sort: ArrowUpDown, up: ArrowUp, arrowdown: ArrowDown,
  more: Ellipsis, edit: Pencil, trash: Trash2, copy: Copy, archive: Archive, star: Star, eye: Eye, download: Download,
  share: Share2, comment: MessageSquare, commit: GitCommitHorizontal, userplus: UserPlus, refresh: RefreshCw, menu: Menu,
  clock: Clock, flag: Flag, clip: Paperclip, sliders: SlidersHorizontal, sparkles: Sparkles, logout: LogOut, user: User,
  layers: Layers, minus: Minus, external: ExternalLink, folder: FolderOpen, col2: Columns2, col3: Columns3, col1: Square,
  rows: Rows3, reports: FileChartColumn, palette: Palette, inbox: Inbox, mail: Mail, phone: Phone, globe: Globe,
  pin: MapPin, wallet: Wallet, target: Target, trendup: TrendingUp, trenddown: TrendingDown, zap: Zap,
  addcircle: CirclePlus, save: Save, send: Send, date: Calendar, briefcase: Briefcase, pinned: Pin, lock: Lock,
  keyboard: Keyboard, lang: Languages,
  'file-pen-line': FilePenLine, loader: Loader, 'calendar-clock': CalendarClock, 'circle-dashed': CircleDashed,
  'list-ordered': ListOrdered, upload: Upload, 'badge-check': BadgeCheck, 'check-check': CheckCheck,
  'circle-check-big': CircleCheckBig, 'package-check': PackageCheck, 'git-compare': GitCompare, wifi: Wifi,
  'clock-alert': ClockAlert, 'circle-dot-dashed': CircleDotDashed, pause: Pause, 'circle-pause': CirclePause,
  'circle-minus': CircleMinus, ban: Ban, 'octagon-alert': OctagonAlert, 'circle-alert': CircleAlert, 'file-x': FileX,
  'wifi-off': WifiOff, 'eye-off': EyeOff,
} as const

export type IconName = keyof typeof baseIcons

/** Registro de iconos. Se puede ampliar con `registerIcons` (p. ej. AnimateIcons o iconos propios). */
export const icons: Record<string, Component> = Object.assign(Object.create(null) as Record<string, Component>, baseIcons)
export function registerIcons(extra: Record<string, Component>) { Object.assign(icons, extra) }
