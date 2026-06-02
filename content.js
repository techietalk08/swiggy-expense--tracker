const script = document.createElement('script');
script.src = chrome.runtime.getURL('inject.js');
script.onload = function() {
    this.remove();
};
(document.head || document.documentElement).appendChild(script);

// Listen for messages from inject.js
window.addEventListener("message", function(event) {
  if (event.source !== window || !event.data.type) {
    return;
  }
  if (event.data.type === "SWIGGY_ORDER_DATA") {
    const newOrders = event.data.orders;
    
    // Save to chrome storage
    chrome.storage.local.get(['swiggyOrders'], function(result) {
        let existingOrders = result.swiggyOrders || [];
        
        // Merge and deduplicate by order ID (if available, otherwise by timestamp + amount)
        let merged = [...existingOrders];
        newOrders.forEach(no => {
            if (!merged.find(eo => eo.id === no.id)) {
                merged.push(no);
            }
        });
        
        chrome.storage.local.set({ swiggyOrders: merged }, () => {
          console.log(`Saved ${newOrders.length} orders. Total: ${merged.length}`);
        });
    });
  }
});
