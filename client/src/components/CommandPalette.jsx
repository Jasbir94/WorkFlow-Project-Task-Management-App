import { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { Search, FolderKanban, LayoutDashboard, Settings, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const CommandPalette = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setOpen]);

  if (!open) return null;

  const runCommand = (command) => {
    setOpen(false);
    command();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 w-full max-w-xl rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden" onClick={e => e.stopPropagation()}>
        <Command>
          <div className="flex items-center px-4 border-b border-slate-100 dark:border-slate-700">
            <Search className="w-5 h-5 text-slate-400 mr-2" />
            <Command.Input 
              placeholder="Type a command or search..." 
              className="flex-1 h-14 bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              autoFocus
            />
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 text-sm text-slate-700 dark:text-slate-300">
            <Command.Empty className="p-4 text-center text-slate-500">No results found.</Command.Empty>

            <Command.Group heading="Navigation" className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Command.Item onSelect={() => runCommand(() => navigate('/'))} className="flex items-center px-3 py-2.5 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700">
                <LayoutDashboard className="w-4 h-4 mr-3" /> Dashboard
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => navigate('/projects'))} className="flex items-center px-3 py-2.5 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700">
                <FolderKanban className="w-4 h-4 mr-3" /> Projects
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Settings" className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2">
              <Command.Item onSelect={() => runCommand(() => navigate('/profile'))} className="flex items-center px-3 py-2.5 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700">
                <User className="w-4 h-4 mr-3" /> Profile
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => toggleTheme())} className="flex items-center px-3 py-2.5 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700">
                <Settings className="w-4 h-4 mr-3" /> {theme === 'dark' ? 'Turn on Light Mode' : 'Toggle Dark Mode'}
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
      
      {/* Click outside to close */}
      <div className="absolute inset-0 z-[-1]" onClick={() => setOpen(false)}></div>
    </div>
  );
};

export default CommandPalette;
