using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TuranLine.Business.Interfaces;
using TuranLine.DataAccess.UnitOfWork;
using TuranLine.DTO;
using TuranLine.Entity;
using Microsoft.EntityFrameworkCore;

namespace TuranLine.Business.Services
{
    public class AddressService : IAddressService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IAddressParsingService _addressParsingService;
        private readonly IMapper _mapper;

        public AddressService(IUnitOfWork unitOfWork, IAddressParsingService addressParsingService, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _addressParsingService = addressParsingService;
            _mapper = mapper;
        }

        public async Task<List<Address>> GetAddressesAsync(int page = 1, int pageSize = 10)
        {
            if (page < 1) page = 1;
            if (pageSize < 1 || pageSize > 100) pageSize = 10;

            return await _unitOfWork.Addresses.GetAllAsync(page, pageSize);
        }

        public async Task<Address> CreateAddressAsync(AddressCreateDTO addressCreateDTO)
        {
            var exists = await _unitOfWork.Addresses
                .ExistsAsync(
                addressCreateDTO.Region,
                addressCreateDTO.City,
                addressCreateDTO.BranchNumber);

            if (exists)
            {
                throw new InvalidOperationException("An address with the same region, city, and branch number already exists.");
            }

            var address = _mapper.Map<Address>(addressCreateDTO);

            var createdAddress = await _unitOfWork.Addresses.AddAsync(address);
            await _unitOfWork.SaveChangesAsync();

            return createdAddress;
        }

        public async Task DeleteAddressAsync(Guid id)
        {
            // FIX: await the async call properly
            var address = await _unitOfWork.Addresses.GetByIdAsync(id);

            if (address == null)
            {
                throw new KeyNotFoundException("Address not found.");
            }

            await _unitOfWork.Addresses.RemoveAsync(id);
            await _unitOfWork.SaveChangesAsync();
        }

        public async Task<Address?> GetAddressByIdAsync(Guid id)
        {
            return await _unitOfWork.Addresses.GetByIdAsync(id);
        }

        public async Task<List<ImportResultDto>> ImportAddressesAsync(BulkImportDto bulkImportDto)
        {
            var results = new List<ImportResultDto>();
            var lines = new List<string>();

            if (!string.IsNullOrEmpty(bulkImportDto.Text))
            {
                lines = bulkImportDto.Text.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries).ToList();
            }
            else if (bulkImportDto.Lines != null && bulkImportDto.Lines.Length > 0)
            {
                lines = bulkImportDto.Lines.ToList();
            }

            if (lines.Count == 0)
            {
                throw new ArgumentException("No data provided for import.");
            }

            // FIX: Use execution strategy for retry policy compatibility
            var strategy = _unitOfWork.GetExecutionStrategy();
            
            return await strategy.ExecuteAsync(async () =>
            {
                await _unitOfWork.BeginTransactionAsync();

                try
                {
                    for (int i = 0; i < lines.Count; i++)
                    {
                        var line = lines[i].Trim();
                        var result = new ImportResultDto
                        {
                            LineNumber = i + 1,
                            LineContent = line
                        };

                        try
                        {
                            var addressDto = _addressParsingService.ParseAddressLine(line);
                            if (addressDto == null)
                            {
                                result.Success = false;
                                result.ErrorMessage = "Could not parse address from line";
                            }
                            else
                            {
                                // Check if address already exists
                                var exists = await _unitOfWork.Addresses.ExistsAsync(
                                    addressDto.Region,
                                    addressDto.City,
                                    addressDto.BranchNumber);

                                if (exists)
                                {
                                    result.Success = false;
                                    result.ErrorMessage = "Address with same region, city, and branch number already exists";
                                }
                                else
                                {
                                    var address = _mapper.Map<Address>(addressDto);

                                    var createdAddress = await _unitOfWork.Addresses.AddAsync(address);
                                    result.Success = true;
                                    result.CreatedAddress = _mapper.Map<AddressListDTO>(createdAddress);
                                }
                            }
                        }
                        catch (Exception ex)
                        {
                            result.Success = false;
                            result.ErrorMessage = ex.Message;
                        }

                        results.Add(result);
                    }

                    await _unitOfWork.SaveChangesAsync();
                    await _unitOfWork.CommitTransactionAsync();
                    
                    return results;
                }
                catch (Exception)
                {
                    await _unitOfWork.RollbackTransactionAsync();
                    throw;
                }
            });
        }

        public async Task<Address> UpdateAddressAsync(Guid id, AddressUpdateDTO addressUpdateDTO)
        {
            var existingAddress = await _unitOfWork.Addresses.GetByIdAsync(id);

            if (existingAddress == null)
            {
                throw new KeyNotFoundException("Address not found.");
            }

            var exists = await _unitOfWork.Addresses
                .ExistsAsync(
                addressUpdateDTO.Region,
                addressUpdateDTO.City,
                addressUpdateDTO.BranchNumber,
                id);

            if (exists)
            {
                throw new InvalidOperationException("An address with the same region, city, and branch number already exists.");
            }

            _mapper.Map(addressUpdateDTO, existingAddress);

            var updatedAddress = await _unitOfWork.Addresses.UpdateAsync(existingAddress);
            await _unitOfWork.SaveChangesAsync();

            return updatedAddress;
        }
    }
}
