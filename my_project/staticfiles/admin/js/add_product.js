const pop = new Mr_mos_popup()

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
        category.innerHTML = '<option value="">Select a category</option>'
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

// =============== end category handel============


// ================== Image handel , show , remove start ===========================
// ================== Image handel , show , remove start ===========================

const imageInput = document.getElementById('image');
const imageContainer = document.getElementById('image_container');

let selectedFiles = []; // store files manually

imageInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    selectedFiles = [...selectedFiles, ...files]; // keep previous + new ones
    renderImages();
});

function renderImages() {
    imageContainer.innerHTML = ""; // clear container

    selectedFiles.forEach((file, index) => {
        const url = URL.createObjectURL(file);

        const card = document.createElement('div');
        card.className = "border rounded-lg p-3 bg-white shadow hover:shadow-md transition flex flex-col items-center relative";

        card.innerHTML = `
            <img src="${url}" alt="Product Image" class="w-32 h-32 object-cover rounded-md mb-2" />
            <div data-index="${index}" class="imgid absolute z-10 p-2 rounded-full bg-gray-200 -top-4 -right-4 cursor-pointer">
                <img src="/static/icon/close.svg" alt="Remove" />
            </div>
            <div class="text-sm text-gray-600 font-medium">#Image ${index + 1}</div>
        `;

        imageContainer.appendChild(card);
    });

    attachDeleteHandlers();
}

function attachDeleteHandlers() {
    const deleteButtons = document.querySelectorAll('.imgid');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.currentTarget.dataset.index;
            selectedFiles.splice(index, 1); // remove file from array
            renderImages(); // re-render
        });
    });
}



document.addEventListener("DOMContentLoaded", () => {
    const videoInput = document.getElementById("video");
    const videoPreview = document.getElementById("video_preview");
    const removeVideoBtn = document.getElementById("remove_video");

    // ✅ Show preview when a video is selected
    videoInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            videoPreview.src = url;
            videoPreview.style.display = "block";
            removeVideoBtn.classList.remove("hidden");
        }
    });

    // ✅ Remove video preview and clear input
    removeVideoBtn.addEventListener("click", () => {
        videoInput.value = "";
        videoPreview.src = "#";
        videoPreview.style.display = "none";
        removeVideoBtn.classList.add("hidden");
    });
});

// ============= end img ,video handle =========

// ================= cnacle btn functions ===========================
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