const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

// Load environment variables
dotenv.config();

// Import models
const User = require("./models/User");
const Resource = require("./models/Resource");
const EmergencyRequest = require("./models/EmergencyRequest");

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("✅ MongoDB Connected");
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error.message);
        process.exit(1);
    }
};

// Sample users
const users = [
    {
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
        phone: "9876543210",
        roles: ["borrower"],
        location: {
            type: "Point",
            coordinates: [-74.006, 40.7128],
            formattedAddress: "123 Main St, New York, NY",
        },
        verification: {
            isEmailVerified: true,
            isPhoneVerified: true,
        },
    },
    {
        name: "Sarah Smith",
        email: "sarah@example.com",
        password: "password123",
        phone: "9876543211",
        roles: ["borrower"],
        location: {
            type: "Point",
            coordinates: [-118.243683, 34.052235],
            formattedAddress: "456 Oak Ave, Los Angeles, CA",
        },
        verification: {
            isEmailVerified: true,
            isPhoneVerified: true,
        },
    },
    {
        name: "Mike Johnson",
        email: "mike@example.com",
        password: "password123",
        phone: "9876543212",
        roles: ["borrower"],
        location: {
            type: "Point",
            coordinates: [-87.629799, 41.878113],
            formattedAddress: "789 Pine Rd, Chicago, IL",
        },
        verification: {
            isEmailVerified: true,
            isPhoneVerified: true,
        },
    },
];

// Sample resources
const resourcesData = [
    {
        title: "Professional Power Drill",
        description:
            "18V cordless drill with multiple bits. Perfect for home improvement projects. Includes battery and charger.",
        category: "tools",
        condition: "excellent",
        pricing: {
            depositRequired: true,
            depositAmount: 50,
            estimatedValue: 150,
            rentalFee: 5,
            feeType: "hourly",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Driveway Parking Space",
        description:
            "Secure parking space available near downtown. Covered and well-lit. CCTV surveillance.",
        category: "parking",
        condition: "excellent",
        pricing: {
            depositRequired: false,
            estimatedValue: 5000,
            rentalFee: 20,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Quiet Study Room",
        description:
            "Private study room with desk, chair, and good lighting. WiFi included. Perfect for students.",
        category: "study_room",
        condition: "excellent",
        pricing: {
            depositRequired: false,
            estimatedValue: 2000,
            rentalFee: 8,
            feeType: "hourly",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Gas Lawn Mower",
        description:
            "Self-propelled gas lawn mower in great condition. Easy to use and very efficient.",
        category: "tools",
        condition: "good",
        pricing: {
            depositRequired: true,
            depositAmount: 75,
            estimatedValue: 300,
            rentalFee: 25,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "4-Person Camping Tent",
        description:
            "Spacious tent for 4 people. Waterproof and includes ground sheet. Perfect for weekend camping.",
        category: "sports",
        condition: "excellent",
        pricing: {
            depositRequired: true,
            depositAmount: 75,
            estimatedValue: 200,
            rentalFee: 20,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Folding Tables & Chairs Set",
        description:
            "Set of 4 folding tables and 20 chairs. Perfect for parties and events. Clean and well-maintained.",
        category: "event_equipment",
        condition: "good",
        pricing: {
            depositRequired: true,
            depositAmount: 150,
            estimatedValue: 400,
            rentalFee: 40,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Professional Camera Kit",
        description:
            "DSLR camera with 2 lenses, tripod, and camera bag. Perfect for photography enthusiasts.",
        category: "electronics",
        condition: "excellent",
        pricing: {
            depositRequired: true,
            depositAmount: 400,
            estimatedValue: 1200,
            rentalFee: 50,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Mountain Bike",
        description:
            "21-speed mountain bike in excellent condition. Perfect for trails and city riding. Helmet included.",
        category: "sports",
        condition: "excellent",
        pricing: {
            depositRequired: true,
            depositAmount: 150,
            estimatedValue: 500,
            rentalFee: 25,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Pressure Washer",
        description:
            "Electric pressure washer, great for cleaning driveways, decks, and vehicles. Includes different nozzles.",
        category: "tools",
        condition: "good",
        pricing: {
            depositRequired: true,
            depositAmount: 80,
            estimatedValue: 250,
            rentalFee: 30,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
    {
        title: "Projector & Screen",
        description:
            "HD projector with 100-inch portable screen. Perfect for movie nights and presentations.",
        category: "electronics",
        condition: "excellent",
        pricing: {
            depositRequired: true,
            depositAmount: 200,
            estimatedValue: 600,
            rentalFee: 35,
            feeType: "daily",
        },
        availability: {
            type: "scheduled",
        },
        status: "available",
    },
];

// Sample emergencies
const emergenciesData = [
    {
        resourceType: "power_backup",
        urgencyLevel: "critical",
        description: "Power outage in our building since last night. Need a generator urgently for medical equipment at home.",
        location: { type: "Point", coordinates: [77.2090, 28.6139], address: "Block 4, Sector 12, New Delhi" },
        contactInfo: { phone: "9876543210" },
        duration: { estimatedHours: 12 },
        status: "open",
    },
    {
        resourceType: "wheelchair",
        urgencyLevel: "high",
        description: "My father had a fall and needs a wheelchair temporarily for 2-3 days until we arrange one.",
        location: { type: "Point", coordinates: [72.8777, 19.0760], address: "Green Park, Mumbai" },
        contactInfo: { phone: "9876543211" },
        duration: { estimatedHours: 72 },
        status: "open",
    },
    {
        resourceType: "tools",
        urgencyLevel: "medium",
        description: "Water pipe burst at home, need a pipe wrench and plumber tools ASAP to stop the leak.",
        location: { type: "Point", coordinates: [77.5946, 12.9716], address: "Koramangala, Bangalore" },
        contactInfo: { phone: "9876543212" },
        duration: { estimatedHours: 6 },
        status: "open",
    },
];

// Seed function
const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing data
        console.log("🗑️  Clearing existing data...");
        await User.deleteMany({});
        await Resource.deleteMany({});
        await EmergencyRequest.deleteMany({});

        // Create users
        console.log("👤 Creating users...");
        const createdUsers = [];
        for (const userData of users) {
            const user = await User.create(userData);
            createdUsers.push(user);
        }
        console.log(`✅ Created ${createdUsers.length} users`);

        // Create resources
        console.log("📦 Creating resources...");
        const createdResources = [];
        for (let i = 0; i < resourcesData.length; i++) {
            const resourceData = resourcesData[i];
            resourceData.owner = createdUsers[i % createdUsers.length]._id;
            resourceData.location =
                createdUsers[i % createdUsers.length].location;
            const resource = await Resource.create(resourceData);
            createdResources.push(resource);
        }
        console.log(`✅ Created ${createdResources.length} resources`);

        // Create emergencies
        console.log("🚨 Creating emergency requests...");
        for (let i = 0; i < emergenciesData.length; i++) {
            emergenciesData[i].requester = createdUsers[i % createdUsers.length]._id;
            await EmergencyRequest.create(emergenciesData[i]);
        }
        console.log(`✅ Created ${emergenciesData.length} emergency requests`);

        console.log("\n🎉 Database seeded successfully!");
        console.log("\n📝 Sample Login Credentials:");
        console.log("Email: john@example.com");
        console.log("Password: password123\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding database:", error);
        process.exit(1);
    }
};

// Run the seed function
seedDatabase();
