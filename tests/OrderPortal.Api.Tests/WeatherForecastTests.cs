using System.Net;

namespace OrderPortal.Api.Tests;

public class WeatherForecastTests : IClassFixture<TestApiFactory>
{
    private readonly HttpClient _client;

    public WeatherForecastTests(TestApiFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Get_ReturnsOk()
    {
        var response = await _client.GetAsync("/weatherforecast");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
