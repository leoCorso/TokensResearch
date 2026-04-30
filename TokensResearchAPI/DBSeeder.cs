using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TokensResearchAPI.Data;
using TokensResearchAPI.Data.Model;

namespace TokensResearchAPI
{
    public static class DBSeeder
    {
        public async static Task SeedAsync(IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();
            var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
            await SeedDefaultAdmin(userManager);
        }
        private async static Task SeedDefaultAdmin(UserManager<User> userManager)
        {
            string username = "admin";
            string password = "Admin123!";
            User admin = new()
            {
                UserName = username
            };
            await userManager.CreateAsync(admin, password);
        }
    }
}
