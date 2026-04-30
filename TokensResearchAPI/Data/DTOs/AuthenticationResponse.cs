namespace TokensResearchAPI.Data.DTOs
{
    public class AuthenticationResponse
    {
        public string? AccessToken { get; set; }
        public DateTime? Expiration { get; set; }
        public bool Success { get; set; }
    }
}
