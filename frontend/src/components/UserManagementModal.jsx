import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  UserPlus,
  Users,
  Search,
  ShieldBan,
  ShieldCheck,
  KeyRound,
  Trash2,
  RefreshCw,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import {
  getUsers,
  createUser,
  updateUser,
  toggleBlockUser,
  deleteUser
} from '../services/api';
import { formatDateDisplay } from '../utils/formatters';

const UserManagementModal = ({ isOpen, onClose, currentUser, onNotify }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Create form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [isCreating, setIsCreating] = useState(false);

  // Per-row action state
  const [resetPasswordId, setResetPasswordId] = useState(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [busyUserId, setBusyUserId] = useState(null);

  const loadUsers = useCallback(async (searchText = search) => {
    setIsLoading(true);
    try {
      const res = await getUsers(searchText);
      setUsers(res.data || []);
    } catch (err) {
      onNotify?.('error', 'User Load Failed', err.message || 'Could not load users.');
    } finally {
      setIsLoading(false);
    }
  }, [search, onNotify]);

  useEffect(() => {
    if (isOpen) {
      loadUsers(search);
    }
  }, [isOpen, search, loadUsers]);

  if (!isOpen) return null;

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !password) {
      onNotify?.('error', 'Missing Fields', 'Full name, username, and password are required.');
      return;
    }

    setIsCreating(true);
    try {
      const res = await createUser({
        name: name.trim(),
        username: username.trim().toLowerCase(),
        password,
        role
      });
      onNotify?.('success', 'User Added', res.message || 'User created successfully.');
      setName('');
      setUsername('');
      setPassword('');
      setRole('user');
      loadUsers(search);
    } catch (err) {
      onNotify?.('error', 'Create User Failed', err.message || 'Could not create user.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleBlock = async (user) => {
    setBusyUserId(user._id);
    try {
      const res = await toggleBlockUser(user._id, !user.isBlocked);
      onNotify?.('success', user.isBlocked ? 'User Unblocked' : 'User Blocked', res.message);
      loadUsers(search);
    } catch (err) {
      onNotify?.('error', 'Action Failed', err.message || 'Could not update user status.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleResetPassword = async (user) => {
    if (!newPasswordValue || newPasswordValue.length < 6) {
      onNotify?.('error', 'Invalid Password', 'New password must be at least 6 characters.');
      return;
    }

    setBusyUserId(user._id);
    try {
      await updateUser(user._id, { password: newPasswordValue });
      onNotify?.('success', 'Password Reset', `Password updated for @${user.username}.`);
      setResetPasswordId(null);
      setNewPasswordValue('');
    } catch (err) {
      onNotify?.('error', 'Reset Failed', err.message || 'Could not reset password.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (user) => {
    setBusyUserId(user._id);
    try {
      const res = await deleteUser(user._id);
      onNotify?.('success', 'User Deleted', res.message || `User @${user.username} deleted.`);
      setDeleteConfirmId(null);
      loadUsers(search);
    } catch (err) {
      onNotify?.('error', 'Delete Failed', err.message || 'Could not delete user.');
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 no-print">
      <div className="bg-white dark:bg-[#111827] border border-[#E5E5E5] dark:border-[#1F2937] rounded-2xl shadow-xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E5E5] dark:border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#F8F9FA] dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151]">
              <Users className="w-5 h-5 text-[#222222] dark:text-white" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#222222] dark:text-white">
                User Management (Superadmin)
              </h3>
              <p className="text-xs text-[#666666] dark:text-[#9CA3AF]">
                Add staff logins, block or unblock access, reset passwords, or remove accounts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadUsers(search)}
              className="p-2 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-[#E5E5E5] dark:border-[#374151]"
              title="Refresh users"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white border border-[#E5E5E5] dark:border-[#374151]"
              aria-label="Close user management"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Add User Form */}
          <form
            onSubmit={handleCreateUser}
            className="bg-[#F8F9FA] dark:bg-[#0F172A] border border-[#E5E5E5] dark:border-[#1F2937] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
              <UserPlus className="w-4 h-4" />
              <span>Add New User</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username *"
                className="px-3 py-2 text-xs sm:text-sm font-mono rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6) *"
                className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
              >
                <option value="user">Staff User</option>
                <option value="superadmin">Superadmin</option>
              </select>
              <button
                type="submit"
                disabled={isCreating}
                className="px-4 py-2 rounded-lg bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{isCreating ? 'Adding...' : 'Add User'}</span>
              </button>
            </div>
          </form>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or username..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#1F2937] text-[#222222] dark:text-white placeholder-[#666666] dark:placeholder-[#9CA3AF] focus:outline-none focus:border-[#222222] dark:focus:border-[#9CA3AF]"
            />
          </div>

          {/* Users List */}
          <div className="space-y-2.5">
            {isLoading && users.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#666666] dark:text-[#9CA3AF]">
                Loading users...
              </div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-[#E5E5E5] dark:border-[#374151] rounded-xl text-xs text-[#666666] dark:text-[#9CA3AF]">
                No users found.
              </div>
            ) : (
              users.map((u) => {
                const isSelf = currentUser?._id === u._id;
                const isBusy = busyUserId === u._id;

                return (
                  <div
                    key={u._id}
                    className={`border rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      u.isBlocked
                        ? 'bg-red-50/40 dark:bg-red-950/20 border-red-200 dark:border-red-900/60'
                        : 'bg-white dark:bg-[#0F172A] border-[#E5E5E5] dark:border-[#1F2937]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#222222] dark:text-white">
                          {u.name}
                        </span>
                        <span className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF]">
                          @{u.username}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            u.role === 'superadmin'
                              ? 'bg-[#111827] dark:bg-white text-white dark:text-[#111827] border-[#111827] dark:border-white'
                              : 'bg-[#F8F9FA] dark:bg-[#1F2937] text-[#222222] dark:text-[#F3F4F6] border-[#E5E5E5] dark:border-[#374151]'
                          }`}
                        >
                          {u.role}
                        </span>
                        {u.isBlocked ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 inline-flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" />
                            Blocked
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            Active
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[10px] font-semibold text-[#666666] dark:text-[#9CA3AF]">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#666666] dark:text-[#9CA3AF]">
                        Created: {formatDateDisplay(u.createdAt)} • Last login:{' '}
                        {u.lastLoginAt ? formatDateDisplay(u.lastLoginAt) : 'Never'}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {/* Reset Password inline */}
                      {resetPasswordId === u._id ? (
                        <div className="flex items-center gap-1 bg-[#F8F9FA] dark:bg-[#1F2937] p-1 rounded-lg border border-[#E5E5E5] dark:border-[#374151]">
                          <input
                            type="password"
                            value={newPasswordValue}
                            onChange={(e) => setNewPasswordValue(e.target.value)}
                            placeholder="New pass (6+)"
                            className="w-28 px-2 py-1 text-xs rounded border border-[#E5E5E5] dark:border-[#374151] bg-white dark:bg-[#111827] text-[#222222] dark:text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleResetPassword(u)}
                            className="px-2 py-1 rounded bg-[#111827] dark:bg-white text-white dark:text-[#111827] text-[11px] font-bold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetPasswordId(null);
                              setNewPasswordValue('');
                            }}
                            className="px-2 py-1 rounded text-[11px] text-[#666666] dark:text-[#9CA3AF]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setResetPasswordId(u._id);
                            setNewPasswordValue('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] border border-[#E5E5E5] dark:border-[#374151] text-xs font-semibold inline-flex items-center gap-1"
                          title="Reset password"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Reset Pass</span>
                        </button>
                      )}

                      {!isSelf && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleBlock(u)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 transition-colors ${
                              u.isBlocked
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            }`}
                            title={u.isBlocked ? 'Unblock user login' : 'Block user login'}
                          >
                            {u.isBlocked ? (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Unblock</span>
                              </>
                            ) : (
                              <>
                                <ShieldBan className="w-3.5 h-3.5" />
                                <span>Block</span>
                              </>
                            )}
                          </button>

                          {deleteConfirmId === u._id ? (
                            <div className="flex items-center gap-1 bg-[#F8F9FA] dark:bg-[#1F2937] p-1 rounded-lg border border-[#E5E5E5] dark:border-[#374151]">
                              <span className="text-[10px] text-[#D94343] font-bold px-1">Delete?</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteUser(u)}
                                className="px-1.5 py-0.5 bg-white dark:bg-[#111827] text-[#D94343] border border-[#D94343] text-[10px] font-bold rounded"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-1.5 py-0.5 bg-white dark:bg-[#111827] text-[#666666] dark:text-[#9CA3AF] border border-[#E5E5E5] dark:border-[#374151] text-[10px] rounded"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(u._id)}
                              className="p-1.5 rounded-lg hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#666666] dark:text-[#9CA3AF] hover:text-[#D94343] border border-transparent hover:border-[#E5E5E5] dark:hover:border-[#374151]"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#F8F9FA] dark:bg-[#0F172A] border-t border-[#E5E5E5] dark:border-[#1F2937] text-xs text-[#666666] dark:text-[#9CA3AF] flex items-center justify-between">
          <span>Total users: {users.length}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white dark:bg-[#1F2937] border border-[#E5E5E5] dark:border-[#374151] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] text-[#222222] dark:text-[#F3F4F6] font-semibold text-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default UserManagementModal;
