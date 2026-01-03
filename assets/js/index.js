const apiURL = "https://api.nasa.gov/planetary/apod?api_key=";
const planetURL = 'https://solar-system-opendata-proxy.vercel.app/api/planets';
const apiKey = "3p4OPeVtCm4KmcZamayjqMtAZKLuDASIWPOpFk14";
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const bgBlack = document.querySelector(".black-div");
const todaySpace = document.getElementById("todaySpace");
const navlaunches = document.getElementById("navlaunches");
const planets = document.getElementById("planets");
const todaySection = document.getElementById("today-in-space");
const launchesSection = document.getElementById("launches");
const planetsSection = document.getElementById("planetsSection");
const launchesGrid = document.getElementById("launches-grid");
const loader = document.getElementById("loader");
const earthDataStatic = {
   englishName: "Earth",
   image: "assets/images/earth.png",
   description: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water, mostly by oceans, seas, gulfs, and other salt-water bodies, but also by lakes, rivers, and other fresh water, which together constitute the hydrosphere.",
   semimajorAxis: 149600000,
   meanRadius: 6371,
   mass: { massValue: 5.97, massExponent: 24 },
   density: 5.51,
   sideralOrbit: 365.25,
   sideralRotation: 24,
   moons: [{ name: "Moon" }],
   gravity: 9.8,
   discoveredBy: "Known since antiquity",
   discoveryDate: "Ancient",
   bodyType: "Planet",
   perihelion: 147100000,
   aphelion: 152100000,
   eccentricity: 0.0167,
   inclination: 0,
   axialTilt: 23.44,
   avgTemp: 15,
   escape: 11.2
};
function showLoader() {
   loader.classList.remove("hidden");
}
function hideLoader() {
   loader.classList.add("hidden");
}
async function displayHome() {
   showLoader();
   try {
      const response = await fetch(`${apiURL}${apiKey}`);
      const data = await response.json();
      document.getElementById("apod-image").src = data.url;
      document.getElementById("apod-image").alt = data.title;
      document.getElementById("apod-title").textContent = data.title;
      document.getElementById("apod-explanation").textContent = data.explanation;
      document.getElementById("apod-date-detail").textContent = data.date;
      document.getElementById("apod-copyright").textContent =
         data.copyright || "Public Domain";
      document.getElementById("apod-media-type").textContent = data.media_type;
      document.getElementById("apod-date-info").textContent = data.date;
      document.getElementById(
         "apod-date"
      ).textContent = `Astronomy Picture of the Day - ${data.date}`;
      const dateInput = document.getElementById("apod-date-input");
      dateInput.value = data.date;
      dateInput.max = data.date;
   } catch (error) {
      console.error("Error fetching APOD:", error);
   } finally {
      hideLoader();
   }
}
displayHome();
async function displayLaunchesSection() {
   try {
      const res = await fetch(`${apiURL}${apiKey}`);
      const data = await res.json();
      const featured = document.getElementById("featured-launch");
      featured.innerHTML = `
      <div class="bg-slate-800/30 border border-slate-700 rounded-3xl p-6">
        <h3 class="text-2xl font-bold mb-3">${data.title}</h3>
        <p class="text-slate-300 mb-4">${data.explanation}</p>
        <p class="text-sm text-slate-400 mb-4">${data.date}</p>
        <img src="${data.url}" alt="${data.title}" class="rounded-xl w-full max-h-[400px] object-cover">    </div>    `;
      const gridRes = await fetch(`${apiURL}${apiKey}&count=6`);
      const gridData = await gridRes.json();
      const grid = document.getElementById("launches-grid");
      grid.innerHTML = "";
      gridData.forEach(item => {
         if (item.media_type !== "image") return;
         grid.innerHTML += `
        <div class="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
          <img src="${item.url}" class="h-48 w-full object-cover">
          <div class="p-4">
            <h4 class="font-bold mb-2">${item.title}</h4>
            <p class="text-sm text-slate-400">
              ${item.explanation.slice(0, 100)}...
            </p>
            <p class="text-xs text-slate-500 mt-2">${item.date}</p>
          </div>
        </div>
      `;
      });
   } catch (err) {
      console.error(err);
   } finally {
      hideLoader();
   }
}
function formatValue(value, unit = "") {
   return value !== null && value !== undefined ? value + unit : "N/A";
}
async function displayPlanets() {
   try {
      const response = await fetch(planetURL);
      const data = await response.json();
      const planetsData = data.bodies.filter(p => p.isPlanet);
      const planetCards = document.querySelectorAll(".planet-card");
      planetCards.forEach(card => {
         const planetId = card.dataset.planetId;
         card.addEventListener("click", () => {
            if (planetId.toLowerCase() === "earth") {
               fillPlanetDetails(earthDataStatic);
               return;
            }
            const planet = planetsData.find(e => e.id.toLowerCase() === planetId.toLowerCase());
            if (!planet) {
               console.warn("Planet not found:", planetId);
               return;
            }
            fillPlanetDetails(planet);
         });
      });
   } catch (error) {
      console.error("Error fetching planets:", error);
   } finally {
      hideLoader();
   }
}
function fillPlanetDetails(p) {
   document.getElementById("planet-detail-name").textContent = p.englishName || p.name || "Unknown";
   document.getElementById("planet-detail-image").src = p.image || "assets/images/placeholder.png";
   document.getElementById("planet-detail-description").textContent = p.description || "No description available";
   document.getElementById("planet-distance").textContent = formatValue(p.semimajorAxis || p.aphelion || 0, " km");
   document.getElementById("planet-radius").textContent = formatValue(p.meanRadius || p.polarRadius || 0, " km");
   document.getElementById("planet-mass").textContent = p.mass
      ? `${p.mass.massValue} × 10^${p.mass.massExponent} kg`
      : p.massValue && p.massExponent
         ? `${p.massValue} × 10^${p.massExponent} kg`
         : "N/A";
   document.getElementById("planet-density").textContent = formatValue(p.density, " g/cm³");
   document.getElementById("planet-orbital-period").textContent = formatValue(p.sideralOrbit || p.orbitalPeriod, " days");
   document.getElementById("planet-rotation").textContent = formatValue(p.sideralRotation || p.rotationPeriod, " hours");
   if (p.moons && Array.isArray(p.moons)) {
      document.getElementById("planet-moons").textContent = p.moons.length;
   } else {
      document.getElementById("planet-moons").textContent = 0;
   }
   document.getElementById("planet-gravity").textContent = formatValue(p.gravity, " m/s²");
   document.getElementById("planet-discoverer").textContent = p.discoveredBy || "Unknown";
   document.getElementById("planet-discovery-date").textContent = p.discoveryDate || "Unknown";
   document.getElementById("planet-body-type").textContent = p.bodyType || p.type || "Planet";
   document.getElementById("planet-perihelion").textContent = formatValue(p.perihelion || p.argPeriapsis || 0, " km");
   document.getElementById("planet-aphelion").textContent = formatValue(p.aphelion || p.aphelion || 0, " km");
   document.getElementById("planet-eccentricity").textContent = formatValue(p.eccentricity, "");
   document.getElementById("planet-inclination").textContent = formatValue(p.inclination || p.inclination || 0, "°");
   document.getElementById("planet-axial-tilt").textContent = formatValue(p.axialTilt || p.axialtilt || 0, "°");
   document.getElementById("planet-temp").textContent = formatValue(p.avgTemp, "°C");
   document.getElementById("planet-escape").textContent = formatValue(p.escape, " m/s");
};
sidebarToggle.addEventListener("click", () => {
   sidebar.classList.toggle("sidebar-open");
   bgBlack.classList.remove("d-none");
});
bgBlack.addEventListener("click", () => {
   sidebar.classList.remove("sidebar-open");
   bgBlack.classList.add("d-none");
});

