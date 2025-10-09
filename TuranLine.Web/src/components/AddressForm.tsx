"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Fragment } from "react";
import toast from "react-hot-toast";
import { Address, AddressCreateDto, AddressUpdateDto } from "@/types/address";
import addressService from "@/services/addressService";
import { AxiosError } from "axios";

interface AddressFormProps {
    address?: Address | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AddressForm({
    address,
    isOpen,
    onClose,
    onSuccess,
}: AddressFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<AddressCreateDto>({
        region: "",
        city: "",
        branchNumber: "",
        fullAddress: "",
        phone: "",
        workingHours: "",
    });

    // Update form data when address prop changes
    useEffect(() => {
        if (address) {
            setFormData({
                region: address.region || "",
                city: address.city || "",
                branchNumber: address.branchNumber || "",
                fullAddress: address.fullAddress || "",
                phone: address.phone || "",
                workingHours: address.workingHours || "",
            });
        } else {
            // Reset form for new address
            setFormData({
                region: "",
                city: "",
                branchNumber: "",
                fullAddress: "",
                phone: "",
                workingHours: "",
            });
        }
    }, [address]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        debugger;
        try {
            if (address) {
                // Update existing address
                await addressService.updateAddress(
                    address.id,
                    formData as AddressUpdateDto
                );
                toast.success("Address updated successfully");
            } else {
                // Create new address
                await addressService.createAddress(formData);
                toast.success("Address created successfully");
            }

            onSuccess();
            onClose();
        } catch (error: unknown) {
            let message = "An unexpected error occurred";

            if (error instanceof AxiosError) {
                // Backend'den gelen error mesajını al
                if (error.response?.data?.error) {
                    message = error.response.data.error;
                } else if (error.message) {
                    message = error.message;
                }
            } else if (error instanceof Error) {
                message = error.message;
            }

            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <DialogTitle
                                        as="h3"
                                        className="text-lg font-medium leading-6 text-gray-900"
                                    >
                                        {address ? "Edit Address" : "Add New Address"}
                                    </DialogTitle>
                                    <button
                                        type="button"
                                        className="text-gray-400 hover:text-gray-600"
                                        onClick={onClose}
                                    >
                                        <XMarkIcon className="h-6 w-6" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="region"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Region *
                                        </label>
                                        <input
                                            type="text"
                                            id="region"
                                            name="region"
                                            required
                                            value={formData.region}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="city"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            id="city"
                                            name="city"
                                            color="inherit"
                                            required
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="branchNumber"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Branch Number *
                                        </label>
                                        <input
                                            type="text"
                                            id="branchNumber"
                                            name="branchNumber"
                                            required
                                            value={formData.branchNumber}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="fullAddress"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Full Address *
                                        </label>
                                        <textarea
                                            id="fullAddress"
                                            name="fullAddress"
                                            required
                                            rows={3}
                                            value={formData.fullAddress}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            pattern="^\+?[0-9\s\-()]+$"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="workingHours"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Working Hours
                                        </label>
                                        <input
                                            type="text"
                                            id="workingHours"
                                            name="workingHours"
                                            value={formData.workingHours}
                                            onChange={handleChange}
                                            placeholder="e.g., пн-ср 08:00-15:00, сб-нд 10:00-12:00"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                                        />
                                    </div>

                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? "Saving..." : address ? "Update" : "Create"}
                                        </button>
                                    </div>
                                </form>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
