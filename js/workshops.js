


async function loadWorkshops() {

    const grid = document.getElementById("workshops-grid");

    try {

        const response = await fetch("data/workshops.json");

        if (!response.ok) {
            throw new Error("Could not load workshops data");
        }

        const workshops = await response.json();

        workshops.forEach(workshop => {

            const card = document.createElement("article");
            card.className = "workshop-card";

            card.innerHTML = `
                <a
                    class="workshop-link"
                    href="workshop.html?id=${encodeURIComponent(workshop.id)}"
                >
                    <div class="workshop-image">
                        <img
                            src="${workshop.cover}"
                            alt="${workshop.title}"
                            loading="lazy"
                        >
                    </div>

                    <div class="workshop-info">
                        <h2>${workshop.title}</h2>
                        <p>${workshop.subtitle}</p>
                        <span>${workshop.year}</span>
                    </div>
                </a>
            `;

            grid.appendChild(card);

        });

    } catch (error) {

        console.error(error);

        grid.textContent = "Unable to load workshops.";

    }
}

loadWorkshops();
