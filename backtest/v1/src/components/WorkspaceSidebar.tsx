import {
  ArrowSquareOut,
  BookOpen,
  CaretUpDown,
  Database,
  Function as FunctionIcon,
  Intersect,
  Moon,
  Plus,
  RocketLaunch,
  SidebarSimple,
  SignOut,
  Sun,
  Trophy,
  WaveSine,
} from "@phosphor-icons/react";
import { useLocation } from "react-router-dom";
import {
  Avatar,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Sidebar,
} from "@/components/ui/primitives";

export type ThemeMode = "light" | "dark";

interface WorkspaceSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNewAlpha: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

const menuItems = [
  { label: "Alphas", icon: RocketLaunch, active: true, action: "new" },
  { label: "Custom Operators", icon: FunctionIcon },
  { label: "Scoring", icon: Trophy, badge: "#13" },
  { label: "High Score", icon: Trophy },
  { label: "Builtin Operators", icon: Intersect },
  { label: "Data Description", icon: Database },
  { label: "Tutorial", icon: BookOpen, external: true },
];

export function WorkspaceSidebar({ collapsed, onToggle, onNewAlpha, theme, onThemeChange }: WorkspaceSidebarProps) {
  const location = useLocation();
  const activeAlpha = location.pathname.startsWith("/alpha");

  return (
    <Sidebar variant="floating" collapsible="icon" collapsed={collapsed} aria-label="Main navigation">
      <div className="sidebar-top-row">
        <button type="button" className="sidebar-brand" onClick={onNewAlpha} aria-label="PySim home">
          <span className="sidebar-logo"><WaveSine size={14} weight="bold" /></span>
          <span className="sidebar-brand-name">PySim</span>
        </button>
        <Button variant="ghost" size="icon" className="sidebar-collapse-button" onClick={onToggle} aria-label="Toggle Sidebar" title="Toggle Sidebar">
          <SidebarSimple size={17} />
        </Button>
      </div>

      <nav className="sidebar-nav" aria-label="Workspace">
        {menuItems.map(({ label, icon: Icon, badge, external, action }) => {
          const selected = label === "Alphas" && activeAlpha;
          return (
            <button
              key={label}
              type="button"
              className={`sidebar-item${selected ? " is-active" : ""}`}
              onClick={action === "new" ? onNewAlpha : undefined}
              aria-current={selected ? "page" : undefined}
              title={collapsed ? label : undefined}
            >
              <Icon size={16} weight="regular" />
              <span className="sidebar-item-label">{label}</span>
              {badge && <span className="sidebar-score-badge">{badge}</span>}
              {external && <ArrowSquareOut className="sidebar-external" size={14} />}
              {action === "new" && (
                <span className="sidebar-add" aria-label="New alpha" onClick={(event) => { event.stopPropagation(); onNewAlpha(); }}>
                  <Plus size={15} weight="bold" />
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="sidebar-user-trigger" aria-label="Open user menu">
              <Avatar.Root className="sidebar-avatar">
                <Avatar.Fallback>DH</Avatar.Fallback>
              </Avatar.Root>
              <span className="sidebar-user-name">Devon Hart</span>
              <CaretUpDown className="sidebar-user-caret" size={15} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="sidebar-account-menu">
            <div className="dropdown-menu-label">Appearance</div>
            <DropdownMenuRadioGroup value={theme} onValueChange={(value) => onThemeChange(value as ThemeMode)}>
              <DropdownMenuRadioItem value="light"><Sun size={15} /> Light</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark"><Moon size={15} /> Dark</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem><SignOut size={15} /> Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Sidebar>
  );
}