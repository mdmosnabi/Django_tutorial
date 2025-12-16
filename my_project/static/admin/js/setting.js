// variable and objects
const pop = new Mr_mos_popup()
document.querySelectorAll('.product_set_caro').forEach(item => {
    item.addEventListener('click', () => {
        const id = item.dataset.id
        pop.show({
            title: "Are you sure?",
            message: "Do you want to set this item?",
            type: "warning",
            animation: "scale-up",
            buttons: [
                { text: "No", class: "cancel", onClick: () => console.log("Canceled") },
                {
                    text: "Yes", class: "ok", onClick: () => {
                        window.location.href = `/admin_main/form_caro/${id}/`
                    }
                }
            ]
        });

    })
})

document.querySelectorAll('.caro_remove').forEach(item => {
    item.addEventListener('click', () => {
        const id = item.dataset.id
        pop.show({
            title: "Are you sure?",
            message: "Do you want to remove this item?",
            type: "warning",
            animation: "scale-up",
            buttons: [
                { text: "No", class: "cancel", onClick: () => console.log("Canceled") },
                {
                    text: "Yes", class: "ok", onClick: () => {
                        window.location.href = `/admin_main/remove_caro/${id}/`
                    }
                }
            ]
        });

    })
})
