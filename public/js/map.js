console.log("Leaflet:", typeof L);
console.log("Listing:", listing);
console.log("Geometry:", listing.geometry);
if (listing.geometry && listing.geometry.coordinates.length === 2) {

    const coordinates = listing.geometry.coordinates;

    const map = L.map("map").setView(
        [coordinates[1], coordinates[0]],
        13
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
        }
    ).addTo(map);

    L.marker([coordinates[1], coordinates[0]])
        .addTo(map)
        .bindPopup(`<b>${listing.title}</b><br>${listing.location}`)
        .openPopup();

} else {

    document.getElementById("map").innerHTML =
        "<p>No location coordinates available for this listing.</p>";

}