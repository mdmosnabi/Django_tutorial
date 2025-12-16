
//  ################## app functions ####################

let locations = [];

(async () => {
    try {
        const res = await fetch(`${window.location.origin}/json/locations`); // 🔁 Replace with your actual endpoint URL
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

        const data = await res.json();
        locations = data;
    } catch (error) {
        console.error("❌ Failed to fetch locations:", error);
    }
})();

function up_dis_sub() {
    let district_all_b = [];
    let sub_district_all_b = [];

    let district_all_s = [];
    let sub_district_all_s = [];

    try {
        const dis_selector_b = document.querySelectorAll('.biller_dis_id') || [];
        const dis_selector_s = document.querySelectorAll('.shipping_dis_id') || [];

        const sub_dis_selector_b = document.querySelectorAll('.biller_sub_dis_id') || [];
        const sub_dis_selector_s = document.querySelectorAll('.shipping_sub_dis_id') || [];

        // ✅ Assign them correctly
        district_all_b = dis_selector_b;
        district_all_s = dis_selector_s;

        sub_district_all_b = sub_dis_selector_b;
        sub_district_all_s = sub_dis_selector_s;

    } catch (error) {
        console.error("Error selecting district elements:", error);
    }

    function work(array_dom, is_district = true) {
        if (locations.length === 0) return; // No data, exit

        array_dom.forEach(element => {
            const id = parseInt(element.textContent.trim()); // Get ID from element

            let name = "";

            if (is_district) {
                // Find district by ID
                const district = locations.find(d => d.id === id);
                if (district) name = district.name;
            } else {
                // Find subdistrict by ID
                // Loop through all districts and their subdistricts
                for (let district of locations) {
                    const sub = district.subdistricts.find(s => s.id === id);
                    if (sub) {
                        name = sub.name;
                        break;
                    }
                }
            }

            element.textContent = name || "Unknown"; // Fallback if not found
        });
    }

    // Usage
    work(district_all_b, true);
    work(district_all_s, true);

    work(sub_district_all_b, false);
    work(sub_district_all_s, false);


}

// #################### dynamicaly handel DOM sections #############


async function productlist(order_id, e) {
    const list_selector = document.getElementById(order_id);

    // ✅ Toggle visibility and button text
    if (list_selector.classList.contains('hidden')) {
        list_selector.classList.remove('hidden');
        e.textContent = 'Close Details';
        return
    }
    if (!list_selector.hasAttribute('data-loaded')) {
        try {
            const pop = new Mr_mos_popup();
            pop.show({
                title: "Please wait a Moment",
                message: "We are trying to featch data ..",
                type: "success",
                animation: "zoom-in",
                is_instan_off : true,
            });

            const res = await fetch(`${window.location.origin}/profile/productlist_view/${order_id}/`);

            if (res.redirected) {
                console.warn("⚠️ The request was redirected:", res.url);
            }

            const html = await res.text();

            // ✅ Inject HTML content
            const a = list_selector.innerHTML
            list_selector.innerHTML = html + a;
            e.textContent = 'Close Details';

            // ✅ Set a custom attribute to prevent re-fetching next time
            list_selector.setAttribute('data-loaded', 'true');

            up_dis_sub()

            pop.hide(true)

        } catch (err) {
            console.error("❌ Fetch error:", err);
        }
    }
    else {
        list_selector.classList.add('hidden');
        e.textContent = 'View Details';
    }
}

function hide(order_id) {
    const e = document.getElementById('view_details_btn')
    const list_selector = document.getElementById(order_id);

    list_selector.classList.add('hidden');
    e.textContent = 'View Details';
    return

}

