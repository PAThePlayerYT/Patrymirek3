import React, { useEffect, useState } from 'react';
import { getAllUsers, updateUserRole } from '../api/admin';
import { User, UserRole } from '../api/types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== UserRole.ADMIN) {
      setError('You do not have administrative privileges.');
      setLoading(false);
      return;
    }

    const fetchUsers = async () => {
      try {
        const fetchedUsers = await getAllUsers();
        setUsers(fetchedUsers);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch users.');
        toast.error(err.response?.data?.message || 'Failed to fetch users.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      const updatedUser = await updateUserRole(userId, newRole);
      setUsers(prevUsers =>
        prevUsers.map(u => (u.id === userId ? { ...u, role: updatedUser.role } : u))
      );
      toast.success(`User ${updatedUser.email}'s role updated to ${updatedUser.role}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update user role.');
    }
  };

  if (loading) {
    return <div className="text-center text-gray-700">Loading admin data...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>;
  }

  if (user?.role !== UserRole.ADMIN) {
    return <div className="text-center text-red-500">Access Denied: You must be an administrator to view this page.</div>;
  }

  return (
    <div className="container mx-auto p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Admin Panel - User Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-left text-gray-600">ID</th>
              <th className="py-2 px-4 border-b text-left text-gray-600">Email</th>
              <th className="py-2 px-4 border-b text-left text-gray-600">Name</th>
              <th className="py-2 px-4 border-b text-left text-gray-600">Role</th>
              <th className="py-2 px-4 border-b text-left text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b text-gray-700 text-sm break-all">{u.id}</td>
                <td className="py-2 px-4 border-b text-gray-700 text-sm">{u.email}</td>
                <td className="py-2 px-4 border-b text-gray-700 text-sm">{u.name || 'N/A'}</td>
                <td className="py-2 px-4 border-b text-gray-700 text-sm">{u.role}</td>
                <td className="py-2 px-4 border-b">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                    className="border rounded py-1 px-2 text-sm bg-white text-gray-800 focus:ring-blue-500 focus:border-blue-500"
                    disabled={u.id === user?.id} // Prevent admin from changing their own role via UI
                  >
                    {Object.values(UserRole).map(roleOption => (
                      <option key={roleOption} value={roleOption}>
                        {roleOption}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;
