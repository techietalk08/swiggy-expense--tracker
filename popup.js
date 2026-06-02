let allOrders = [];
let charts = {};

document.addEventListener('DOMContentLoaded', () => {
  // Option button listener
  document.getElementById('optionsBtn').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Filter buttons listener
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const period = e.target.getAttribute('data-period');
      updateDashboard(period);
    });
  });

  // Load data
  chrome.storage.local.get(['swiggyOrders'], (result) => {
    if (result.swiggyOrders && result.swiggyOrders.length > 0) {
      allOrders = result.swiggyOrders;
      updateDashboard('all');
    } else {
      // Mock data if empty for demonstration purposes, but in real extension, show empty state
      showEmptyState();
    }
  });
});

function showEmptyState() {
  const container = document.querySelector('.summary');
  // Hide the cards instead of destroying them
  container.style.display = 'none';
  
  // Create or show empty state message
  let emptyState = document.getElementById('emptyStateMsg');
  if (!emptyState) {
    emptyState = document.createElement('div');
    emptyState.id = 'emptyStateMsg';
    emptyState.className = 'empty-state';
    emptyState.innerText = 'No order data found. Please visit Swiggy Orders page to sync your expenses!';
    container.parentNode.insertBefore(emptyState, container.nextSibling);
  } else {
    emptyState.style.display = 'block';
  }
  
  document.querySelectorAll('.chart-container').forEach(c => c.style.display = 'none');
}

function updateDashboard(period) {
  const filteredOrders = filterOrders(allOrders, period);
  
  // Calculate totals
  const totalSpent = filteredOrders.reduce((sum, order) => sum + (order.amount || 0), 0);
  const spentEl = document.getElementById('totalSpent');
  const ordersEl = document.getElementById('totalOrders');
  
  if (spentEl) spentEl.innerText = `₹${totalSpent.toFixed(2)}`;
  if (ordersEl) ordersEl.innerText = filteredOrders.length;

  if (filteredOrders.length === 0) {
    showEmptyState();
    return;
  } else {
    // Restore UI if data exists
    document.querySelector('.summary').style.display = 'flex';
    const emptyState = document.getElementById('emptyStateMsg');
    if (emptyState) emptyState.style.display = 'none';
    document.querySelectorAll('.chart-container').forEach(c => c.style.display = 'block');
  }

  renderBarChart(filteredOrders);
  renderPieChart(filteredOrders);
  renderLineChart(filteredOrders);
}

function filterOrders(orders, period) {
  const now = new Date();
  return orders.filter(order => {
    const orderDate = new Date(order.date);
    switch (period) {
      case 'this_month':
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      case 'last_month':
        let lastMonth = now.getMonth() - 1;
        let year = now.getFullYear();
        if (lastMonth < 0) {
          lastMonth = 11;
          year--;
        }
        return orderDate.getMonth() === lastMonth && orderDate.getFullYear() === year;
      case 'this_week':
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= oneWeekAgo;
      case 'all':
      default:
        return true;
    }
  });
}

function renderBarChart(orders) {
  const ctx = document.getElementById('barChart').getContext('2d');
  
  // Group by month
  const monthlyData = {};
  orders.forEach(order => {
    const date = new Date(order.date);
    const monthYear = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyData[monthYear] = (monthlyData[monthYear] || 0) + order.amount;
  });

  const labels = Object.keys(monthlyData);
  const data = Object.values(monthlyData);

  if(charts.bar) charts.bar.destroy();
  charts.bar = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Monthly Expenses',
        data: data,
        backgroundColor: '#fc8019',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'Expenses by Month' }
      }
    }
  });
}

function renderPieChart(orders) {
  const ctx = document.getElementById('pieChart').getContext('2d');
  
  // Group by restaurant
  const hotelData = {};
  orders.forEach(order => {
    hotelData[order.restaurant] = (hotelData[order.restaurant] || 0) + order.amount;
  });

  // Sort and get top 5
  const sortedHotels = Object.entries(hotelData).sort((a, b) => b[1] - a[1]).slice(0, 5);
  
  const labels = sortedHotels.map(h => h[0]);
  const data = sortedHotels.map(h => h[1]);

  if(charts.pie) charts.pie.destroy();
  charts.pie = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          '#fc8019', '#60b246', '#282c3f', '#7e808c', '#e9e9eb'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Top 5 Restaurants' }
      }
    }
  });
}

function renderLineChart(orders) {
  const ctx = document.getElementById('lineChart').getContext('2d');
  
  // Group by date
  const dailyData = {};
  orders.forEach(order => {
    const dateStr = new Date(order.date).toLocaleDateString();
    dailyData[dateStr] = (dailyData[dateStr] || 0) + order.amount;
  });

  // Sort dates
  const sortedDates = Object.keys(dailyData).sort((a, b) => new Date(a) - new Date(b));
  const data = sortedDates.map(date => dailyData[date]);

  if(charts.line) charts.line.destroy();
  charts.line = new Chart(ctx, {
    type: 'line',
    data: {
      labels: sortedDates,
      datasets: [{
        label: 'Daily Trend',
        data: data,
        borderColor: '#fc8019',
        tension: 0.1,
        fill: false
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'Daily Trend' }
      }
    }
  });
}
