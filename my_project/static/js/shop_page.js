

function getCsrfToken() {
    const tokenMeta = document.querySelector('meta[name="csrf_token"]');
    return tokenMeta ? tokenMeta.getAttribute('content') : '';
}

// =======================================
// Function to make a POST request (async)
// =======================================
// Uses Fetch API with async/await for cleaner asynchronous handling.
// Includes proper headers for CSRF protection and JSON content.
async function fetchDataFromBackend(apiUrl, requestBody = {}) {
    try {
        const response = await fetch(window.location.origin + apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCsrfToken(), // Important for CSRF protection
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            throw new Error(`Network response was not ok: ${response.status}`);
        }

        return await response.json(); // Parse JSON response
    } catch (error) {
        console.error('Error fetching data:', error);
        return null; // Return null if fetch fails
    }
}

function renderData(productArray) {
    if (!productArray) return new Error("Product not found");

    let shop_product_container = document.getElementById('shopping_product_container')
    shop_product_container.innerHTML = ''
    productArray.forEach(element => {
        shop_product_container.innerHTML += `
        <div
                class="bg-white shadow relative rounded-lg p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
    
                <!-- Left Section: Product Info -->
                <div class="flex items-start gap-4">
                    <!-- Product Image -->
                    <img src="${window.location.origin + element.first_image}"
                        alt="Product Image" class="w-24 h-24 rounded-lg object-cover">
    
                    <div>
                        <!-- Product Name -->
                        <h2 class="text-lg font-semibold">${element.title}</h2>
                        <p class="text-sm font-bold text-green-600">In-Stock ${element.total_stock}</p>
                        <p class="text-sm text-wrap text-gray-600">${element.description}</p>
                        <!-- Quantity -->
                        <div class="flex items-center gap-2 mt-2">
                            <button onclick="minus(${element.id})" class="px-2 py-1 border rounded hover:bg-gray-200">-</button>
                            <input readonly class="px-2 w-12 text-center" type="number" name="quantity" value="1" id="product_quantity${element.id}">
                            <button onclick="plus(${element.id})" class="px-2 py-1 border rounded hover:bg-gray-200">+</button>
                        </div>
                    </div>
                </div>
    
                <!-- Right Section: Pricing -->
                <div class="flex flex-col items-end gap-2">
                    <div class="flex md:flex-col justify-between gap-3">
                        <!-- Real Price -->
                        <p class="text-gray-600 text-xl font-bold">Tk:${element.price}</p>
                        <!-- Discounted Price -->
                        <p class="text-xl font-bold text-green-600">Tk:-0</p>
    
                    </div>
                    <!-- Discount Coupon -->
                    <div class="flex items-center gap-2">
                        <input type="text" placeholder="Coupon Code" class="border rounded px-3 py-1 text-sm">
                        <button class="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Apply</button>
                    </div>
                </div>
                <img onclick="Remove(${element.id})" class=" absolute p-4 hover:scale-150 bg-white rounded-full -top-10 -right-6" src="${window.location.origin + '/static/icon/close.svg'}" alt="" srcset="">
            </div>
        `

    });
}

function TotalUpdate() {
    // dom access
    const a = document.getElementById('Sub_total_price').textContent
    const b = document.getElementById('Shop_discount').textContent
    const c = document.getElementById('Delivery_charge').textContent
    const total_price = document.getElementById('Total_price')

    const total = eval(a) - eval(b) + eval(c)
    total_price.textContent = total > 0 ? total : 'No product'
    return total
}

(async () => {
    if (localStorage.getItem('shopping_data')) {
        const sent_data = JSON.parse(localStorage.getItem('shopping_data'))

        const response = await fetchDataFromBackend('/json/product_shop', { 'data': sent_data })
        console.log(response);
        
        if (response.products) {
            renderData(response.products)

            response.products.forEach(element => {
                element['quantity'] = 1,
                element['cuppon'] = null
            });

            localStorage.setItem('sent_order_data', JSON.stringify(response.products))
            document.getElementById('Sub_total_price').textContent = getTotalPrice(response.products)

            TotalUpdate()
        }

    }
    else {
        
        let shop_product_container = document.getElementById('shopping_product_container')
        shop_product_container.innerHTML += '<div class="text-center text-xl text-red-500 italic"> No data found</div>'
    }
})()

function getTotalPrice(items) {
    return items.reduce((total, item) => {
        // Base cost
        let cost = item.price * item.quantity;

        // If discount exists, subtract it
        if (item.discount) {
            cost -= item.discount;
        }

        return total + cost;
    }, 0);
}



function Remove(id) {
    if (!localStorage.getItem('sent_order_data')) {
        return;
    }

    const data = JSON.parse(localStorage.getItem('sent_order_data'));

    // Filter out the item with the given id
    const updatedData = data.filter(item => item.id !== id);

    renderData(updatedData)

    document.getElementById('Sub_total_price').textContent = getTotalPrice(updatedData)


    // Save back to localStorage
    localStorage.setItem('sent_order_data', JSON.stringify(updatedData));

    // update navbar shop count and local storage
    document.getElementById('shopping_count').textContent = updatedData.length
    const shop_data = JSON.parse(localStorage.getItem('shopping_data'))
    const update_shop_data = shop_data.filter(item => item !== id);
    localStorage.setItem('shopping_data', JSON.stringify(update_shop_data))

    TotalUpdate()
}


function plus(id) {
    const input = document.getElementById(`product_quantity${id}`);
    let value = parseInt(input.value) || 0; // fallback if input is empty
    input.value = value + 1;

    if (localStorage.getItem('sent_order_data')) {
        const data = JSON.parse(localStorage.getItem('sent_order_data'))
        data.forEach(element => {
            if (element.id == id) {
                element['quantity'] = value + 1
            }

        });
        document.getElementById('Sub_total_price').textContent = getTotalPrice(data)
        TotalUpdate()
        localStorage.setItem('sent_order_data', JSON.stringify(data))
    }
}

function minus(id) {
    const input = document.getElementById(`product_quantity${id}`);
    let value = parseInt(input.value) || 0;
    if (value > 1) {
        input.value = value - 1;
    } else {
        input.value = 1; // safety check
    }

    if (localStorage.getItem('sent_order_data')) {
        const data = JSON.parse(localStorage.getItem('sent_order_data'))
        data.forEach(element => {
            if (element.id == id) {
                if (element['quantity'] > 1) {

                    element['quantity'] = value - 1
                }
                else {
                    element['quantity'] = 1
                }
            }

        });
        document.getElementById('Sub_total_price').textContent = getTotalPrice(data)
        TotalUpdate()
        localStorage.setItem('sent_order_data', JSON.stringify(data))
    }
}


document.getElementById("orderForm").addEventListener("submit", function (e) {
    // get data from localStorage
    let orderData = localStorage.getItem("sent_order_data");

    // set value to hidden input
    document.getElementById("make_order_input").value = orderData;

    // (optional) if no orderData found, prevent submit
    if (!orderData) {
        e.preventDefault();
        alert("No order data found!");
    }
});
