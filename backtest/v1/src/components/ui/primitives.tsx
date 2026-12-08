import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/utils/cn";

type ButtonVariant = "accent" | "default" | "secondary" | "ghost" | "outline" | "destructive";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "default" | "icon";
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn("ui-button", `ui-button-${variant}`, size === "icon" && "ui-button-icon", className)} {...props} />;
  }
);
Button.displayName = "Button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-card", className)} {...props} />;
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-header", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-content", className)} {...props} />;
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("ui-badge", className)} {...props} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn("ui-input", className)} {...props} />
);
Input.displayName = "Input";

export function Kbd({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <kbd className={cn("ui-kbd", className)} {...props} />;
}

export const Toggle = React.forwardRef<HTMLButtonElement, TogglePrimitive.ToggleProps>(
  ({ className, ...props }, ref) => <TogglePrimitive.Root ref={ref} className={cn("ui-toggle", className)} {...props} />
);
Toggle.displayName = "Toggle";

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupPrimitive.ToggleGroupItemProps>(
  ({ className, ...props }, ref) => <ToggleGroupPrimitive.Item ref={ref} className={cn("toggle-group-item", className)} {...props} />
);
ToggleGroupItem.displayName = "ToggleGroupItem";

export const ToggleGroup = {
  Root: ToggleGroupPrimitive.Root,
  Item: ToggleGroupItem,
};

const TabsList = React.forwardRef<HTMLDivElement, TabsPrimitive.TabsListProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.List ref={ref} className={cn("tabs-list", className)} {...props} />
);
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsPrimitive.TabsTriggerProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.Trigger ref={ref} className={cn("tabs-trigger", className)} {...props} />
);
TabsTrigger.displayName = "TabsTrigger";

export const Tabs = {
  Root: TabsPrimitive.Root,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsPrimitive.Content,
};

const AvatarFallback = React.forwardRef<HTMLSpanElement, AvatarPrimitive.AvatarFallbackProps>(
  ({ className, ...props }, ref) => <AvatarPrimitive.Fallback ref={ref} className={cn("avatar-fallback", className)} {...props} />
);
AvatarFallback.displayName = "AvatarFallback";

export const Avatar = {
  Root: AvatarPrimitive.Root,
  Image: AvatarPrimitive.Image,
  Fallback: AvatarFallback,
};

export const Tooltip = TooltipPrimitive.Root;
export const TooltipProvider = TooltipPrimitive.Provider;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 5, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content ref={ref} sideOffset={sideOffset} className={cn("tooltip-content", className)} {...props}>
      {props.children}
      <TooltipPrimitive.Arrow className="tooltip-arrow" />
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

export const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content ref={ref} sideOffset={sideOffset} className={cn("dropdown-content", className)} {...props} />
  </DropdownMenuPrimitive.Portal>
));
DropdownMenuContent.displayName = "DropdownMenuContent";

export const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(({ className, ...props }, ref) => <DropdownMenuPrimitive.Item ref={ref} className={cn("dropdown-item", className)} {...props} />);
DropdownMenuItem.displayName = "DropdownMenuItem";

export const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, ...props }, ref) => <DropdownMenuPrimitive.RadioItem ref={ref} className={cn("dropdown-item dropdown-radio-item", className)} {...props} />);
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

export const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => <DropdownMenuPrimitive.Separator ref={ref} className={cn("dropdown-separator", className)} {...props} />);
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

export function Breadcrumb({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <nav aria-label="Breadcrumb" className={cn("breadcrumb", className)} {...props} />;
}

export function BreadcrumbList({ className, ...props }: React.OlHTMLAttributes<HTMLOListElement>) {
  return <ol className={cn("breadcrumb-list", className)} {...props} />;
}

export function BreadcrumbItem({ className, ...props }: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cn("breadcrumb-item", className)} {...props} />;
}

export function BreadcrumbLink({ className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cn("breadcrumb-link", className)} {...props} />;
}

export function BreadcrumbPage({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span aria-current="page" className={cn("breadcrumb-page", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, children = "/", ...props }: React.HTMLAttributes<HTMLLIElement>) {
  return <li aria-hidden="true" className={cn("breadcrumb-separator", className)} {...props}>{children}</li>;
}

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  collapsed?: boolean;
}

export function Sidebar({ variant = "floating", collapsible = "icon", collapsed = false, className, children, ...props }: SidebarProps) {
  return (
    <aside
      data-variant={variant}
      data-collapsible={collapsible}
      className={cn("sidebar-outer", collapsed && "is-collapsed", className)}
      {...props}
    >
      <div className="sidebar-panel">{children}</div>
    </aside>
  );
}