import { useState, useEffect, useRef } from 'react';
import { Users, Shield, UserCheck, Search, MoreHorizontal, Mail, Calendar, Crown, ChevronDown, UserMinus } from 'lucide-react';
import { getAllUsers, updateUserRole, deactivateUser } from '../api/users';
import { formatDate } from '../utils/formatDate';
import { getInitials, getAvatarColor } from '../utils/getRoleColor';
import toast from 'react-hot-toast';

const roleMeta = {
  admin: {
    label: 'Admin',
    icon: Crown,
    gradient: 'bg-gradient-to-br from-violet-600 to-purple-500',
    bg: 'bg-violet-50 dark:bg-violet-500/10',
    text: 'text-violet-600 dark:text-violet-400',
    badge: 'bg-gradient-to-r from-violet-600 to-purple-600',
    glow: 'shadow-violet-500/30',
  },
  manager: {
    label: 'Manager',
    icon: UserCheck,
    gradient: 'bg-gradient-to-br from-sky-700 to-sky-500',
    bg: 'bg-sky-50 dark:bg-sky-500/10',
    text: 'text-sky-700 dark:text-sky-400',
    badge: 'bg-gradient-to-r from-sky-700 to-sky-600',
    glow: 'shadow-sky-600/30',
  },
  member: {
    label: 'Member',
    icon: Users,
    gradient: 'bg-gradient-to-br from-teal-700 to-teal-500',
    bg: 'bg-teal-50 dark:bg-teal-500/10',
    text: 'text-teal-700 dark:text-teal-400',
    badge: 'bg-gradient-to-r from-teal-700 to-teal-600',
    glow: 'shadow-teal-600/30',
  },
};

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [openDropdownId, setOpenDropdownId] = useState(null);
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      setOpenDropdownId(null);
    } catch (err) {
      console.error('Failed to update role');
    }
  };

  const handleDeactivate = async (userId) => {
    try {
      await deactivateUser(userId);
      setUsers(users.filter(u => u._id !== userId));
      setOpenDropdownId(null);
      toast.success('User deactivated successfully');
    } catch (err) {
      console.error('Failed to deactivate user');
      toast.error('Failed to deactivate user');
    }
  };

  useEffect(() => {
    getAllUsers()
      .then((res) => setUsers(res.data.data || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const stats = {
    total: users.length,
    admins: users.filter((u) => u.role === 'admin').length,
    managers: users.filter((u) => u.role === 'manager').length,
    members: users.filter((u) => u.role === 'member').length,
  };

  const statCards = [
    { label: 'Total Users', value: stats.total, icon: Users, gradient: 'bg-gradient-to-br from-indigo-500 to-indigo-400', glow: 'shadow-indigo-500/30' },
    { label: 'Admins', value: stats.admins, icon: Crown, gradient: 'bg-gradient-to-br from-violet-600 to-purple-500', glow: 'shadow-violet-500/30' },
    { label: 'Managers', value: stats.managers, icon: UserCheck, gradient: 'bg-gradient-to-br from-sky-700 to-sky-500', glow: 'shadow-sky-600/30' },
    { label: 'Members', value: stats.members, icon: Users, gradient: 'bg-gradient-to-br from-teal-700 to-teal-500', glow: 'shadow-teal-600/30' },
  ];

  return (
    <div className="p-0">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight m-0">
              Team Members
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 m-0">{users.length} registered users</p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {statCards.map(({ label, value, icon: Icon, gradient, glow }) => (
          <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl group">
            <div className={`w-12 h-12 rounded-xl ${gradient} flex items-center justify-center shrink-0 shadow-lg ${glow} transition-transform duration-300 group-hover:scale-110`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white leading-none m-0">{value}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 mb-4 flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        {/* Role Filter Pills */}
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['all', 'admin', 'manager', 'member'].map(r => {
            const isActive = roleFilter === r;
            let activeClass = 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600';
            
            if (isActive) {
              if (r === 'all') activeClass = 'bg-gradient-to-br from-indigo-500 to-indigo-400 text-white shadow-md shadow-indigo-500/30';
              else activeClass = `${roleMeta[r].badge} text-white shadow-md ${roleMeta[r].glow}`;
            }

            return (
              <button 
                key={r} 
                onClick={() => setRoleFilter(r)} 
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all duration-200 ${activeClass}`}
              >
                {r}
              </button>
            )
          })}
        </div>
      </div>

      {/* User Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700" />
                <div className="space-y-2">
                  <div className="w-24 h-3 bg-slate-200 dark:bg-slate-700 rounded-full" />
                  <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-16 text-center flex flex-col items-center justify-center">
          <div className="text-5xl mb-4">👥</div>
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-1">No users found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try adjusting your search or filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((u) => {
            const meta = roleMeta[u.role] || roleMeta.member;
            const RoleIcon = meta.icon;
            const initials = getInitials(u.name);

            return (
              <div key={u._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
                {/* Card Header gradient strip */}
                <div className={`h-1.5 w-full rounded-t-2xl ${meta.gradient}`} />

                <div className="p-5">
                  {/* Avatar + Name */}
                  <div className="flex items-start justify-between mb-4 relative">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full ${meta.gradient} flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg ${meta.glow} relative`}>
                        {initials}
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm m-0 leading-tight">{u.name}</p>
                        <div className={`inline-flex items-center gap-1 text-[10px] font-bold text-white ${meta.badge} px-2 py-0.5 rounded-full mt-1.5`}>
                          <RoleIcon className="w-3 h-3" />
                          {meta.label}
                        </div>
                      </div>
                    </div>
                    
                    <div ref={openDropdownId === u._id ? dropdownRef : null}>
                      <button 
                        onClick={() => setOpenDropdownId(openDropdownId === u._id ? null : u._id)}
                        className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {openDropdownId === u._id && (
                        <div className="absolute right-0 top-10 mt-1 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 py-1.5 z-10 animate-fade-in">
                          <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Change Role</p>
                          {['admin', 'manager', 'member'].map(role => (
                            role !== u.role && (
                              <button
                                key={role}
                                onClick={() => handleRoleChange(u._id, role)}
                                className="w-full text-left px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 capitalize transition-colors"
                              >
                                Make {role}
                              </button>
                            )
                          ))}
                          <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                          <button
                            onClick={() => handleDeactivate(u._id)}
                            className="w-full text-left px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            Deactivate
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-2.5 mt-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-lg ${meta.bg} flex items-center justify-center shrink-0`}>
                        <Mail className={`w-3.5 h-3.5 ${meta.text}`} />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {u.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        Joined {formatDate(u.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UsersPage;
