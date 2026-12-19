const table = `
home:House activity:Activity calendar:CalendarDays projects:FolderKanban tasks:ListChecks clients:Building2 teams:Users
stats:ChartNoAxesColumn pie:ChartPie settings:Settings search:Search bell:Bell down:ChevronDown right:ChevronRight
left:ChevronLeft updown:ChevronsUpDown collapse:PanelLeftClose expand:PanelLeftOpen plus:Plus close:X check:Check
success:CircleCheck info:Info warning:TriangleAlert error:CircleX sun:Sun moon:Moon filter:ListFilter sort:ArrowUpDown
up:ArrowUp arrowdown:ArrowDown more:Ellipsis edit:Pencil trash:Trash2 copy:Copy archive:Archive star:Star eye:Eye
download:Download share:Share2 comment:MessageSquare commit:GitCommitHorizontal userplus:UserPlus refresh:RefreshCw
menu:Menu clock:Clock flag:Flag clip:Paperclip sliders:SlidersHorizontal sparkles:Sparkles logout:LogOut user:User
layers:Layers minus:Minus external:ExternalLink folder:FolderOpen col2:Columns2 col3:Columns3 col1:Square rows:Rows3
reports:FileChartColumn palette:Palette inbox:Inbox mail:Mail phone:Phone globe:Globe pin:MapPin wallet:Wallet
target:Target trendup:TrendingUp trenddown:TrendingDown zap:Zap addcircle:CirclePlus save:Save send:Send date:Calendar
briefcase:Briefcase pinned:Pin lock:Lock keyboard:Keyboard lang:Languages file-pen-line:FilePenLine loader:Loader
calendar-clock:CalendarClock circle-dashed:CircleDashed list-ordered:ListOrdered upload:Upload badge-check:BadgeCheck
check-check:CheckCheck circle-check-big:CircleCheckBig package-check:PackageCheck git-compare:GitCompare wifi:Wifi
clock-alert:ClockAlert circle-dot-dashed:CircleDotDashed pause:Pause circle-pause:CirclePause circle-minus:CircleMinus
ban:Ban octagon-alert:OctagonAlert circle-alert:CircleAlert file-x:FileX wifi-off:WifiOff eye-off:EyeOff file:File
grip:GripVertical rightall:ChevronsRight leftall:ChevronsLeft reply:Reply equal:Equal printer:Printer bold:Bold italic:Italic underline:Underline heading-2:Heading2 heading-3:Heading3 list:List link:Link undo:Undo2 redo:Redo2 zoom-in:ZoomIn zoom-out:ZoomOut maximize:Maximize
`

export const BUILT_IN_ICONS: [name: string, glyph: string][] = table
  .trim()
  .split(/\s+/)
  .map((pair) => pair.split(':') as [string, string])
