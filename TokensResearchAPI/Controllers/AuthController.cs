using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TokensResearchAPI.Data;
using TokensResearchAPI.Data.DTOs;
using TokensResearchAPI.Data.Model;
using TokensResearchAPI.Services;

namespace TokensResearchAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AuthController: ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly SignInManager<User> _signInManager;
        private readonly ApplicationDbContext _dbContext;
        private readonly RefreshTokenService _refreshTokenService;
        private readonly JWTService _jwtService;
        public AuthController(UserManager<User> userManager, ApplicationDbContext dbContext, SignInManager<User> signInManager, RefreshTokenService refreshTokenService, JWTService jwtService)
        {
            _userManager = userManager;
            _dbContext = dbContext;
            _signInManager = signInManager;
            _refreshTokenService = refreshTokenService;
            _jwtService = jwtService;
        }
        [HttpPost(nameof(Login))]
        [AllowAnonymous]
        public async Task<ActionResult<AuthenticationResponse>> Login(LoginRequest loginRequest) 
        {
            var loginResult = await _signInManager.PasswordSignInAsync(loginRequest.Username, loginRequest.Password, isPersistent: false, lockoutOnFailure: true);
            if (!loginResult.Succeeded)
            {
                return new AuthenticationResponse
                {
                    Success = false
                };
            }
            User? user = await _userManager.FindByNameAsync(loginRequest.Username);
            if(user is null)
            {
                return new AuthenticationResponse
                {
                    Success = false
                };
            }
            JwtSecurityToken accessToken = await _jwtService.GetTokenAsync(user);
            RefreshToken refreshToken = await _refreshTokenService.GenerateRefreshToken(user);
            Response.Cookies.Append("refreshToken", refreshToken.Token, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = refreshToken.Expires
            });
            return new AuthenticationResponse
            {
                AccessToken = new JwtSecurityTokenHandler().WriteToken(accessToken),
                Expiration = accessToken.ValidTo,
                Success = true
            };
        }

        [HttpPost(nameof(RefreshToken))]
        [AllowAnonymous]
        public async Task<ActionResult<AuthenticationResponse>> RefreshToken()
        {
            string? token = Request.Cookies["refreshToken"];
            if(token is null)
            {
                return new AuthenticationResponse
                {
                    Success = false
                };
            }

            RefreshToken? refreshToken = await _refreshTokenService.GetRefreshToken(token);
            if(refreshToken is null)
            {
                return new AuthenticationResponse
                {
                    Success = false
                };
            }
            await _refreshTokenService.RevokeRefreshToken(token);
            User? user = await _userManager.FindByIdAsync(refreshToken.UserId);
            if(user is null)
            {
                return new AuthenticationResponse
                {
                    Success = false
                };
            }
            RefreshToken newToken = await _refreshTokenService.GenerateRefreshToken(user);
            Response.Cookies.Append("refreshToken", newToken.Token, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = newToken.Expires
            });
            JwtSecurityToken accessToken = await _jwtService.GetTokenAsync(user);

            return new AuthenticationResponse
            {
                AccessToken = new JwtSecurityTokenHandler().WriteToken(accessToken),
                Expiration = accessToken.ValidTo,
                Success = true
            };
        }

        [HttpPost(nameof(Logout))]
        public async Task<ActionResult> Logout()
        {
            User? user = await _userManager.GetUserAsync(User);
            if(user is null)
            {
                return NotFound();
            }
            string? token = Request.Cookies["refreshToken"];
            if(token is not null)
            {
                await _refreshTokenService.RevokeRefreshToken(token);
            }
            Response.Cookies.Delete("refreshToken", new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
            });
            return Ok();
        }
    }

}
