using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace PetOmiPlatform.Infrastructure.Persistence;

internal static class DbUpdateExceptionExtensions
{
    public static bool IsUniqueConstraintViolation(this DbUpdateException exception)
    {
        return exception.InnerException is SqlException { Number: 2601 or 2627 };
    }
}
