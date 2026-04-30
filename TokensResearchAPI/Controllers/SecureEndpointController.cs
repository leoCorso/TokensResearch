using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TokensResearchAPI.Data;
using TokensResearchAPI.Data.DTOs;

namespace TokensResearchAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SecureEndpointController : ControllerBase
    {
        private readonly IDbContextFactory<ApplicationDbContext> _dbContextFactory;
        public SecureEndpointController(IDbContextFactory<ApplicationDbContext> dbContextFactory)
        {
            _dbContextFactory = dbContextFactory;
        }
        [HttpGet(nameof(GetSecureInfo))]
        public async Task<ActionResult<List<SecureInfo>>> GetSecureInfo()
        {
            List<SecureInfo> info = [new() { Name = "Test1", Timestamp = DateTimeOffset.UtcNow }, new() { Name = "Test2", Timestamp = DateTimeOffset.UtcNow} ];
            return info;
        }

    }
    

}
