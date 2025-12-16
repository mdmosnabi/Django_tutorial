let products = JSON.parse(localStorage.getItem("Product_data")) || [];
let activeIndex = -1;
let suggestions = [];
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
        let data = await response.json()
        products = data.products.map(item=>({
            ...item,
            seo:item.seo ? item.seo.split(',').map(s=>s.trim()):[]
        }))
        console.log(products);
        

        // return await response.json()
    } catch (error) {
        console.error('Error fetching data:', error);
        return null; // Return null if fetch fails
    }
}
fetchDataFromBackend(window.origin+'/json/product',{'message':'Product da ....'})

// ✅ 2. Get both input fields
const search_query_pc = document.getElementById('search_query_pc') || null;
const search_query_phon = document.getElementById('search_query_phon') || null;



// ✅ 3. Attach input event listeners
const inputs = [search_query_pc, search_query_phon].filter(Boolean);
inputs.forEach(input => {
    input.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        showSuggestions(query, input);
    });
});

// ✅ 4. Show suggestion results
function showSuggestions(query, input) {
    const suggestionBox = getSuggestionBox(input);

    if (query.length === 0) {
        suggestionBox.innerHTML = "";
        suggestionBox.classList.add("hidden");
        return;
    }

    const matchedProducts = products.filter(product =>
        product.seo.some(keyword => keyword.toLowerCase().includes(query))
    );

    renderSuggestions(matchedProducts, suggestionBox, query);
}

// ✅ 5. Render suggestion list
function renderSuggestions(results, box, query) {
    if (results.length === 0) {
        box.innerHTML = `<p class="px-3 py-2 text-gray-400">No results found</p>`;
        box.classList.remove("hidden");
        return;
    }

    suggestions = results.slice(0, 8); // keep for keyboard navigation

    box.innerHTML = suggestions
        .map(
            (product, index) => `
            <div 
                class="suggestion-item flex items-center gap-3 px-3 py-2 cursor-pointer transition-all duration-150 rounded hover:bg-gray-100" 
                data-id="${product.id}" 
                data-index="${index}"
            >
                <img src="${product.image}" alt="${product.title}" class="w-12 h-12 object-cover rounded">
                <div class="flex flex-col">
                <p class="font-semibold text-gray-800">${highlightMatch(product.title, query)}</p>
                <div class="flex flex-wrap gap-1 mt-1">
                    ${product.seo
                    .map(
                        (tag) =>
                            `<span class="text-xs text-green-500 hover:text-black cursor-pointer tag-item" data-tag="${tag}">${highlightMatch(tag, query)},</span>`
                    )
                    .join("")}
                </div>
                </div>
            </div>
            `
        )
        .join("");



    box.classList.remove("hidden");


    addSuggestionListeners()
}

function addSuggestionListeners() {
    document.querySelectorAll(".suggestion-item").forEach((item) => {
        item.addEventListener("click", () => {
            const id = item.getAttribute("data-id");
            window.location.href = `/product_detail/${id}/`;
        });
    });

    document.querySelectorAll(".tag-item").forEach((tag) => {
        tag.addEventListener("click", (e) => {
            e.stopPropagation();
            const query = tag.getAttribute("data-tag");
            window.location.href = `/search_page/?query=${encodeURIComponent(query)}`;
        });
    });
}

document.addEventListener("keydown", (e) => {
    const items = document.querySelectorAll(".suggestion-item");
    if (items.length === 0) {
        if (e.key === "Enter") {
            const input_pc = document.getElementById('search_query_pc').value.trim()
            if (input_pc.length > 2) {
                window.location.href = `/search_page/?query=${input_pc}`;
            }
            else {
                alert(' Type something more than 2 charater')

            }
        }
        return
    };

    if (e.key === "ArrowDown") {
        activeIndex = (activeIndex + 1) % items.length;
        updateActiveItem(items);
    } else if (e.key === "ArrowUp") {
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        if (activeIndex < 0) activeIndex = 0

        updateActiveItem(items);
    } else if (e.key === "Enter" && activeIndex >= 0) {
        const id = items[activeIndex].getAttribute("data-id");
        window.location.href = `/product_detail/${id}/`;
    }
});

document.getElementById('search_btn_id').addEventListener('click', () => {
    const input_pc = document.getElementById('search_query_pc').value.trim()
    if (input_pc.length > 2) {
        window.location.href = `/search_page/?query=${input_pc}`;
    }
    else {
        alert(' Type something more than 2 charater')
    }
})

function updateActiveItem(items) {
    items.forEach((item, index) => {
        if (index === activeIndex) {
            item.classList.add("bg-blue-100");
            item.scrollIntoView({ block: "nearest" });
        } else {
            item.classList.remove("bg-blue-100");
        }
    });
}

// ✅ 6. Create suggestion box dynamically
function getSuggestionBox(input) {
    let box = input.nextElementSibling;
    if (!box || !box.classList.contains("suggestion-box")) {
        box = document.createElement("div");
        box.className = "suggestion-box absolute w-full bg-white border border-gray-200 rounded shadow hidden z-50 max-h-60 overflow-y-auto";
        input.parentNode.insertBefore(box, input.nextSibling);
    }
    return box;
}

// ✅ 7. Highlight matched text
function highlightMatch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, `<span class="bg-yellow-200">$1</span>`);
}