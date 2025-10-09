using AutoMapper;
using TuranLine.DTO;
using TuranLine.Entity;

namespace TuranLine.Business.Mappings
{
    public class AddressProfile : Profile
    {
        public AddressProfile()
        {
            // Entity to DTO mappings
            CreateMap<Address, AddressDTO>();
            CreateMap<Address, AddressListDTO>();

            // DTO to Entity mappings
            CreateMap<AddressDTO, Address>();
            CreateMap<AddressCreateDTO, Address>()
                .ForMember(dest => dest.Id, opt => opt.Ignore()) // Id will be generated
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.IsDeleted, opt => opt.Ignore());

            CreateMap<AddressUpdateDTO, Address>()
                .ForMember(d => d.Id, o => o.Ignore())
                .ForMember(d => d.IsDeleted, o => o.Ignore())
                .ForMember(d => d.CreatedAt, o => o.Ignore())
                .ForMember(d => d.UpdatedAt, o => o.Ignore())
                .ForAllMembers(o => o.Condition((src, dest, srcMember) => srcMember != null));

            // Reverse mappings
            CreateMap<AddressDTO, AddressUpdateDTO>();
            CreateMap<AddressUpdateDTO, AddressDTO>();
        }
    }
}