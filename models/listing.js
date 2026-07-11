const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Review = require("./review");
const { types } = require("joi");
const listingSchema = new Schema({
    title: String,
    description: String,
    image: {
        url: String,
        filename: String,
    },
    price: Number,
    location: String,
    country: String,

    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point",
        },
        coordinates: {
            type: [Number],
            default: [0, 0],
        },
    },
   
    reviews: [
    {
        type: Schema.Types.ObjectId,
        ref: "Review",
    },
],

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});

listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({
            _id: { $in: listing.reviews },
        });
    }
});

module.exports = mongoose.model("Listing", listingSchema);