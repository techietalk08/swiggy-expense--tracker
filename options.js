document.getElementById('clearData').addEventListener('click', () => {
    if(confirm("Are you sure you want to delete all synced order data?")) {
        chrome.storage.local.remove(['swiggyOrders'], () => {
            alert('Data cleared successfully.');
        });
    }
});
