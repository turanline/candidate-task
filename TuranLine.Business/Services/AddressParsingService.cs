using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using TuranLine.Business.Interfaces;
using TuranLine.DTO;

namespace TuranLine.Business.Services
{
    public class AddressParsingService : IAddressParsingService
    {

        private static string CleanQuotes(string input)
        {
            if (string.IsNullOrWhiteSpace(input)) return input;

            var s = input.Trim();


            while (s.StartsWith("\"") || s.StartsWith("'")) s = s.Substring(1).TrimStart();
            while (s.EndsWith("\"") || s.EndsWith("'")) s = s.Substring(0, s.Length - 1).TrimEnd();

            // Sondaki fazladan virgülü alma, trimleme
            s = s.TrimEnd();
            while (s.EndsWith(",")) s = s.Substring(0, s.Length - 1).TrimEnd();

            return s;
        }

        public AddressCreateDTO? ParseAddressLine(string line)
        {
            if (string.IsNullOrWhiteSpace(line)) return null;

            // 0) Satırın uçlarındaki tırnak+virgül temizleme
            line = CleanQuotes(line);

            // 1) ':' bölmesi
            var colonIndex = line.IndexOf(':');
            if (colonIndex == -1) return null;

            var locationPart = line.Substring(0, colonIndex).Trim();
            var addressPart = line.Substring(colonIndex + 1).Trim();

            addressPart = CleanQuotes(addressPart);

            // 2) region, city, branchInfo
            var locationParts = locationPart.Split(',');
            if (locationParts.Length < 3) return null;

            var region = CleanQuotes(locationParts[0].Trim());
            var city = CleanQuotes(locationParts[1].Trim());

            var branchInfo = string.Join(", ", locationParts.Skip(2)).Trim();
            var branchMatch = Regex.Match(branchInfo, @"(?:№|No\.?|N°)\s*(\d+)", RegexOptions.IgnoreCase);
            var branchNumber = branchMatch.Success ? branchMatch.Groups[1].Value : "1";

            // 3) Adres/telefon/saat
            var addressParts = addressPart.Split(',');

            var addressBuilder = new List<string>();
            string? phone = null;
            string? workingHours = null;

            for (int i = 0; i < addressParts.Length; i++)
            {
                var part = addressParts[i].Trim();

                // Telefon
                if (phone == null && Regex.IsMatch(part, @"^\+?[0-9\s\-()]+$") && part.Count(char.IsDigit) >= 10)
                {
                    phone = CleanQuotes(part);

                    if (i + 1 < addressParts.Length)
                    {
                        workingHours = string.Join(", ", addressParts.Skip(i + 1).Select(p => p.Trim()));
                        workingHours = CleanQuotes(workingHours); // <-- kritik
                    }
                    break;
                }
                // Çalışma saatleri 
                else if (Regex.IsMatch(part, @"(пн|вт|ср|чт|пт|сб|нд|\d{2}:\d{2})", RegexOptions.IgnoreCase))
                {
                    workingHours = string.Join(", ", addressParts.Skip(i).Select(p => p.Trim()));
                    workingHours = CleanQuotes(workingHours); // <-- kritik
                    break;
                }
                else
                {
                    addressBuilder.Add(part);
                }
            }

            var fullAddress = CleanQuotes(string.Join(", ", addressBuilder).Trim());
            if (string.IsNullOrEmpty(fullAddress)) return null;

            phone = phone != null ? CleanQuotes(phone) : null;
            workingHours = workingHours != null ? CleanQuotes(workingHours) : null;

            return new AddressCreateDTO
            {
                Region = region,
                City = city,
                BranchNumber = branchNumber,
                FullAddress = fullAddress,
                Phone = phone,
                WorkingHours = workingHours
            };
        }
    }
}
