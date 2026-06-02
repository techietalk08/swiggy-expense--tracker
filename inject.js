// inject.js
// This script runs in the MAIN world of the webpage and can intercept XHR/fetch

(function() {
    const originalFetch = window.fetch;
    window.fetch = async function(...args) {
        const response = await originalFetch.apply(this, args);
        
        // Check if the URL matches Swiggy's order history endpoint
        // Example URLs: /api/v1/orders, /dapi/order/all
        const url = args[0];
        if (typeof url === 'string' && url.includes('api') && url.includes('order')) {
            try {
                // Clone the response because reading the body consumes it
                const clone = response.clone();
                const data = await clone.json();
                
                // Parse the data based on common Swiggy JSON structures
                // Since Swiggy's API structure is unknown and changes, we try to safely extract data
                let extractedOrders = [];
                
                if (data && data.data && Array.isArray(data.data.orders)) {
                    extractedOrders = data.data.orders.map(order => ({
                        id: order.order_id || order.id,
                        restaurant: order.restaurant_name || (order.restaurant ? order.restaurant.name : 'Unknown Restaurant'),
                        amount: order.net_total || order.order_total || 0,
                        date: order.order_time || order.created_at || new Date().toISOString(),
                        status: order.order_status || order.status
                    })).filter(order => order.status === 'Delivered' || order.status === 'completed');
                }

                if (extractedOrders.length > 0) {
                    window.postMessage({ type: 'SWIGGY_ORDER_DATA', orders: extractedOrders }, '*');
                }

            } catch (e) {
                console.error("Swiggy Expense Tracker: Error parsing fetch response", e);
            }
        }
        
        return response;
    };

    // DOM Polling Fallback (in case API interception fails)
    // We can observe the DOM for order history elements if the user is on the /my-account/orders page
    const parseDOMForOrders = () => {
        if (!window.location.href.includes('/my-account/orders') && !window.location.href.includes('swiggy.com')) return;
        
        const orderElements = document.querySelectorAll('div[class*="order"], div[class*="Order"]');
        let extractedOrders = [];
        
        orderElements.forEach(el => {
            // Very generic selectors based on typical DOM structures
            const nameEl = el.querySelector('div[class*="name"], div[class*="Name"], span[class*="name"]');
            const priceEl = el.querySelector('div[class*="price"], div[class*="amount"], span[class*="price"]');
            const dateEl = el.querySelector('div[class*="date"], div[class*="time"], span[class*="date"]');
            
            if (nameEl && priceEl && dateEl) {
                const amountText = priceEl.innerText.replace(/[^0-9.]/g, '');
                const amount = parseFloat(amountText);
                
                if (!isNaN(amount) && amount > 0) {
                    extractedOrders.push({
                        id: nameEl.innerText + dateEl.innerText + amount, // pseudo-id
                        restaurant: nameEl.innerText.trim(),
                        amount: amount,
                        date: dateEl.innerText.trim(),
                        status: 'Delivered' // Assume delivered if in history
                    });
                }
            }
        });
        
        if (extractedOrders.length > 0) {
            window.postMessage({ type: 'SWIGGY_ORDER_DATA', orders: extractedOrders }, '*');
        }
    };

    // Run DOM parser occasionally if on swiggy
    setInterval(parseDOMForOrders, 5000);

})();
