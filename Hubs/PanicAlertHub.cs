using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs
{
    [Authorize(Roles ="Officer, Admin")]
    public class PanicAlertHub: Hub
    {
        
    }
}