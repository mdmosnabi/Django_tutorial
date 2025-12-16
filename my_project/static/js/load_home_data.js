
//=============================  start all nesasary  function for this applicatons ==============================
//=============================  It's work only when call it  ==============================
const pop = new Mr_mos_popup();

function executeIfTimePassed(key, interval, callback) {
    const now = Date.now(); // current timestamp in ms
    const lastTime = parseInt(localStorage.getItem(key)) || 0;

    if (now - lastTime > interval) {
        // Enough time has passed → execute callback
        callback();

        // Update localStorage with current time
        localStorage.setItem(key, now);
    } else {
        console.log(`Not enough time passed. Wait ${interval - (now - lastTime)}ms`);
    }
}

executeIfTimePassed(
    '1stTimepopup',
    (6 * 60 * 60 * 1000),// 6 hour
    () => {

        pop.show({
            title: "Welcome to Banglabazers",
            type: "warning",
            animation: "slide-up",
            buttons: [
                { text: "Close", class: "cancel", onClick: () => console.log("Canceled") },
            ]
        });
    }
)

// get category name by id 
function getNameById(data) {
    // Get categories array from localStorage
    const cate = JSON.parse(localStorage.getItem("categories")) || [];
    const categories = cate.categories

    if (!Array.isArray(categories)) {
        console.error("categories is not an array:", categories);
        return null;
    }

    const { category, sub_category } = data;

    if (category && category !== false) {
        // Find category by id
        const cat = categories.find(c => c.id === category);
        return cat ? cat.name : null;
    }

    if (sub_category && sub_category !== false) {
        // Find subcategory inside all categories
        for (const cat of categories) {
            if (cat.subcategories) {
                const sub = cat.subcategories.find(s => s.id === sub_category);
                if (sub) return sub.name;
            }
        }
    }

    return null; // not found
}

// Function to get CSRF Token
function getCsrfToken() {
    const tokenMeta = document.querySelector('meta[name="csrf_token"]');
    return tokenMeta ? tokenMeta.getAttribute('content') : '';
}

