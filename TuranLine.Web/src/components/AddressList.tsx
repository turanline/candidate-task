"use client";

import { useState } from "react";
import { PencilIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/outline";
import { Address } from "@/types/address";
import addressService from "@/services/addressService";
import toast from "react-hot-toast";
import { AxiosError } from "axios";

interface AddressListProps {
    addresses: Address[];
    onEdit: (address: Address) => void;
    onRefresh: () => void;
}

export default function AddressList({
    addresses,
    onEdit,
    onRefresh,
}: AddressListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);

    // Search & Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRegion, setSelectedRegion] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [sortBy, setSortBy] = useState<
        "created" | "region" | "city" | "branch"
    >("created");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

    // Get unique regions and cities for filter dropdowns
    const uniqueRegions = [
        ...new Set(addresses.map((addr) => addr.region)),
    ].sort();
    const uniqueCities = [...new Set(addresses.map((addr) => addr.city))].sort();

    // Filter and sort addresses
    const filteredAndSortedAddresses = addresses
        .filter((address) => {
            const matchesSearch =
                searchTerm === "" ||
                address.region.toLowerCase().includes(searchTerm.toLowerCase()) ||
                address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                address.branchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                address.fullAddress.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesRegion =
                selectedRegion === "" || address.region === selectedRegion;
            const matchesCity = selectedCity === "" || address.city === selectedCity;

            return (
                matchesSearch &&
                matchesRegion &&
                matchesCity
            );
        })
        .sort((a, b) => {
            let comparison = 0;

            switch (sortBy) {
                case "created":
                    comparison =
                        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                    break;
                case "region":
                    comparison = a.region.localeCompare(b.region);
                    break;
                case "city":
                    comparison = a.city.localeCompare(b.city);
                    break;
                case "branch":
                    // Numeric sorting for branch numbers
                    const aNum = parseInt(a.branchNumber.replace(/\D/g, "")) || 0;
                    const bNum = parseInt(b.branchNumber.replace(/\D/g, "")) || 0;
                    comparison = aNum - bNum;
                    break;
            }

            return sortOrder === "asc" ? comparison : -comparison;
        });

    const handleDelete = async (address: Address) => {
        if (
            !confirm(
                `Are you sure you want to delete the address in ${address.city}?`
            )
        ) {
            return;
        }

        setDeletingId(address.id);
        try {
            await addressService.deleteAddress(address.id);
            toast.success("Address deleted successfully");
            onRefresh();
        } catch (error: unknown) {
            let message = "Failed to delete address";

            if (error instanceof AxiosError) {
                if (error.response?.data?.message) {
                    message = error.response.data.message;
                } else if (error.message) {
                    message = error.message;
                }
            } else if (error instanceof Error) {
                message = error.message;
            }

            toast.error(message);
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (addresses.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">
                    No addresses found. Add your first address!
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
            {/* Search & Filter Section */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                {/* Search Bar */}
                <div className="mb-4">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg
                                className="h-5 w-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search addresses..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            >
                                <svg
                                    className="h-4 w-4 text-gray-400 hover:text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                    {/* Region Filter */}
                    <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                    >
                        <option value="">All Regions</option>
                        {uniqueRegions.map((region) => (
                            <option key={region} value={region}>
                                {region}
                            </option>
                        ))}
                    </select>

                    {/* City Filter */}
                    <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                    >
                        <option value="">All Cities</option>
                        {uniqueCities.map((city) => (
                            <option key={city} value={city}>
                                {city}
                            </option>
                        ))}
                    </select>            
                   
                    {/* Sort */}
                    <div className="flex space-x-2">
                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(
                                    e.target.value as "created" | "region" | "city" | "branch"
                                )
                            }
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                        >
                            <option value="created">Sort by Date</option>
                            <option value="region">Sort by Region</option>
                            <option value="city">Sort by City</option>
                            <option value="branch">Sort by Branch</option>
                        </select>
                        <button
                            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
                        >
                            {sortOrder === "asc" ? "↑" : "↓"}
                        </button>
                    </div>
                </div>

                {/* Results Count */}
                <div className="mt-3 text-sm text-gray-600">
                    Showing {filteredAndSortedAddresses.length} of {addresses.length}{" "}
                    addresses
                    {(searchTerm ||
                        selectedRegion ||
                        selectedCity !== null) && (
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setSelectedRegion("");
                                    setSelectedCity("");
                                }}
                                className="ml-2 text-blue-600 hover:text-blue-800"
                            >
                                Clear filters
                            </button>
                        )}
                </div>
            </div>

            <ul className="divide-y divide-gray-200">
                {filteredAndSortedAddresses.map((address) => (
                    <li key={address.id} className="px-6 py-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2">
                                            <h3 className="text-lg font-medium text-gray-900">
                                                {address.region}, {address.city}
                                            </h3>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                Відд / Поштомат #{address.branchNumber}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-sm text-gray-600">
                                            {address.fullAddress}
                                        </p>
                                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                                            {address.phone && (
                                                <span className="flex items-center">
                                                    📞 {address.phone}
                                                </span>
                                            )}
                                            {address.workingHours && (
                                                <span className="flex items-center">
                                                    🕒 {address.workingHours}
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Created: {formatDate(address.createdAt)}
                                            {address.updatedAt !== address.createdAt && (
                                                <span> • Updated: {formatDate(address.updatedAt)}</span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => setSelectedAddress(address)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                                    title="View details"
                                >
                                    <EyeIcon className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => onEdit(address)}
                                    className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full"
                                    title="Edit address"
                                >
                                    <PencilIcon className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(address)}
                                    disabled={deletingId === address.id}
                                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="Delete address"
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {/* Address Details Modal */}
            {selectedAddress && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.6)",
                        backdropFilter: "blur(4px)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 9999,
                    }}
                    onClick={() => setSelectedAddress(null)}
                >
                    <div
                        style={{
                            backgroundColor: "white",
                            padding: "32px",
                            borderRadius: "16px",
                            maxWidth: "520px",
                            width: "90%",
                            maxHeight: "85vh",
                            overflow: "auto",
                            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                            border: "1px solid rgba(229, 231, 235, 0.8)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "24px",
                                paddingBottom: "16px",
                                borderBottom: "1px solid #e5e7eb",
                            }}
                        >
                            <div
                                style={{ display: "flex", alignItems: "center", gap: "8px" }}
                            >
                                <div
                                    style={{
                                        backgroundColor: "#dbeafe",
                                        padding: "8px",
                                        borderRadius: "8px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    📍
                                </div>
                                <h3
                                    style={{
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        margin: 0,
                                        color: "#1f2937",
                                    }}
                                >
                                    Address Details
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedAddress(null)}
                                style={{
                                    backgroundColor: "#f3f4f6",
                                    border: "none",
                                    borderRadius: "8px",
                                    width: "36px",
                                    height: "36px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "18px",
                                    color: "#6b7280",
                                }}
                            >
                                ×
                            </button>
                        </div>

                        {/* Content */}
                        <div style={{ display: "grid", gap: "16px" }}>
                            {/* Region & City */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        padding: "16px",
                                        backgroundColor: "#f8fafc",
                                        borderRadius: "12px",
                                        border: "1px solid #e2e8f0",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: "500",
                                            color: "#64748b",
                                            marginBottom: "4px",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.5px",
                                        }}
                                    >
                                        Region
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "15px",
                                            fontWeight: "600",
                                            color: "#1e293b",
                                        }}
                                    >
                                        {selectedAddress.region}
                                    </div>
                                </div>

                                <div
                                    style={{
                                        padding: "16px",
                                        backgroundColor: "#f8fafc",
                                        borderRadius: "12px",
                                        border: "1px solid #e2e8f0",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: "500",
                                            color: "#64748b",
                                            marginBottom: "4px",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.5px",
                                        }}
                                    >
                                        City
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "15px",
                                            fontWeight: "600",
                                            color: "#1e293b",
                                        }}
                                    >
                                        {selectedAddress.city}
                                    </div>
                                </div>
                            </div>

                            {/* Branch Number */}
                            <div
                                style={{
                                    padding: "16px",
                                    backgroundColor: "#fef7ff",
                                    borderRadius: "12px",
                                    border: "1px solid #e9d5ff",
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: "500",
                                        color: "#7c3aed",
                                        marginBottom: "4px",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.5px",
                                    }}
                                >
                                    Branch Number
                                </div>
                                <div
                                    style={{
                                        fontSize: "18px",
                                        fontWeight: "700",
                                        color: "#6b21a8",
                                    }}
                                >
                                    #{selectedAddress.branchNumber}
                                </div>
                            </div>

                            {/* Address */}
                            <div
                                style={{
                                    padding: "16px",
                                    backgroundColor: "#ffffff",
                                    borderRadius: "12px",
                                    border: "1px solid #e2e8f0",
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: "500",
                                        color: "#64748b",
                                        marginBottom: "8px",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.5px",
                                    }}
                                >
                                    Address
                                </div>
                                <div
                                    style={{
                                        fontSize: "15px",
                                        lineHeight: "1.5",
                                        color: "#1e293b",
                                    }}
                                >
                                    {selectedAddress.fullAddress}
                                </div>
                            </div>

                            {/* Phone & Working Hours */}
                            {(selectedAddress.phone || selectedAddress.workingHours) && (
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            selectedAddress.phone && selectedAddress.workingHours
                                                ? "1fr 1fr"
                                                : "1fr",
                                        gap: "16px",
                                    }}
                                >
                                    {selectedAddress.phone && (
                                        <div
                                            style={{
                                                padding: "16px",
                                                backgroundColor: "#f0f9ff",
                                                borderRadius: "12px",
                                                border: "1px solid #bae6fd",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    fontWeight: "500",
                                                    color: "#0369a1",
                                                    marginBottom: "4px",
                                                    textTransform: "uppercase",
                                                    letterSpacing: "0.5px",
                                                }}
                                            >
                                                📞 Phone
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: "15px",
                                                    fontWeight: "500",
                                                    color: "#0c4a6e",
                                                }}
                                            >
                                                {selectedAddress.phone}
                                            </div>
                                        </div>
                                    )}

                                    {selectedAddress.workingHours && (
                                        <div
                                            style={{
                                                padding: "16px",
                                                backgroundColor: "#f0fdf4",
                                                borderRadius: "12px",
                                                border: "1px solid #bbf7d0",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    fontWeight: "500",
                                                    color: "#166534",
                                                    marginBottom: "4px",
                                                    textTransform: "uppercase",
                                                    letterSpacing: "0.5px",
                                                }}
                                            >
                                                🕒 Working Hours
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: "15px",
                                                    fontWeight: "500",
                                                    color: "#14532d",
                                                }}
                                            >
                                                {selectedAddress.workingHours}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Timestamps */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "16px",
                                    marginTop: "8px",
                                }}
                            >
                                <div
                                    style={{
                                        padding: "12px",
                                        backgroundColor: "#fafafa",
                                        borderRadius: "8px",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: "500",
                                            color: "#71717a",
                                            marginBottom: "2px",
                                        }}
                                    >
                                        Created
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "13px",
                                            color: "#3f3f46",
                                        }}
                                    >
                                        {formatDate(selectedAddress.createdAt)}
                                    </div>
                                </div>

                                <div
                                    style={{
                                        padding: "12px",
                                        backgroundColor: "#fafafa",
                                        borderRadius: "8px",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: "500",
                                            color: "#71717a",
                                            marginBottom: "2px",
                                        }}
                                    >
                                        Last Updated
                                    </div>
                                    <div
                                        style={{
                                            fontSize: "13px",
                                            color: "#3f3f46",
                                        }}
                                    >
                                        {formatDate(selectedAddress.updatedAt)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: "12px",
                                marginTop: "32px",
                                paddingTop: "20px",
                                borderTop: "1px solid #e5e7eb",
                            }}
                        >
                            <button
                                onClick={() => setSelectedAddress(null)}
                                style={{
                                    backgroundColor: "#3b82f6",
                                    color: "white",
                                    border: "none",
                                    padding: "12px 24px",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontWeight: "500",
                                    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                                    transition: "all 0.2s",
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
