import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { 
  LayoutDashboard, 
  UserCog, 
  Settings, 
  LogOut, 
  FileText, 
  Upload, 
  ShieldAlert, 
  Calendar, 
  User,
  Scale,
  MessageSquare
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { useAuth } from "../contexts/AuthContext";
import { ChatAssistant } from "./ChatAssistant";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    {
      label: "Tableau de bord",
      href: "/dashboard",
      icon: (
        <LayoutDashboard className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Analyser un contrat",
      href: "/upload",
      icon: (
        <Upload className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Mes Contrats",
      href: "/results",
      icon: (
        <FileText className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Comparaison",
      href: "/comparison",
      icon: (
        <Scale className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Échéances",
      href: "/deadlines",
      icon: (
        <Calendar className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Profil",
      href: "/profile",
      icon: (
        <UserCog className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Paramètres",
      href: "/settings",
      icon: (
        <Settings className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row bg-[#001a33] w-full flex-1 overflow-hidden h-screen"
      )}
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10 bg-[#001a33]">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
              <button
                onClick={() => {
                  const chatBtn = document.querySelector('button[aria-label="Open chat"]');
                  if (chatBtn) (chatBtn as HTMLButtonElement).click();
                }}
                className="flex items-center justify-start gap-2 group/sidebar py-2 px-0 text-gray-300 hover:text-[#d4af37] transition-colors w-full"
              >
                <MessageSquare className="text-[#d4af37] h-5 w-5 flex-shrink-0" />
                <motion.span
                  animate={{
                    display: open ? "inline-block" : "none",
                    opacity: open ? 1 : 0,
                  }}
                  className="text-gray-300 group-hover/sidebar:text-[#d4af37] text-sm font-medium group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre inline-block !p-0 !m-0"
                >
                  Assistant Légal
                </motion.span>
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <SidebarLink
              link={{
                label: user?.displayName || user?.email || "Utilisateur",
                href: "/profile",
                icon: (
                  <div className="h-7 w-7 flex-shrink-0 rounded-full bg-[#d4af37] flex items-center justify-center text-[#001a33] text-xs font-bold">
                    {user?.email?.[0].toUpperCase() || "U"}
                  </div>
                ),
              }}
            />
            <button
              onClick={handleLogout}
              className="flex items-center justify-start gap-2 group/sidebar py-2 px-0 text-red-400 hover:text-red-500 transition-colors"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              <motion.span
                animate={{
                  display: open ? "inline-block" : "none",
                  opacity: open ? 1 : 0,
                }}
                className="text-sm font-medium whitespace-pre inline-block !p-0 !m-0"
              >
                Déconnexion
              </motion.span>
            </button>
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex flex-1 overflow-y-auto bg-[#001a33]">
        {children}
      </div>
      <ChatAssistant />
    </div>
  );
}

export const Logo = () => {
  return (
    <Link
      to="/"
      className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-[#d4af37] rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-bold tracking-tighter text-lg whitespace-pre text-white"
      >
        MarocLegal AI
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link
      to="/"
      className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-[#d4af37] rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </Link>
  );
}
