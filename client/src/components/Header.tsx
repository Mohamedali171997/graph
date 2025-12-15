import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileDown, RotateCcw, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

interface HeaderProps {
  onExport?: () => void;
  onReset?: () => void;
}

export default function Header({ onExport, onReset }: HeaderProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <header className="h-16 border-b bg-background flex items-center justify-between px-6 gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-app-title">
          MPM/PERT
        </h1>
        <Badge variant="secondary" className="text-xs">
          v1.0
        </Badge>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          data-testid="button-theme-toggle"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button
          variant="outline"
          size="default"
          onClick={onReset}
          data-testid="button-reset"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Réinitialiser
        </Button>
        <Button
          variant="default"
          size="default"
          onClick={onExport}
          data-testid="button-export"
        >
          <FileDown className="h-4 w-4 mr-2" />
          Exporter PDF
        </Button>
      </div>
    </header>
  );
}
