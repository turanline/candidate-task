"use client";

import { useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import { Fragment } from "react";
import toast from "react-hot-toast";
import { ImportResultDto } from "@/types/address";
import addressService from "@/services/addressService";
import { AxiosError } from "axios";

interface BulkImportProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function BulkImport({
    isOpen,
    onClose,
    onSuccess,
}: BulkImportProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [importText, setImportText] = useState("");
    const [results, setResults] = useState<ImportResultDto[]>([]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!importText.trim()) {
            toast.error("Please enter text to import");
            return;
        }

        setIsLoading(true);
        setResults([]);

        try {
            const importResults = await addressService.importAddresses({
                text: importText,
            });

            setResults(importResults);

            const successCount = importResults.filter((r) => r.success).length;
            const errorCount = importResults.filter((r) => !r.success).length;

            if (errorCount === 0) {
                toast.success(`Successfully imported ${successCount} addresses`);
                onSuccess();
            } else {
                toast(`Imported ${successCount} addresses, ${errorCount} failed`, {
                    icon: "⚠️",
                });
            }
        } catch (error: unknown) {
            let message = "Import failed";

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
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setImportText("");
        setResults([]);
        onClose();
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={handleClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <Dialog.Title
                                        as="h3"
                                        className="text-lg font-medium leading-6 text-gray-900"
                                    >
                                        <div className="flex items-center">
                                            <DocumentArrowUpIcon className="h-6 w-6 mr-2" />
                                            Bulk Import Addresses
                                        </div>
                                    </Dialog.Title>
                                    <button
                                        type="button"
                                        className="text-gray-400 hover:text-gray-600"
                                        onClick={handleClose}
                                    >
                                        <XMarkIcon className="h-6 w-6" />
                                    </button>
                                </div>

                                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                                    <p className="text-sm text-blue-700">
                                        <strong>Format:</strong> Region, City, Branch Info: Full
                                        Address, Phone, Working Hours
                                    </p>
                                    <p className="text-xs text-blue-600 mt-1">
                                        Example: Запорізька обл., Запоріжжя, Відділення №16: просп.
                                        Леніна, 84, +380974805040, пн-ср 08:00-15:00
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="importText"
                                            className="block text-sm font-medium text-gray-700 mb-1"
                                        >
                                            Import Text (one address per line)
                                        </label>
                                        <textarea
                                            id="importText"
                                            value={importText}
                                            onChange={(e) => setImportText(e.target.value)}
                                            rows={10}
                                            placeholder="Paste your address data here, one address per line..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            onClick={handleClose}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading || !importText.trim()}
                                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? "Importing..." : "Import Addresses"}
                                        </button>
                                    </div>
                                </form>

                                {results.length > 0 && (
                                    <div className="mt-6">
                                        <h4 className="text-sm font-medium text-gray-900 mb-3">
                                            Import Results
                                        </h4>
                                        <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                                            {results.map((result, index) => (
                                                <div
                                                    key={index}
                                                    className={`p-3 border-b border-gray-100 last:border-b-0 ${result.success ? "bg-green-50" : "bg-red-50"
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <span className="text-xs text-gray-600">
                                                            Line {result.lineNumber}
                                                        </span>
                                                        <span
                                                            className={`text-xs px-2 py-1 rounded ${result.success
                                                                    ? "bg-green-100 text-green-800"
                                                                    : "bg-red-100 text-red-800"
                                                                }`}
                                                        >
                                                            {result.success ? "Success" : "Failed"}
                                                        </span>
                                                    </div>
                                                    {result.errorMessage && (
                                                        <p className="text-sm text-red-600 mt-1">
                                                            {result.errorMessage}
                                                        </p>
                                                    )}
                                                    {result.createdAddress && (
                                                        <p className="text-sm text-green-700 mt-1">
                                                            Created: {result.createdAddress.region},{" "}
                                                            {result.createdAddress.city} - Branch{" "}
                                                            {result.createdAddress.branchNumber}
                                                        </p>
                                                    )}
                                                    <p className="text-xs text-gray-500 mt-1 truncate">
                                                        {result.lineContent}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
