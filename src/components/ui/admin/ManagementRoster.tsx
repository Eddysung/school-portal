'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = '@admin_v1_data';

export interface ManagementRecord {
  managementId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'principal' | 'vice-principal' | 'admin' | 'accountant' | string;
  joinedDate: string;
  status: 'active' | 'suspended' | 'inactive' | string;
}

export default function ManagementRoster() {
  const router = useRouter();
  const [managements, setManagements] = useState<ManagementRecord[]>([]);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Load existing users from localStorage on component mount
  useEffect(() => {
    const storedManagements = localStorage.getItem(STORAGE_KEY);
    if (storedManagements) {
      try {
        const parsed: ManagementRecord[] = JSON.parse(storedManagements);
        setManagements(parsed);
      } catch (error) {
        console.error('Failed to parse management records:', error);
      }
    }
  }, []);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedManagements: ManagementRecord[]) => {
    setManagements(updatedManagements);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedManagements));
  };

  // Filter Handler Processing Matrix
  const filteredManagements = managements.filter((management) => {
    const matchesSearch =
      `${management.firstName} ${management.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      management.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      management.managementId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept =
      selectedDept === 'All' || management.role === selectedDept;
    const matchesStatus =
      selectedStatus === 'All' || management.status === selectedStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      const updatedList = managements.filter(
        (management) => management.managementId !== id
      );
      saveToStorage(updatedList);
      setActiveMenuId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Registry Core
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Management
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Management Roster Directory
          </h1>
        </div>

        <div className="flex flex-row">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer mr-2"
          >
            <Image
              src="/images/download.png"
              alt="Download icon"
              width={32}
              height={32}
              className="w-8 h-8"
            />
            Export Directory Data
          </button>

          <Link
            href="/admin/admin-form"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Image
              src="/images/user-add.png"
              alt="Add user icon"
              width={32}
              height={32}
              className="w-8 h-8"
            />
            Create Admin
          </Link>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Field Layout */}
        <div className="relative w-full md:w-80">
          <Image
            src="/images/search.png"
            alt="Search icon"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search name, email, or management ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Dynamic Select Matrix Filters */}
        <div className="flex items-center justify-end gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Image
                src="/images/filter.png"
                alt="Filter icon"
                width={24}
                height={24}
                className="w-6 h-6"
              />
              Grade:
            </span>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Dept</option>
              <option value="principal">Principal</option>
              <option value="vice-principal">Vice Principal</option>
              <option value="admin">Admin</option>
              <option value="accountant">Accountant</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Image
                src="/images/slider-horizontal.png"
                alt="Status filter icon"
                width={24}
                height={24}
                className="w-6 h-6"
              />
              Status:
            </span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* CORE SPREADSHEET TABLE GRID CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-auto w-full h-full">
          <table className="w-full h-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/40">
                <th className="py-3.5 pl-4">Full Name</th>
                <th className="py-3.5">Department</th>
                <th className="py-3.5">Academic Email</th>
                <th className="py-3.5">Start Date</th>
                <th className="py-3.5">Status</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {filteredManagements.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      src="/images/user.png"
                      alt="Empty user icon"
                      width={56}
                      height={56}
                      className="w-14 h-14 mx-auto text-slate-300 mb-2"
                    />
                    No registered management matching active layout criteria
                    parameters found.
                  </td>
                </tr>
              ) : (
                filteredManagements.map((management) => (
                  <tr
                    key={management.managementId}
                    className="hover:bg-slate-50/40 transition"
                  >
                    {/* Identity Card Layout */}
                    <td className="py-3 pl-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px] shrink-0">
                        {management.firstName.charAt(0)}
                        {management.lastName.charAt(0)}
                      </div>
                      <span className="truncate">
                        {management.firstName} {management.lastName}
                      </span>
                    </td>

                    {/* System ID / Department */}
                    <td className="py-3 font-mono font-bold text-slate-500 capitalize">
                      {management.role}
                    </td>

                    {/* Academic Email */}
                    <td className="py-3 text-slate-600 font-normal">
                      {management.email}
                    </td>

                    {/* Enrollment Date */}
                    <td className="py-3 text-slate-400 font-normal">
                      {management.joinedDate}
                    </td>

                    {/* Multi-state Status Badge */}
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                          management.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : management.status === 'suspended'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            management.status === 'active'
                              ? 'bg-emerald-500'
                              : management.status === 'suspended'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        {management.status}
                      </span>
                    </td>

                    {/* Action Options Dropdown */}
                    <td className="py-3 text-center pr-4 relative">
                      <button
                        type="button"
                        aria-label="More options"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === management.managementId
                              ? null
                              : management.managementId
                          )
                        }
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                      >
                        <Image
                          src="/images/more-vertical.png"
                          alt="More actions"
                          width={32}
                          height={32}
                          className="w-8 h-8"
                        />
                      </button>

                      {/* Floating Action Menu Drawer */}
                      {activeMenuId === management.managementId && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-6 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-36 text-left z-20 animate-fade-in">
                            <button
                              type="button"
                              onClick={() => {
                                router.push(
                                  `/admin/admin-detail/${management.managementId}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/eye.png"
                                alt="View profile"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                              />
                              View Profile
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                router.push(
                                  `/admin/admin-form?editId=${management.managementId}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/type-code.png"
                                alt="Modify fields"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                              />
                              Modify Fields
                            </button>

                            <hr className="border-slate-100 my-1" />

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(management.managementId)
                              }
                              className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-1.5 font-bold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/trash.png"
                                alt="Delete log"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                              />
                              Delete Log
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION GRID FOOTER */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing{' '}
            <strong className="text-slate-800">
              {filteredManagements.length}
            </strong>{' '}
            of{' '}
            <strong className="text-slate-800">{managements.length}</strong>{' '}
            registered Management
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/back.png"
                alt="Previous"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </button>

            <button
              type="button"
              aria-label="Next page"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/forward.png"
                alt="Next"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
