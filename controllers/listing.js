const Listing = require("../models/listing");
const axios = require("axios");
module.exports.index = async (req, res) => {
    const listings = await Listing.find({});
    res.render("listings/index", { listings });
};

// Render New Form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new");
};

// Show Listing
module.exports.showListings = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate("owner")
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        });

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    res.render("listings/show", { listing });
};

// Create Listing
module.exports.createListings = async (req, res) => {
    const newListing = new Listing(req.body.listing);

    // Save logged-in user as owner
    newListing.owner = req.user._id;

    // Save uploaded image
    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }
const response = await axios.get(
    "https://nominatim.openstreetmap.org/search",
    {
        params: {
            q: `${req.body.listing.location}, ${req.body.listing.country}`,
            format: "json",
            limit: 1,
        },
        headers: {
            "User-Agent": "wanderlust-project",
        },
    }
);

if (response.data.length > 0) {
    newListing.geometry = {
        type: "Point",
        coordinates: [
            parseFloat(response.data[0].lon),
            parseFloat(response.data[0].lat),
        ],
    };
}
    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect(`/listings/${newListing._id}`);
};

// Render Edit Form
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }
        let originalImageUrl=listing.image.url;
      originalImageUrl=  originalImageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit", { listing ,originalImageUrl});
};

// Update Listing
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true, runValidators: true }
    );

    // Update image if uploaded
    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    // Geocode location every time
    const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
            params: {
                q: `${listing.location}, ${listing.country}`,
                format: "json",
                limit: 1,
            },
            headers: {
                "User-Agent": "wanderlust-project",
            },
        }
    );

    if (response.data.length > 0) {
        listing.geometry = {
            type: "Point",
            coordinates: [
                parseFloat(response.data[0].lon),
                parseFloat(response.data[0].lat),
            ],
        };
    }

    await listing.save();

    req.flash("success", "Listing Updated Successfully!");
    res.redirect(`/listings/${id}`);
};
// Delete Listing
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    await Listing.findByIdAndDelete(id);

    req.flash("success", "Listing Deleted Successfully!");
    res.redirect("/listings");
};