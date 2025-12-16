/* ===========================
   Mr_mos_popup.js
   =========================== */

class Mr_mos_popup {
    constructor() {
        this.popup = null;
        this.autoCloseTimer = null;
    }

    show({
        message = "",
        title = "",
        type = "info", // success, error, warning, info
        animation = "fade-in", // fade-in, slide-up, zoom-in
        autoClose = false,
        autoCloseTime = 3000,
        is_instan_off = false,
        buttons = [] // [{ text: "OK", class: "ok", onClick: () => {} }]
    } = {}) {

        // Remove existing popup if present
        this.hide();

        // Create popup element
        this.popup = document.createElement("div");
        this.popup.className = `mr-mos-popup ${type} ${animation}`;

        // Add content
        this.popup.innerHTML = `
      <h3>${title}</h3>
      <p>${message}</p>
      <div class="buttons"></div>
    `;

        // Append to body
        document.body.appendChild(this.popup);

        // Add buttons if provided
        const btnContainer = this.popup.querySelector(".buttons");
        if (buttons.length > 0) {
            buttons.forEach(({ text, class: btnClass = "ok", onClick }) => {
                const btn = document.createElement("button");
                btn.textContent = text;
                btn.className = btnClass;
                btn.addEventListener("click", () => {
                    if (onClick && typeof onClick === "function") onClick();
                    this.hide();
                });
                btnContainer.appendChild(btn);
            });
            if (autoClose) {
                this.autoCloseTimer = setTimeout(() => this.hide(), autoCloseTime);
            }
        }

        else {
            // Auto-close if no buttons
            if (!autoClose && !is_instan_off) {
                this.autoCloseTimer = setTimeout(() => this.hide(), autoCloseTime);
            }
        }

        // Show popup
        requestAnimationFrame(() => {
            this.popup.classList.add("show");
        });
    }

    hide(is_instan_off = false) {
        if (is_instan_off) {

            this.popup.classList.remove("show");
            if (this.popup && this.popup.parentNode) {
                this.popup.parentNode.removeChild(this.popup);
            }
            this.popup = null;
            if (this.autoCloseTimer) clearTimeout(this.autoCloseTimer);
            return
        }
        else if (this.popup) {
            this.popup.classList.remove("show");
            setTimeout(() => {
                if (this.popup && this.popup.parentNode) {
                    this.popup.parentNode.removeChild(this.popup);
                }
                this.popup = null;
                if (this.autoCloseTimer) clearTimeout(this.autoCloseTimer);
            }, 10); // match transition
        }
    }
}

/* ===========================
   Example usage:
   ===========================

   const pop = new Popup();

   // Auto-close example
   pop.show({
     title: "Success!",
     message: "Your data has been saved successfully.",
     type: "success", 
     animation: "slide-bottom"
   });

    // ============ classsss animations ============
    .fade-in → opacity fade

    .slide-up → from bottom

    .zoom-in → center zoom

    .slide-left → from left

    .slide-right → from right

    .bounce-center → pop/bounce effect

    .slide-top → from top

    .scale-up → scale from 0 → 1

    .slide-bottom → from bottom with mid movement

    .rotate-in → rotate from -90° to 0

   // With buttons
   pop.show({
     title: "Are you sure?",
     message: "Do you want to delete this item?",
     type: "warning",
     animation: "slide-bottom",
     buttons: [
       { text: "Cancel", class: "cancel", onClick: () => console.log("Canceled") },
       { text: "Delete", class: "ok", onClick: () => console.log("Deleted!") }
     ]
   });

*/

window.Mr_mos_popup = Mr_mos_popup; // Optional: make it globally accessible
