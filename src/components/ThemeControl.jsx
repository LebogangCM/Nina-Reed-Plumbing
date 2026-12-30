import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../App.jsx';

export default function ThemeControl({ inMenu = false }) {
  const { preference, setPreference } = useTheme();
  return (
    <label className={`theme-control ${inMenu ? 'theme-control-menu' : ''}`}>
      <span className="theme-control-icon" aria-hidden="true">{preference === 'dark' ? <Moon size={15} /> : preference === 'system' ? <Monitor size={15} /> : <Sun size={15} />}</span>
      <span className="sr-only">Appearance preference</span>
      <select value={preference} onChange={(event) => setPreference(event.target.value)} aria-label="Appearance preference">
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
      </select>
    </label>
  );
}
