
// Simple carousel (no dependency)
const track = document.getElementById('carouselTrack');
const dots = Array.from(document.querySelectorAll('.dot'));
let index = 0;

function updateCarousel() {
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, i) => d.className = `dot h-2 w-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/60'}`);
}

document.getElementById('prevSlide').addEventListener('click', () => {
    index = (index + 2) % dots.length;
    updateCarousel();
});
document.getElementById('nextSlide').addEventListener('click', () => {
    index = (index + 1) % dots.length;
    updateCarousel();
});

// Auto-advance every 6s
setInterval(() => { index = (index + 1) % dots.length; updateCarousel(); }, 6000);

// Initialize
updateCarousel();

console.log(dots);
