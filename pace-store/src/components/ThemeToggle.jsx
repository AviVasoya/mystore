import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme();
  return (
    <button onClick={toggle} className={`p-2 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--border)] transition-all ${className}`} aria-label="Toggle theme">
      {isDark ? <Sun size={16} className="text-[var(--accent)]" /> : <Moon size={16} />}
    </button>
  );
}
