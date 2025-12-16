// ==================== nesseary application variable ===============
const pop = new Mr_mos_popup()
const csrfToken = document.querySelector('meta[name="csrf_token"]').content;


// ==================== nesseary application functions ===============
async function fetchData(path) {
    try {
        // Ensure domain doesn’t end with "/" and path starts with "/"
        const url = `${window.location.origin}/${path}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
}

// ======== =========== Start Category handel ========
// ======== =========== Start Category handel ========

let category = document.getElementById('category')

async function getCategory() {
    let data = null
    if (!localStorage.getItem('categories')) {
        data = await fetchData('json/category')
        localStorage.setItem('categories', JSON.stringify(data))
    }
    else if (localStorage.getItem('categories')) {
        data = JSON.parse(localStorage.getItem('categories'))
    }

    if (data != null) {
        data.categories.forEach(element => {
            category.innerHTML += `
            <option value="${element.id}">${element.name}</option>
            `
        });
    }

}

getCategory()

category.addEventListener('change', () => {
    const sub_category_selector = document.getElementById('sub_category');
    const data = JSON.parse(localStorage.getItem('categories')).categories || [];

    if (category.value === '') return;

    // Find selected category object by ID
    const sub_category = data.find(item => item.id == category.value);
    sub_category_selector.innerHTML = `<option value="">Select Sub Category</option>`; // clear old options

    console.log('54545', sub_category);
    if (!sub_category) return;


    // Add new subcategories
    sub_category.subcategories.forEach(element => {
        sub_category_selector.innerHTML += `
            <option value="${element.id}">${element.name}</option>
        `;
    });
});

// =================================== end category handel============================
// =================================== end category handel============================


function delete_Product(Id) {
    pop.show({
        title: "Are you sure?",
        message: "Do you want to delete this item?",
        type: "warning",
        animation: "slide-up",
        buttons: [
            { text: "Cancel", class: "cancel", onClick: () => console.log("Canceled") },

            {
                text: "Delete", class: "ok", onClick: () => {
                    const csrf = document.getElementsByName('csrfmiddlewaretoken')[0].value
                    fetch(`/admin_main/productlist/${Id}/`, {
                        method: "DELETE",
                        headers: {
                            "X-CSRFToken": csrf,
                            "Content-Type": "application/json",
                        },
                    })
                        .then(response => {
                            if (response.ok) {
                                pop.show({
                                    title: "Delete Successfull",
                                    message: "Do you want to go home?",
                                    type: "warning",
                                    animation: "zoom-in",
                                    buttons: [
                                        { text: "Cancel", class: "cancel", onClick: () => { window.location.reload() } },
                                        {
                                            text: "Ok", class: "ok", onClick: () => {
                                                window.location.href = '/admin_main/'
                                            }
                                        }
                                    ]
                                });
                            } else {
                                pop.show({
                                    title: "Delete Fail",
                                    message: "Do you want to go home?",
                                    type: "warning",
                                    animation: "zoom-in",
                                    buttons: [
                                        { text: "Cancel", class: "cancel", onClick: () => { window.location.reload() } },
                                        {
                                            text: "Ok", class: "ok", onClick: () => {
                                                window.location.href = '/admin_main/'
                                            }
                                        }
                                    ]
                                });
                            }
                        })
                        .catch(err => {
                            console.error("Error deleting product:", err);
                        });
                }
            }
        ]
    });
}


document.getElementById('deletebtn').addEventListener('click', (e) => {
    e.preventDefault();
    const id = e.target.dataset.id; // ✅ get data-id
    delete_Product(id);
});

document.getElementById('canclebtn').addEventListener('click', (e) => {
    e.preventDefault();
    pop.show({
        title: "Are you want to cancle?",
        message: "Not save for Cancle",
        type: "warning",
        animation: "zoom-in",
        buttons: [
            { text: "Cancel", class: "cancel", onClick: () => { window.location.href = '/admin_main/' } },
            {
                text: "Save", class: "ok", onClick: () => {
                    document.getElementsByTagName('form')[0].submit();
                }
            }
        ]
    });
});

const is_digital = document.querySelector('input[name="is_digital"]');

is_digital.addEventListener('change', (e) => {
    if (is_digital.checked) {
        is_digital.value = 'True';
    } else {
        is_digital.value = 'False';
    }
});


//  ============================== image Delete start =======================
//  ============================== image Delete start =======================

const imgids = document.querySelectorAll('.imgid')
function delete_img(id) {
    fetch(`/admin_main/img/${id.trim()}`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrfToken,
            'Content-Type': 'application/json',
        },
    })
        .then(response => {
            if (response.ok) {
                pop.show({
                    title: "Your image delete successfully",
                    message: "Are you want to stil edit ?",
                    type: "warning",
                    animation: "scale-up",
                    buttons: [
                        {
                            text: "Yes", class: "ok", onClick: () => {
                                const img = document.getElementById(`img${id}`)
                                img.classList.add('hidden')
                            }
                        },
                        { text: "No", class: "ok", onClick: () => window.location.href = '/admin_main/' }
                    ]
                });
            } else {
                pop.show({
                    title: "😔😔Sorry😔😔",
                    message: `Image delete fail.${response.message}`,
                    type: "error",
                    animation: "bounce-center",
                });
            }
        })
        .catch(err => console.error('Error:', err));
}
imgids.forEach((item) => {
    item.addEventListener('click', (e) => {
        const id = item.dataset.ids;
        pop.show({
            title: "Are you sure?",
            message: "Do you want to delete this item?",
            type: "warning",
            animation: "slide-bottom",
            buttons: [
                { text: "Cancel", class: "cancel", onClick: () => console.log("Canceled") },
                { text: "Delete", class: "ok", onClick: () => delete_img(id) }
            ]
        });
    })
})

// =========================== == end Image Delete ==============
// =========================== == end Image Delete ==============


// ================== non important =========
/*

function collectFormData() {
    const fields = document.querySelectorAll('input[name], textarea[name]');
    const data = {};

    fields.forEach(field => {
        data[field.name] = field.value;
    });

    console.log(data);
}
collectFormData()

*/
