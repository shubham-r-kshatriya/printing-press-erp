import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-toggle" role="group" aria-label="Theme selection">
      <button
        type="button"
        className={`theme-toggle__btn ${theme === 'light' ? 'is-active' : ''}`}
        onClick={() => setTheme('light')}
        title="Light mode"
      >
        <Sun size={16} />
        <span>Light</span>
      </button>
      <button
        type="button"
        className={`theme-toggle__btn ${theme === 'dark' ? 'is-active' : ''}`}
        onClick={() => setTheme('dark')}
        title="Dark mode"
      >
        <Moon size={16} />
        <span>Dark</span>
      </button>
    </div>
  );
};

export default ThemeToggle;
