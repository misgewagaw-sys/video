
function loginCustomer() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();

    if(email === "" || password === "") {
        alert("Please enter email and password");
        return false;
    }

    // Save email in localStorage to show on the restaurant page
    localStorage.setItem("customerEmail", email);

    alert("Login successful!");
    window.location.href = "index.html"; // redirect to your main restaurant page
    return false;
}

function orderFood(foodName) {
    alert("Your order for " + foodName + " has been placed!");
}
function validateForm() {
    let name = document.getElementById("name").value;
    let food  = document.getElementById("food item").value;
    let quantity = document.getElementById("quantity").value;

    if (name === "") {
        alert("Please enter your name");
        return false;
    }

    if (quantity === "" || quantity <= 0) {
        alert("Please enter a valid quantity");
        return false;
    }

    alert("Order submitted successfully!\nTotal: " + document.getElementById("total").value);
    return true;
}

function calculateTotal() {
    let price = parseFloat(document.getElementById("food item").value);
    let quantity = parseInt(document.getElementById("quantity").value);

    if (!isNaN(price) && !isNaN(quantity) && price > 0 && quantity > 0) {
        let total = price * quantity;
        document.getElementById("total").value = total + " Birr";
    } else {
        document.getElementById("total").value = "";
    }
}

function calculateTotal() {
    let total = 0;
    let inputs = document.querySelectorAll("input[data-price]");

    inputs.forEach(input => {
        let price = parseFloat(input.dataset.price);
        let qty = parseInt(input.value);

        if (!isNaN(qty) && qty > 0) {
            total += price * qty;
        }
    });

    document.getElementById("total").value = total + " Birr";
}

function submitOrder() {
    let total = document.getElementById("total").value;

    if (total === "" || total === "0 Birr") {
        alert("Please select at least one food item");
        return false;
    }

    alert("Order submitted successfully!\nTotal Amount: " + total);
    return true;
}
