using Microsoft.AspNetCore.Mvc;
using TuranLine.Business.Interfaces;
using TuranLine.DTO;
using TuranLine.Entity;

namespace TuranLine.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AddressesController : ControllerBase
    {
        private readonly IAddressService _addressService;
        private readonly ILogger<AddressesController> _logger;

        public AddressesController(IAddressService addressService, ILogger<AddressesController> logger)
        {
            _addressService = addressService;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Address>>> GetAddresses([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                _logger.LogInformation("Getting addresses - Page: {Page}, PageSize: {PageSize}", page, pageSize);
                var addresses = await _addressService.GetAddressesAsync(page, pageSize);
                return Ok(addresses);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while fetching addresses");
                return StatusCode(500, new { message = "An error occurred while fetching addresses", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Address>> GetAddress(Guid id)
        {
            try
            {
                _logger.LogInformation("Getting address with ID: {Id}", id);
                var address = await _addressService.GetAddressByIdAsync(id);
                if (address == null)
                {
                    _logger.LogWarning("Address not found with ID: {Id}", id);
                    return NotFound(new { message = "Address not found" });
                }
                return Ok(address);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while fetching address with ID: {Id}", id);
                return StatusCode(500, new { message = "An error occurred while fetching the address", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult<Address>> CreateAddress(AddressCreateDTO createAddressDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                _logger.LogInformation("Creating address for region: {Region}, city: {City}", 
                    createAddressDto.Region, createAddressDto.City);
                    
                var address = await _addressService.CreateAddressAsync(createAddressDto);
                return CreatedAtAction(nameof(GetAddress), new { id = address.Id }, address);
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "Invalid argument while creating address");
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while creating address");
                return StatusCode(500, new { message = "An error occurred while creating the address", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Address>> UpdateAddress(Guid id, AddressUpdateDTO updateAddressDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                _logger.LogInformation("Updating address with ID: {Id}", id);
                var address = await _addressService.UpdateAddressAsync(id, updateAddressDto);
                if (address == null)
                {
                    _logger.LogWarning("Address not found for update with ID: {Id}", id);
                    return NotFound(new { message = "Address not found" });
                }

                return Ok(address);
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "Invalid argument while updating address with ID: {Id}", id);
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while updating address with ID: {Id}", id);
                return StatusCode(500, new { message = "An error occurred while updating the address", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAddress(Guid id)
        {
            try
            {
                _logger.LogInformation("Deleting address with ID: {Id}", id);
                await _addressService.DeleteAddressAsync(id);
                _logger.LogInformation("Successfully deleted address with ID: {Id}", id);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Address not found for deletion with ID: {Id}", id);
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while deleting address with ID: {Id}", id);
                return StatusCode(500, new { message = "An error occurred while deleting the address", error = ex.Message });
            }
        }

        [HttpPost("import")]
        public async Task<ActionResult<List<ImportResultDto>>> BulkImportAddresses(BulkImportDto bulkImportDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                _logger.LogInformation("Starting bulk import of addresses");
                var results = await _addressService.ImportAddressesAsync(bulkImportDto);
                _logger.LogInformation("Bulk import completed with {SuccessCount} successful imports", 
                    results.Count(r => r.Success));
                return StatusCode(207, results); // 207 Multi-Status
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred during bulk import");
                return StatusCode(500, new { message = "An error occurred during bulk import", error = ex.Message });
            }
        }
    }
}

