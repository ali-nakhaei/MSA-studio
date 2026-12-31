

async function loadWorkshop() {

    const content = document.getElementById("workshop-content");

    const params = new URLSearchParams(window.location.search);
    const workshopId = params.get("id");

    try {

        const response = await fetch("data/workshops.json");

        if (!response.ok) {
            throw new Error("Data could not be loaded");
        }

        const workshops = await response.json();

        const workshop = workshops.find(
            item => item.id === workshopId
        );

        if (!workshop) {
            content.textContent = "Workshop not found.";
            return;
        }

        document.title = `${workshop.title} | MSA Studio`;

        content.innerHTML = `
            <div class="workshop-detail-header">

                <h1>${workshop.title}</h1>

                <h2>${workshop.subtitle}</h2>

                <span>${workshop.year}</span>

            </div>

            <div class="workshop-cover">
                <img src="${workshop.cover}" alt="${workshop.title}">
            </div>

            <div class="workshop-description">
                <p>${workshop.description}</p>
            </div>

            <div class="workshop-gallery"></div>
        `;

        const gallery = content.querySelector(".workshop-gallery");

        workshop.images.forEach(image => {

            const img = document.createElement("img");

            img.src = image;
            img.alt = workshop.title;
            img.loading = "lazy";

            gallery.appendChild(img);

        });

    } catch (error) {

        console.error(error);

        content.textContent = "Unable to load workshop.";

    }
}

loadWorkshop();
