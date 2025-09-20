document.addEventListener('DOMContentLoaded', (event) => {

    let pricesData; 

    const countrySelector = document.getElementById('country-selector');
    const costInput = document.getElementById('cost');
    const costLabel = document.getElementById('cost-label');
    const logoItems = document.querySelectorAll('.logo-item');
    const resultsDiv = document.getElementById('results');

    // --- Part 1: Load the Data and Set up the Page ---
    fetch('prices.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            pricesData = data;
            populateCountrySelector();
            updatePageForCountry(Object.keys(pricesData)[0]);
        })
        .catch(error => {
            console.error('There was a problem loading the prices data:', error);
            resultsDiv.innerHTML = '<p style="color: red;"><strong>Error:</strong> Could not load pricing data. Please check that prices.json is in the same folder as your HTML file.</p>';
        });

    function populateCountrySelector() {
        for (const country in pricesData) {
            const option = document.createElement('option');
            option.value = country;
            option.textContent = country;
            countrySelector.appendChild(option);
        }
    }

    function updatePageForCountry(countryName) {
        const countryData = pricesData[countryName];
        if (!countryData) return;

        costLabel.textContent = `Monthly Cost (${countryData.symbol}):`;
        
        logoItems.forEach(logo => {
            const serviceName = logo.alt;
            const cost = countryData.services[serviceName];
            logo.dataset.cost = cost;
        });
    }

    countrySelector.addEventListener('change', (e) => {
        updatePageForCountry(e.target.value);
    });

    // --- Part 2: Core Calculation Logic with Fixed Threshold ---
    document.getElementById('roi-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const monthlyCost = parseFloat(costInput.value);
        const monthlyUses = parseFloat(document.getElementById('uses').value);
        
        const threshold = 1.00;

        if (isNaN(monthlyCost) || isNaN(monthlyUses) || monthlyUses <= 0) {
            resultsDiv.innerHTML = '<p style="color: red;">Please enter valid numbers.</p>';
            return;
        }

        const costPerUse = monthlyCost / monthlyUses;
        const symbol = pricesData[countrySelector.value].symbol;
        
        let message = '';
        
        if (monthlyCost === 0) {
            message = `<p style="color: blue;"><strong>Data is not yet available for this service.</strong></p>
                       <p>Please enter the monthly cost manually to see your results.</p>`;
        } else if (costPerUse < threshold) {
            message = `
                <div class="results-worth-it" style="background-color: #D1FAE5; border: 1px solid #065F46; padding: 15px; border-radius: 10px; color: #065F46;">
                    <h2 style="color: #065F46; margin-top: 0;">Yes, It's Worth It!</h2>
                    <p>Your Cost Per Use is: <strong>${costPerUse.toFixed(2)}</strong> ${symbol}. This is a great deal, and your usage is justifying the monthly fee. Continue to enjoy the value you're getting from this subscription.</p>
                </div>
            `;
        } else {
            message = `
                <div class="results-not-worth-it" style="background-color: #FEE2E2; border: 1px solid #991B1B; padding: 15px; border-radius: 10px; color: #991B1B;">
                    <h2 style="color: #991B1B; margin-top: 0;">No, It's Not Worth It.</h2>
                    <p>Your Cost Per Use is: <strong>${costPerUse.toFixed(2)}</strong> ${symbol}. This subscription may be a financial drain. For the number of times you're using it, you could be saving that money each month. Consider canceling, or using the service more often to get your money's worth.</p>
                </div>
            `;
        }

        resultsDiv.innerHTML = message;
    });

    // --- Part 3: Interactive Logo Feature ---
    logoItems.forEach(logo => {
        logo.addEventListener('click', function() {
            const cost = parseFloat(this.getAttribute('data-cost'));
            
            if (cost === 0) {
                costInput.value = '';
                resultsDiv.innerHTML = `<p style="color: blue;"><strong>Data is not yet available for this service.</strong></p>
                                        <p>Please enter the monthly cost manually to see your results.</p>`;
            } else {
                costInput.value = cost;
                resultsDiv.innerHTML = '';
            }
        });
    });

});