document.addEventListener('DOMContentLoaded', () => {
    const expenseForm = document.getElementById('expense-form');
    const monthSelect = document.getElementById('month');
    const yearSelect = document.getElementById('year');
    const amountInput = document.getElementById('amount');
    const expenseChart = document.getElementById('expense-chart');

    let selectedMonth;
    let selectedYear;
    let chart; // Store chart instance to prevent multiple charts

    // Generate year options dynamically
    for (let year = 2020; year <= 2040; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }

    // Initialize expenses object with categories
    const expenses = {
        January: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        Feburary: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        March: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        April: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        May: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        June: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        July: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        August: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        September: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        October: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        November: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
        December: { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 },
    };

    // Load expenses
    function getExpensesFromLocalStorage(month, year) {
        const key = `${month}-${year}`;
        const storedData = localStorage.getItem(key);
        return storedData ? JSON.parse(storedData) : null;
    }

    // Save expenses
    function saveExpensesToLocalStorage(month, year) {
        const key = `${month}-${year}`;
        localStorage.setItem(key, JSON.stringify(expenses[month]));
    }

    // Get selected month & year
    function getSelectedMonthYear() {
        selectedMonth = monthSelect.value;
        selectedYear = yearSelect.value;

        if (!selectedMonth || !selectedYear) {
            alert('Month or year not selected');
            return false;
        }
        
        if (!expenses[selectedMonth]) {
            expenses[selectedMonth] = { Housing: 0, Food: 0, Transportation: 0, Bills: 0, Miscellaneous: 0 };
        }
        
        return true;
    }

    // Update chart
    function updateChart() {
        if (!getSelectedMonthYear()) return;

        const expenseData = getExpensesFromLocalStorage(selectedMonth, selectedYear);
        if (expenseData) {
            Object.assign(expenses[selectedMonth], expenseData);
        }

        const ctx = expenseChart.getContext('2d');
        
        // Destroy existing chart if it exists
        if (chart) {
            chart.destroy();
        }
        
        // Get actual expense values - FIXED: was using Object.keys, now using Object.values
        const expenseValues = Object.values(expenses[selectedMonth]);
        
        chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(expenses[selectedMonth]),
                datasets: [{
                    data: expenseValues, // FIXED: Now using actual values instead of keys
                    backgroundColor: [
                        '#FF6384', // housing
                        '#4CAF50', // food
                        '#FFCE56', // Transportation
                        '#36A2EB', // bills
                        '#FF9F40'  // miscellaneous
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(tooltipItem) {
                                return `${tooltipItem.label}: $${tooltipItem.raw}`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Handle form submission
    function handleSubmit(event) {
        event.preventDefault();
        
        if (!getSelectedMonthYear()) return;

        const category = event.target.category.value;
        const amount = parseFloat(amountInput.value);

        // Check if amount is valid number
        if (isNaN(amount)) {
            alert('Please enter a valid amount');
            return;
        }

        const currentAmount = expenses[selectedMonth][category] || 0;

        if (amount > 0) {
            expenses[selectedMonth][category] = currentAmount + amount;
        } else if (amount < 0 && currentAmount >= Math.abs(amount)) {
            expenses[selectedMonth][category] = currentAmount + amount;
        } else if (amount < 0) {
            alert('Invalid amount: Cannot reduce the category below zero.');
            return;
        }

        saveExpensesToLocalStorage(selectedMonth, selectedYear);
        amountInput.value = '';
        updateChart(); // Refresh chart with new data
    }

    expenseForm.addEventListener('submit', handleSubmit);

    // Set default month and year based on current month and year
    function setDefaultMonthYear() {
        const now = new Date();
        const initialMonth = now.toLocaleString('default', { month: 'long' });
        const initialYear = now.getFullYear();
        
        monthSelect.value = initialMonth;
        yearSelect.value = initialYear;
        
        selectedMonth = initialMonth;
        selectedYear = initialYear;
    }

    // Add event listeners for month/year changes
    monthSelect.addEventListener('change', function() {
        updateChart();
    });
    
    yearSelect.addEventListener('change', function() {
        updateChart();
    });

    // Initialize
    setDefaultMonthYear();
    updateChart();
});