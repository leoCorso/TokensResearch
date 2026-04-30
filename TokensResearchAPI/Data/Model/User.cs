using Microsoft.AspNetCore.Identity;

namespace TokensResearchAPI.Data.Model
{
    public class User: IdentityUser
    {
        public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
    }
}
