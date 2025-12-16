console.log('ok');
const pop = new Mr_mos_popup()
const csrfToken = document.querySelector('meta[name="csrf_token"]').content;
const catergory_main = document.querySelectorAll('.category_main')
const catergory_sub = document.querySelectorAll('.category_sub')

catergory_main.forEach(element => {
    element.addEventListener('click', (e) => {
        const id = element.dataset.id
        pop.show({
            title: "Are you sure?",
            message: "Do you want to delete this item?",
            type: "warning",
            animation: "slide-up",
            buttons: [
                { text: "No", class: "cancel", onClick: () => console.log("Canceled") },
                {
                    text: "Yes",
                    class: "ok",
                    onClick: () => {
                        const categoryId = id;
                        if (!categoryId) return
                        const form = document.createElement("form");
                        form.method = "POST";
                        form.action = `/admin_main/add_category/${categoryId}/`;

                        // Add CSRF token
                        if (csrfToken) {
                            const csrfInput = document.createElement("input");
                            csrfInput.type = "hidden";
                            csrfInput.name = "csrfmiddlewaretoken";
                            csrfInput.value = csrfToken;
                            form.appendChild(csrfInput);
                        }

                        // Spoof DELETE method
                        const methodInput = document.createElement("input");
                        methodInput.type = "hidden";
                        methodInput.name = "_method";
                        methodInput.value = "DELETE";
                        form.appendChild(methodInput);

                        document.body.appendChild(form);
                        form.submit();
                    }
                }

            ]
        });
    })
});

catergory_sub.forEach(element => {
    element.addEventListener('click', (e) => {
        const id = element.dataset.id
        pop.show({
            title: "Are you sure?",
            message: "Do you want to delete this item?",
            type: "warning",
            animation: "slide-up",
            buttons: [
                { text: "No", class: "cancel", onClick: () => console.log("Canceled") },
                {
                    text: "Yes",
                    class: "ok",
                    onClick: () => {
                        const categoryId = id;
                        if (!categoryId) return
                        const form = document.createElement("form");
                        form.method = "POST";
                        form.action = `/admin_main/del_sub_cate/${categoryId}/`;

                        // Add CSRF token
                        if (csrfToken) {
                            const csrfInput = document.createElement("input");
                            csrfInput.type = "hidden";
                            csrfInput.name = "csrfmiddlewaretoken";
                            csrfInput.value = csrfToken;
                            form.appendChild(csrfInput);
                        }

                        // Spoof DELETE method
                        const methodInput = document.createElement("input");
                        methodInput.type = "hidden";
                        methodInput.name = "_method";
                        methodInput.value = "DELETE";
                        form.appendChild(methodInput);

                        document.body.appendChild(form);
                        form.submit();
                    }
                }

            ]
        });
    })
});
