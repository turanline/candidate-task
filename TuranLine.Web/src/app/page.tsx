"use client";

import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { PlusIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import Layout from "@/components/Layout";
import AddressList from "@/components/AddressList";
import AddressForm from "@/components/AddressForm";
import BulkImport from "@/components/BulkImport";
import { Address } from "@/types/address";
import addressService from "@/services/addressService";
import toast from "react-hot-toast";

export default function Home() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const loadAddresses = async () => {
    try {
      setLoading(true);
      const data = await addressService.getAddresses(1, 20);
      setAddresses(data);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load addresses";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAddAddress = () => {
    setEditingAddress(null);
    setIsFormOpen(true);
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingAddress(null);
  };

  const handleFormSuccess = () => {
    loadAddresses();
  };

  const handleBulkImportSuccess = () => {
    loadAddresses();
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Addresses</h2>
            <p className="text-gray-600">Manage your address database</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setIsBulkImportOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <DocumentArrowUpIcon className="h-4 w-4 mr-2" />
              Bulk Import
            </button>
            <button
              onClick={handleAddAddress}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Address
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl font-bold text-blue-600">
                  {addresses.length}
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <div className="text-sm font-medium text-gray-500 truncate">
                  Total Addresses
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Address List */}
        <AddressList
          addresses={addresses}
          onEdit={handleEditAddress}
          onRefresh={loadAddresses}
        />

        {/* Modals */}
        <AddressForm
          address={editingAddress}
          isOpen={isFormOpen}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />

        <BulkImport
          isOpen={isBulkImportOpen}
          onClose={() => setIsBulkImportOpen(false)}
          onSuccess={handleBulkImportSuccess}
        />
      </div>
    </Layout>
  );
}