todaySpace.addEventListener("click", (e) => {
   showLoader();
   displayHome();
   e.preventDefault();
   todaySpace.classList.remove("text-slate-300", "hover:bg-slate-800");
   todaySpace.classList.add("bg-blue-500/10", "text-blue-400");
   navlaunches.classList.remove("bg-blue-500/10", "text-blue-400");
   navlaunches.classList.add("text-slate-300", "hover:bg-slate-800");
   planets.classList.remove("bg-blue-500/10", "text-blue-400");
   planets.classList.add("text-slate-300", "hover:bg-slate-800");
   sidebar.classList.toggle("sidebar-open");
   bgBlack.classList.add("d-none");
   todaySection.classList.remove("hidden");
   launchesSection.classList.add("hidden");
   planetsSection.classList.add("hidden");
});
navlaunches.addEventListener("click", (e) => {
   showLoader();
   displayLaunchesSection();
   e.preventDefault();
   navlaunches.classList.remove("text-slate-300", "hover:bg-slate-800");
   navlaunches.classList.add("bg-blue-500/10", "text-blue-400");
   todaySpace.classList.remove("bg-blue-500/10", "text-blue-400");
   todaySpace.classList.add("text-slate-300", "hover:bg-slate-800");
   planets.classList.remove("bg-blue-500/10", "text-blue-400");
   planets.classList.add("text-slate-300", "hover:bg-slate-800");
   sidebar.classList.toggle("sidebar-open");
   bgBlack.classList.add("d-none");
   todaySection.classList.add("hidden");
   launchesSection.classList.remove("hidden");
   planetsSection.classList.add("hidden");
});
planets.addEventListener("click", (e) => {
   showLoader();
   displayPlanets();
   e.preventDefault();
   planets.classList.remove("text-slate-300", "hover:bg-slate-800");
   planets.classList.add("bg-blue-500/10", "text-blue-400");
   todaySpace.classList.remove("bg-blue-500/10", "text-blue-400");
   todaySpace.classList.add("text-slate-300", "hover:bg-slate-800");
   navlaunches.classList.remove("bg-blue-500/10", "text-blue-400");
   navlaunches.classList.add("text-slate-300", "hover:bg-slate-800");
   sidebar.classList.toggle("sidebar-open");
   bgBlack.classList.add("d-none");
   todaySection.classList.add("hidden");
   launchesSection.classList.add("hidden");
   planetsSection.classList.remove("hidden");
});