import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Users,
  Receipt,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    icon: Package,
    label: "Products",
    href: "/products",
  },
  {
    icon: Users,
    label: "Suppliers",
    href: "/suppliers",
  },
  {
    icon: Receipt,
    label: "Transactions",
    href: "/transactions",
  },
];

export function AppSidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const res = await fetch("https://erp-s1rm.onrender.com/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        navigate("/signin");
      } else {
        alert("Logout failed");
      }
    } catch (err) {
      alert("Network error");
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="erp-sidebar border-r border-border/20 flex flex-col h-full"
    >
      {/* Header */}
      <div className="p-6 border-b border-border/20">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center space-x-2"
            >
              <Building2 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-lg font-bold">ERP Lite</h1>
                <p className="text-sm text-muted-foreground">
                  Inventory System
                </p>
              </div>
            </motion.div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="text-sidebar-fg hover:bg-sidebar-hover h-8 w-8 p-0"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium erp-transition-fast",
                "hover:bg-sidebar-hover",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-fg"
              )}
            >
              <item.icon
                className={cn("h-5 w-5 flex-shrink-0", !isCollapsed && "mr-3")}
              />
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {item.label}
                </motion.span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/20">
        <Button
          variant="destructive"
          onClick={handleLogout}
          className={cn(
            "w-full justify-start text-sidebar-fg hover:bg-destructive/90",
            isCollapsed && "px-2"
          )}
        >
          <LogOut className={cn("h-5 w-5", !isCollapsed && "mr-3")} />
          {!isCollapsed && "Logout"}
        </Button>
      </div>
    </motion.aside>
  );
}
