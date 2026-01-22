// LOGIN FUNCTION
function loginCustomer() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();

    if (email === "" || password === "") {
        alert("Please enter email and password");
        return false;
    }

    // Save email in localStorage
    localStorage.setItem("customerEmail", email);

    // Hide login, show restaurant
    document.getElementById("login-section").style.display = "none";
    document.getElementById("restaurant-section").style.display = "block";

    // Show welcome message
    document.getElementById("welcome-msg").innerText = "Welcome, " + email + "!";

    return false;
}

// Check if user already logged in
window.onload = function () {
    let email = localStorage.getItem("customerEmail");
    if (email) {
        document.getElementById("login-section").style.display = "none";
        document.getElementById("restaurant-section").style.display = "block";
        document.getElementById("welcome-msg").innerText = "Welcome, " + email + "!";
    }
}

// LOGOUT
function logoutCustomer() {
    localStorage.removeItem("customerEmail");
    alert("You have logged out.");
    document.getElementById("restaurant-section").style.display = "none";
    document.getElementById("login-section").style.display = "block";
}

// CALCULATE TOTAL
function calculateTotal() {
    let total = 0;
    document.querySelectorAll("input[data-price]").forEach(input => {
        let qty = parseInt(input.value);
        let price = parseFloat(input.dataset.price);
        if (!isNaN(qty) && qty > 0) total += price * qty;
    });
    document.getElementById("total").value = total + " Birr";
}

// SUBMIT ORDER
function submitOrder() {
    let inputs = document.querySelectorAll("input[data-price]");
    let orderItems = [];
    inputs.forEach(input => {
        let qty = parseInt(input.value);
        if (qty > 0) {
            orderItems.push({
                name: input.dataset.name,
                price: parseFloat(input.dataset.price),
                quantity: qty
            });
        }
    });

    if (orderItems.length === 0) {
        alert("Please select at least one food item");
        return false;
    }

    let total = document.getElementById("total").value;

    // Save order per customer with timestamp
    let email = localStorage.getItem("customerEmail");
    let orders = JSON.parse(localStorage.getItem("orders")) || {};
    orders[email] = {
        items: orderItems,
        timestamp: new Date().toISOString(),
        displayDate: new Date().toLocaleString(),
        total: parseFloat(total.replace(' Birr', ''))
    };
    localStorage.setItem("orders", JSON.stringify(orders));

    alert("Order submitted successfully!\nTotal: " + total);

    // Show payment section instead of just submitting
    showPaymentSection(orderItems, total);
    return false; // Prevent form submission
}

// PAYMENT FUNCTIONS

// Show payment section with order details
function showPaymentSection(orderItems, total) {
    // Hide order section, show payment section
    document.getElementById("order").style.display = "none";
    document.getElementById("payment-section").style.display = "block";

    // Display order details
    let orderDetailsHtml = "<ul>";
    orderItems.forEach(item => {
        orderDetailsHtml += `<li>${item.name} - Quantity: ${item.quantity} - Price: ${item.price * item.quantity} Birr</li>`;
    });
    orderDetailsHtml += "</ul>";
    document.getElementById("order-details").innerHTML = orderDetailsHtml;

    // Display total
    document.getElementById("payment-total").innerText = total;

    // Scroll to payment section
    document.getElementById("payment").scrollIntoView({ behavior: "smooth" });
}

// Show/hide payment forms based on selected method
const paymentMethods = document.querySelectorAll('input[name="payment-method"]');
//alert("Found " + paymentMethods.length + " payment method radio buttons");
paymentMethods.forEach(method => {
    method.addEventListener("change", function () {
        const selectedMethod = this.value;
        alert("Payment method selected: " + selectedMethod);

        // Hide all payment forms
        document.querySelectorAll('.payment-form').forEach(form => {
            form.style.display = 'none';
        });

        // Show selected payment form
        if (selectedMethod === 'card') {
            document.getElementById('card-payment').style.display = 'block';
            //alert("Card payment form should now be visible");
        } else if (selectedMethod === 'mobile') {
            document.getElementById('mobile-payment').style.display = 'block';
            // alert("Mobile payment form should now be visible");
        } else if (selectedMethod === 'cash') {
            document.getElementById('cash-payment').style.display = 'block';
            //alert("Cash payment form should now be visible");
        }
    });
});

// Format card number input
const cardNumberInput = document.getElementById('card-number');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function (e) {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

// Format expiry date input

// Format CVV input
const cvvInput = document.getElementById('cvv');
if (cvvInput) {
    cvvInput.addEventListener('input', function (e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
}
;

// Process payment
function processPayment() {
    alert("Process payment function sucessed!"); // Debug alert

    const paymentMethod = document.querySelector('input[name="payment-method"]:checked');

    alert("Selected payment method: " + (paymentMethod ? paymentMethod.value : "NONE"));

    if (!paymentMethod) {
        alert("Please select a payment method");
        return false;
    }

    let isValid = false;
    let paymentData = {};

    switch (paymentMethod.value) {
        case 'card':
            isValid = validateCardPayment();
            if (isValid) {
                paymentData = {
                    method: 'card',
                    cardNumber: document.getElementById('card-number').value.replace(/\s/g, '').slice(-4),
                    cardHolder: document.getElementById('card-holder').value
                };
            }
            break;

        case 'mobile':
            isValid = validateMobilePayment();
            if (isValid) {
                paymentData = {
                    method: 'mobile',
                    bank: document.getElementById('bank-select').value,
                    phone: document.getElementById('phone-number').value
                };
            }
            break;

        case 'cash':
            isValid = validateCashPayment();
            if (isValid) {
                paymentData = {
                    method: 'cash',
                    address: document.getElementById('delivery-address').value
                };
            }
            break;
    }

    if (!isValid) {
        return false;
    }

    // Save payment data with timestamp
    let email = localStorage.getItem("customerEmail");
    let payments = JSON.parse(localStorage.getItem("payments")) || {};
    payments[email] = {
        ...paymentData,
        timestamp: new Date().toISOString(),
        displayDate: new Date().toLocaleString(),
        total: parseFloat(document.getElementById("payment-total").innerText.replace(' Birr', ''))
    };
    localStorage.setItem("payments", JSON.stringify(payments));

    // Show success message
    alert("Payment processed successfully! Your order will be prepared.");

    // Reset and go back to order section
    backToOrder();
    return false;
}

// Validate card payment
function validateCardPayment() {
    // Minimal validation - just ensure form is selected
    return true;
}

// Validate mobile payment
function validateMobilePayment() {
    // Minimal validation - just ensure form is selected
    return true;
}

// Validate cash payment
function validateCashPayment() {
    const address = document.getElementById('delivery-address').value;

    if (address.trim() === "") {
        alert("Please enter your delivery address");
        return false;
    }

    return true;
}

// Go back to order section
function backToOrder() {
    document.getElementById("payment-section").style.display = "none";
    document.getElementById("order").style.display = "block";

    // Reset payment form
    document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
        radio.checked = false;
    });

    document.querySelectorAll('.payment-form').forEach(form => {
        form.style.display = 'none';
    });

    // Reset all form inputs including quantity inputs
    document.querySelectorAll('input:not([type="radio"]), select, textarea').forEach(input => {
        input.value = '';
    });

    // Reset quantity inputs specifically to 0
    document.querySelectorAll('input[data-price]').forEach(input => {
        input.value = '0';
    });

    // Recalculate total (should be 0)
    calculateTotal();
}

