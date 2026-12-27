using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IInventoryRepository
    {
        Task AddAsync(InventoryItemDomain item);
        Task<InventoryItemDomain?> GetByIdAsync(Guid itemId);

        /// <summary>
        /// Reads an item in order to change its quantity. Others who do the same wait until the transaction ends,
        /// so this has to be the first read of the item in a request. Read several items in the order of their ids;
        /// otherwise two requests can wait for each other.
        /// </summary>
        Task<InventoryItemDomain?> GetByIdForUpdateAsync(Guid itemId);
        Task<IEnumerable<InventoryItemDomain>> GetByClinicIdAsync(Guid clinicId, bool activeOnly = true);
        Task<IEnumerable<InventoryItemDomain>> GetLowStockItemsAsync(Guid clinicId);
        Task<int> CountLowStockItemsAsync(Guid clinicId);
        Task UpdateAsync(InventoryItemDomain item);
    }
}
