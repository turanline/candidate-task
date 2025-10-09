export interface Address {
  id: string;
  region: string;
  city: string;
  branchNumber: string;
  fullAddress: string;
  phone?: string;
  workingHours?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddressCreateDto {
  region: string;
  city: string;
  branchNumber: string;
  fullAddress: string;
  phone?: string;
  workingHours?: string;
}

export type AddressUpdateDto = AddressCreateDto;

export interface BulkImportDto {
  text?: string;
  lines?: string[];
}

export interface ImportResultDto {
  success: boolean;
  errorMessage?: string;
  createdAddress?: Address;
  lineNumber: number;
  lineContent?: string;
}