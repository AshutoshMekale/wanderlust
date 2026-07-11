const mongoose = require("mongoose");
const Listing = require("../models/listing");
const initData = require("../data");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("DB connected");
}

main()
    .then(async () => {
        await Listing.deleteMany({});

        const ownerId = new mongoose.Types.ObjectId("6a4e000325b893e5fbdf5a3d");

        const listings = initData.data.map((obj) => ({
            ...obj,
            owner: ownerId,
        }));

        await Listing.insertMany(listings);

        console.log("Data initialized");
        mongoose.connection.close();
    })
    .catch((err) => {
        console.log(err);
    });