// Function to make a POST request (async)
async function fetchDataFromBackend(apiUrl, requestBody = {}) {
    try {
        const response = await fetch(apiUrl, {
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

// Rander Product in Product continer
function renderData(dataArray) {
    let container
    try {
        container = document.getElementById('home_product_container');
    } catch (error) {
        return new Error('I am fail')
    }
    container.innerHTML = ''; // Clear old content

    dataArray.forEach(item => {
        let a = ''
        for (let index = 0; index < 5; index++) {
            if (Math.ceil(eval(item.avg_review)) <= index) {
                a += '<span class="text-slate-300">★</span>'
            } else {
                a += '<span>★</span>'
            }
        }
        container.innerHTML += `
        <article id="product_card_home" class="group rounded-2xl border overflow-hidden hover:shadow-lg transition">
        <a href="/product_detail/${item.id}/"
          <div class="relative">
            <img src="${window.location.origin + item.images[0].img}" alt="Smartphone" class="h-40 md:h-44 w-full object-cover">
            <span class="absolute top-2 left-2 px-2 py-0.5 text-xs rounded-full bg-emerald-600 text-white">${item.extra}</span>
            <span class="absolute top-2 right-2 px-2 py-0.5 text-xs rounded-full ${item.total_stock <= 0 ? 'bg-red-500' : 'bg-emerald-500'} text-white">${item.total_stock <= 0 ? 'Out of Stock' : 'In-stock'}</span>
          </div>
          </a>
          <div class="p-3 md:p-4 space-y-2">
          <a href="/product_detail/${item.id}/"
            <h3 class="font-semibold line-clamp-1 text-black">${item.name}</h3>
            <div class="flex items-center gap-2">
              <span class="text-lg font-bold text-black">Tk:${item.price}</span>
              <span class="text-sm text-green-500 font-semibold">sold. ${item.price}</span>
            </div>
            <div class="flex items-center gap-1 text-amber-500" aria-label="Rated ${item.avg_review} out of 5">
              ${a}
              <span class="ml-1 text-xs text-slate-500">${item.avg_review}</span>
            </div>
            </a>
            <button onclick="AddToCart(${item.id}, this)" class="w-full py-2 rounded-xl bg-indigo-600 text-white font-medium group-hover:bg-indigo-700">Add to Cart</button>
          </div>
        </article>
        `
    });
}

// ======================================================
// Function to check localStorage and fetch if not present
// ======================================================
// This ensures we minimize unnecessary network requests.
// Data is cached in localStorage for future use.
async function checkLocalStorageAndRender(apiUrl, storageKey, requestBody = {}) {
    try {
        const cachedData = localStorage.getItem(storageKey);

        if (cachedData) {
            renderData(JSON.parse(cachedData));
        } else {
            const freshData = await fetchDataFromBackend(apiUrl, requestBody);

            if (freshData) {
                localStorage.setItem(storageKey, JSON.stringify(freshData.products));
                renderData(freshData.products);
            } else {
                console.warn('No data received from backend.');
            }
        }
    } catch (error) {
        console.error('Error accessing localStorage or rendering data:');
    }
}

// ====================================== End All nessary functions . thats work after call ==================
// ====================================== End All nessary functions . thats work after call ==================


// ==================================================== Start filter products ================================
// ==================================================== Start filter products ================================
// ==================================================== Start filter products ================================
function sortProducts(products, criteria) {
    let sorted = [...products]; // clone to avoid mutating original

    switch (criteria) {
        case "low-to-high":
            sorted.sort((a, b) => a.price - b.price);
            break;
        case "high-to-low":
            sorted.sort((a, b) => b.price - a.price);
            break;
        case "newest":
            sorted.sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at)
            );
            break;
        case "popular":
            sorted.sort((a, b) => parseFloat(b.avg_review) - parseFloat(a.avg_review));
        default:
            break;
    }

    return sorted;
}

function filterByRating(products, minRating) {
    if (!minRating) return products; // no filter applied
    return products.filter(p => parseFloat(p.avg_review) >= minRating);
}

// =====================================
// Load from LocalStorage + Apply Sorting
// =====================================
function loadAndRenderProducts(id = 1) {
    const rawData = localStorage.getItem("Product_data");
    if (!rawData) {
        console.warn("No products found in localStorage!");
        return;
    }

    let products = JSON.parse(rawData);

    const ratingInput = document.querySelector('input[name="r"]:checked');
    const sortCriteria = document.getElementById(`${id == 2 ? 'sort-select2' : 'sort-select'}`).value;

    const minRating = ratingInput ? parseFloat(ratingInput.value) : null;
    products = filterByRating(products, minRating);

    const sortedProducts = sortProducts(products, sortCriteria);

    renderData(sortedProducts);
}

function filterByCategory(is_render = false) {
    const rawData = localStorage.getItem("Product_data");
    if (!rawData) return [];

    const products = JSON.parse(rawData);

    // Collect all checked category IDs
    const checkedValues = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => parseInt(cb.value));

    if (checkedValues.length === 0) {
        return products; // no filter applied, return all
    }

    // Filter products by category
    const filtered = products.filter(p => checkedValues.includes(p.category));

    // Render products
    if (is_render) {
        renderData(filtered);
    }

    return filtered;
}

function filterByPrice(minValue, maxValue) {
    const rawData = localStorage.getItem("Product_data");
    if (!rawData) return [];

    const products = JSON.parse(rawData);

    // Ensure min/max are numbers or fallback defaults
    const min = Number(minValue) || 0;
    const max = Number(maxValue) || Number.MAX_SAFE_INTEGER;

    return products.filter(p => p.price >= min && p.price <= max);
}


// ===================================  add event listener for  filter data ========================
document.getElementById("category-btn-apply").addEventListener("click", () => {
    filterByCategory(true);
});

document.getElementById("category-btn-apply2").addEventListener("click", () => {
    filterByCategory(true);
});


document.getElementById("price-btn-apply").addEventListener("click", () => {
    const min = document.getElementById('min_price_value').value;
    const max = document.getElementById('max_price_value').value;

    const filtered = filterByPrice(min, max);
    renderData(filtered); // reuse your render function
});
document.getElementById("price-btn-apply2").addEventListener("click", () => {
    const min = document.getElementById('min_price_value2').value;
    const max = document.getElementById('max_price_value2').value;

    const filtered = filterByPrice(min, max);
    renderData(filtered); // reuse your render function
});
document.getElementById("sort-select").addEventListener("change", loadAndRenderProducts);
document.getElementById("rating-filter").addEventListener("change", loadAndRenderProducts);

document.getElementById("sort-select2").addEventListener("change", () => { loadAndRenderProducts(2) });
document.getElementById("rating-filter2").addEventListener("change", loadAndRenderProducts);


// ==================================================== end of all filter  actions============================
// ==================================================== end of all filter  actions============================
// ==================================================== end of all filter  actions============================
// ==================================================== end of all filter  actions============================



// ================ defult call for , Home page , cagegory page , Search results =========================
// ================ defult call for , Home page , cagegory page , Search results =========================

async function Home_page_call() {
    const apiUrl = '/json/product'; // Replace with your actual backend endpoint
    const storageKey = 'Product_data';  // Unique key for localStorage

    await checkLocalStorageAndRender(apiUrl, storageKey, { filter: 'active' });

    const freshData = await fetchDataFromBackend(apiUrl, { filter: 'active' });
    if (freshData) {
        localStorage.setItem(storageKey, JSON.stringify(freshData.products));
    }
    // defult filter render
    await loadAndRenderProducts()
}

// category view functions
async function category_page_call() {
    const apiUrl = '/json/category/product'; // Replace with your actual backend endpoint
    const storageKey = 'Product_data';  // Unique key for localStorage
    try {
        let category = false, sub_category = false;
        try {
            category = document.getElementById('hidden_category_num').value
            category = eval(category)
        } catch (error) {
        }
        try {
            sub_category = document.getElementById('hidden_sub_category_num').value
            sub_category = eval(sub_category)
        } catch (error) {
        }


        const freshData = await fetchDataFromBackend(apiUrl, { 'category': category, 'sub_category': sub_category });

        if (freshData.products) {
            localStorage.setItem(storageKey, JSON.stringify(freshData.products));
            renderData(freshData.products)

            // set big title
            const b = document.getElementById('big_title')
            const c = getNameById({ 'category': category, 'sub_category': sub_category })
            b.textContent = `Category for : ${c}`
        }
    } catch (error) {
        console.error(error)
    }


}

async function search_page_call() {
    const apiUrl = '/json/search'; // Replace with your actual backend endpoint
    const storageKey = 'Product_data';  // Unique key for localStorage
    try {
        let search = null
        try {
            search = document.getElementById('search_query').value

        } catch (error) {
        }

        if (!search) return;

        const freshData = await fetchDataFromBackend(apiUrl, { 'query': search });

        if (freshData.products) {
            localStorage.setItem(storageKey, JSON.stringify(freshData.products));
            renderData(freshData.products)
        }
        if (freshData.message) {
            console.log(freshData.message);
            document.getElementById('home_product_container').innerHTML = `<h1>${freshData.message}</h1>`

        }
        const b = document.getElementById('big_title')
        b.textContent = `Search for : ${search}`

    } catch (error) {
        console.error(error)
    }


}


// on dom reload defult load data
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const page_type = document.getElementById('hidden_page_code').value
        if (page_type == 'Home_page') {
            await Home_page_call()
        }
        else if (page_type == 'Category_page') {
            await category_page_call()
        }
        else if (page_type == 'Search_page') {
            await search_page_call()
        }

    } catch (error) {

        await Home_page_call()
    }

});

// ===================================== end of defult call or load product data ====================
// ===================================== end of defult call or load product data ====================


// ====================== Add to chart functons ===========================
function AddToCart(id, e) {
    e.disabled = true
    e.textContent = 'Check Cart'



    let data = []
    if (localStorage.getItem('shopping_data')) {
        data = JSON.parse(localStorage.getItem('shopping_data'))
    }

    if (!data.includes(id)) {
        data.push(id)
    }

    localStorage.setItem('shopping_data', JSON.stringify(data))

    document.getElementById('shopping_count').textContent = data.length
    // document.getElementById('dataField-shopping').value = JSON.stringify(data)

    pop.show({
        title: "Check Your Cart",
        message: "Your product add to chart has been saved successfully.",
        type: "success",
        animation: "zoom-in",
        autoClose : true,
        autoCloseTime:5000,
        buttons: [
            { text: "Close", class: "cancel", onClick: () => console.log("Add chart") },
            { text: "Cart", class: "ok", onClick: () => {
                window.location.href = '/shop'
            } },
        ]
    });

}



