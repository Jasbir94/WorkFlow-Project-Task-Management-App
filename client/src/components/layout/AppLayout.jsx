import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CommandPalette from '../CommandPalette';

const AppLayout = () => {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="flex h-screen bg-surface dark:bg-slate-900 text-slate-900 dark:text-white transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar setPaletteOpen={setPaletteOpen} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 dark:bg-slate-900 p-6">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
    </div>
  );
};

export default AppLayout;
