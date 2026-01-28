"use client";

interface MembersFiltersProps {
  searchTerm: string;
  roleFilter: string;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
}

export function MembersFilters({
  searchTerm,
  roleFilter,
  onSearchChange,
  onRoleFilterChange,
}: MembersFiltersProps) {
  return (
    <div className="mb-6 bg-white p-4 rounded-lg shadow">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="search"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Buscar
          </label>
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label
            htmlFor="roleFilter"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Filter by role
          </label>
          <select
            id="roleFilter"
            value={roleFilter}
            onChange={(e) => onRoleFilterChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All roles</option>
            <option value="org_admin">Organization Admin</option>
            <option value="warehouse_manager">Warehouse Manager</option>
          </select>
        </div>
      </div>
    </div>
  );
}
