import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const hash = (pw: string) => bcrypt.hashSync(pw, 10);

async function main() {
  console.log("🌱 Seeding ResQConnect database...");

  // Wipe (child -> parent order) for idempotent re-seeds
  await db.resourceAllocation.deleteMany();
  await db.rescueOperation.deleteMany();
  await db.alert.deleteMany();
  await db.feedback.deleteMany();
  await db.incidentReport.deleteMany();
  await db.resource.deleteMany();
  await db.shelter.deleteMany();
  await db.disaster.deleteMany();
  await db.location.deleteMany();
  await db.user.deleteMany();

  // ---------- Users ----------
  const admin = await db.user.create({
    data: {
      name: "Ayush Kotian",
      email: "admin@resq.io",
      phone: "+91 98450 10001",
      password: hash("admin123"),
      role: "ADMIN",
    },
  });

  const responders = await Promise.all(
    [
      ["Prarthana N N", "responder@resq.io", "First Aid, Rescue Diving"],
      ["Shresht J Shetty", "shresht@resq.io", "Logistics, Heavy Rescue"],
      ["Praveen Bhat", "praveen@resq.io", "Medical, Coordination"],
    ].map(([name, email, skills]) =>
      db.user.create({
        data: {
          name,
          email,
          phone: "+91 98450 " + Math.floor(10000 + Math.random() * 89999),
          password: hash("responder123"),
          role: "RESPONDER",
          skills,
        },
      })
    )
  );

  const citizens = await Promise.all(
    [
      ["Ravi Kumar", "citizen@resq.io"],
      ["Meera Nair", "meera@resq.io"],
      ["Arjun Rao", "arjun@resq.io"],
      ["Fatima Sheikh", "fatima@resq.io"],
    ].map(([name, email]) =>
      db.user.create({
        data: {
          name,
          email,
          phone: "+91 90000 " + Math.floor(10000 + Math.random() * 89999),
          password: hash("citizen123"),
          role: "PUBLIC",
        },
      })
    )
  );

  // ---------- Locations ----------
  const mkLoc = (
    name: string,
    address: string,
    latitude: number,
    longitude: number,
    type: string
  ) =>
    db.location.create({
      data: { name, address, latitude, longitude, type },
    });

  const locations = await Promise.all([
    mkLoc("Riverside District", "Riverside Rd, Mangaluru", 12.8703, 74.8806, "DISASTER_SITE"),
    mkLoc("Coastal Belt Zone 4", "Panambur Beach Rd", 12.9539, 74.8011, "DISASTER_SITE"),
    mkLoc("Hillcrest Colony", "Kadri Hills, Mangaluru", 12.8908, 74.8560, "INCIDENT"),
    mkLoc("Central Community Hall", "MG Road, Mangaluru", 12.8654, 74.8425, "SHELTER"),
    mkLoc("Govt School Shelter", "Bejai Main Rd", 12.8790, 74.8489, "SHELTER"),
    mkLoc("North Relief Warehouse", "Baikampady Industrial Area", 12.9700, 74.8100, "RESOURCE_HUB"),
    mkLoc("Nitte Sports Complex", "Nitte, Karkala", 13.1830, 74.9430, "SHELTER"),
  ]);

  // ---------- Disasters ----------
  const flood = await db.disaster.create({
    data: {
      name: "Netravati River Flooding",
      type: "FLOOD",
      status: "ACTIVE",
      severity: 8,
      description:
        "Heavy monsoon rainfall has caused the Netravati river to overflow, submerging low-lying areas of the Riverside District. Evacuation is underway.",
      locationId: locations[0].id,
    },
  });

  const landslide = await db.disaster.create({
    data: {
      name: "Kadri Hills Landslide",
      type: "LANDSLIDE",
      status: "MONITORING",
      severity: 6,
      description:
        "Saturated soil on the Kadri slopes has triggered a partial landslide. Slope stability is being monitored for further movement.",
      locationId: locations[2].id,
    },
  });

  const cyclone = await db.disaster.create({
    data: {
      name: "Cyclone Vayu Coastal Warning",
      type: "HURRICANE",
      status: "ACTIVE",
      severity: 7,
      description:
        "A cyclonic storm is approaching the coastal belt with wind speeds up to 120 km/h. Coastal evacuation advisories issued.",
      locationId: locations[1].id,
    },
  });

  const resolvedQuake = await db.disaster.create({
    data: {
      name: "Tremor Event — Western Ghats",
      type: "EARTHQUAKE",
      status: "RESOLVED",
      severity: 4,
      description: "Magnitude 4.2 tremor recorded. No major structural damage. Operations closed.",
      startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
      endDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 16),
      locationId: locations[2].id,
    },
  });

  // ---------- Shelters ----------
  const shelters = await Promise.all([
    db.shelter.create({
      data: {
        name: "Central Community Shelter",
        capacity: 500,
        currentOccupancy: 342,
        facilities: "Food, Beds, Medical, Water, Sanitation",
        contactInfo: "Warden: +91 98450 22001",
        status: "OPEN",
        locationId: locations[3].id,
      },
    }),
    db.shelter.create({
      data: {
        name: "Govt School Relief Camp",
        capacity: 250,
        currentOccupancy: 250,
        facilities: "Food, Beds, Water",
        contactInfo: "Warden: +91 98450 22002",
        status: "FULL",
        locationId: locations[4].id,
      },
    }),
    db.shelter.create({
      data: {
        name: "Nitte Sports Complex Camp",
        capacity: 800,
        currentOccupancy: 120,
        facilities: "Food, Beds, Medical, Water, Sanitation, Power Backup",
        contactInfo: "Warden: +91 98450 22003",
        status: "OPEN",
        locationId: locations[6].id,
      },
    }),
  ]);

  // ---------- Resources ----------
  const resourceSeed: [string, string, number, string, number][] = [
    ["Emergency Food Packets", "FOOD", 1200, "packets", 200],
    ["Drinking Water", "WATER", 45, "kilo-litres", 50],
    ["First Aid Kits", "MEDICAL_SUPPLIES", 320, "kits", 100],
    ["Blankets", "CLOTHING", 780, "units", 150],
    ["Rescue Boats", "VEHICLES", 8, "boats", 3],
    ["Portable Generators", "EQUIPMENT", 14, "units", 5],
    ["Diesel Fuel", "FUEL", 30, "kilo-litres", 40],
    ["Tarpaulin Sheets", "SHELTER_MATERIALS", 95, "rolls", 100],
  ];
  const resources = await Promise.all(
    resourceSeed.map(([name, type, quantity, unit, threshold], i) =>
      db.resource.create({
        data: {
          name,
          type,
          quantity,
          unit,
          threshold,
          isAvailable: quantity > 0,
          locationId: locations[5].id,
          description: `Stocked at North Relief Warehouse.`,
        },
      })
    )
  );

  // ---------- Incident Reports ----------
  const incidentSeed: [string, string, string, string, string, number][] = [
    [
      "Family stranded on rooftop",
      "A family of 5 is stranded on the rooftop of a two-storey house near the river bank. Water level rising.",
      "CRITICAL",
      "IN_PROGRESS",
      flood.id,
      0,
    ],
    [
      "Blocked evacuation road",
      "Fallen trees and debris blocking the main evacuation route out of Hillcrest Colony.",
      "HIGH",
      "INVESTIGATING",
      landslide.id,
      2,
    ],
    [
      "Power lines down",
      "Live power lines fallen across the coastal road after high winds. Public safety hazard.",
      "HIGH",
      "REPORTED",
      cyclone.id,
      1,
    ],
    [
      "Medical emergency at shelter",
      "Elderly evacuee at Central Community Shelter needs urgent insulin and medical attention.",
      "MEDIUM",
      "RESOLVED",
      flood.id,
      3,
    ],
    [
      "Contaminated water supply",
      "Residents report discoloured tap water in the Riverside District. Possible contamination.",
      "MEDIUM",
      "REPORTED",
      flood.id,
      0,
    ],
  ];
  const incidents = await Promise.all(
    incidentSeed.map(([title, description, severity, status, disasterId, locIdx], i) =>
      db.incidentReport.create({
        data: {
          title,
          description,
          severity,
          status,
          disasterId,
          locationId: locations[locIdx].id,
          reporterId: citizens[i % citizens.length].id,
          resolvedAt: status === "RESOLVED" ? new Date() : null,
          reportedAt: new Date(Date.now() - 1000 * 60 * 60 * (i * 5 + 1)),
        },
      })
    )
  );

  // ---------- Rescue Operations ----------
  const op1 = await db.rescueOperation.create({
    data: {
      name: "Riverside Rooftop Evacuation",
      description: "Boat-based evacuation of stranded families in the Riverside District.",
      status: "IN_PROGRESS",
      teamName: "Alpha Rescue Unit",
      teamSize: 6,
      peopleRescued: 23,
      startTime: new Date(Date.now() - 1000 * 60 * 60 * 3),
      locationId: locations[0].id,
      leaderId: responders[0].id,
      disasterId: flood.id,
      incidentReportId: incidents[0].id,
      shelterId: shelters[0].id,
    },
  });

  const op2 = await db.rescueOperation.create({
    data: {
      name: "Hillcrest Road Clearance",
      description: "Clearing debris and fallen trees to restore the evacuation route.",
      status: "PLANNED",
      teamName: "Bravo Engineering Team",
      teamSize: 4,
      peopleRescued: 0,
      locationId: locations[2].id,
      leaderId: responders[1].id,
      disasterId: landslide.id,
    },
  });

  const op3 = await db.rescueOperation.create({
    data: {
      name: "Coastal Evacuation Drive",
      description: "Moving coastal residents to inland shelters ahead of the cyclone landfall.",
      status: "COMPLETED",
      teamName: "Charlie Coastal Unit",
      teamSize: 8,
      peopleRescued: 187,
      startTime: new Date(Date.now() - 1000 * 60 * 60 * 30),
      endTime: new Date(Date.now() - 1000 * 60 * 60 * 6),
      locationId: locations[1].id,
      leaderId: responders[2].id,
      disasterId: cyclone.id,
      shelterId: shelters[2].id,
    },
  });

  // ---------- Resource Allocations ----------
  await db.resourceAllocation.createMany({
    data: [
      { resourceId: resources[0].id, userId: responders[0].id, rescueOperationId: op1.id, quantity: 150, notes: "Food packets for evacuees" },
      { resourceId: resources[2].id, userId: responders[0].id, rescueOperationId: op1.id, quantity: 20, notes: "First aid for rescue team" },
      { resourceId: resources[4].id, userId: responders[0].id, rescueOperationId: op1.id, quantity: 3, notes: "Boats deployed" },
      { resourceId: resources[3].id, userId: responders[2].id, rescueOperationId: op3.id, quantity: 200, notes: "Blankets for coastal shelter" },
    ],
  });

  // ---------- Alerts ----------
  await db.alert.createMany({
    data: [
      {
        title: "Immediate Evacuation — Riverside District",
        message:
          "Water levels are rising rapidly. All residents of the Riverside District must evacuate to the Central Community Shelter immediately.",
        type: "EVACUATION",
        priority: "URGENT",
        target: "ALL",
        createdById: admin.id,
        disasterId: flood.id,
      },
      {
        title: "Cyclone Landfall Warning",
        message:
          "Cyclone Vayu expected to make landfall within 12 hours. Coastal residents should move inland and stay indoors.",
        type: "WEATHER_WARNING",
        priority: "HIGH",
        target: "PUBLIC",
        createdById: admin.id,
        disasterId: cyclone.id,
      },
      {
        title: "Shelter Space Available — Nitte Complex",
        message:
          "Nitte Sports Complex Camp has 680 spaces available with medical facilities. Directions available at the help desk.",
        type: "SHELTER_AVAILABLE",
        priority: "MEDIUM",
        target: "ALL",
        createdById: admin.id,
      },
      {
        title: "Volunteers & Boats Needed",
        message:
          "Additional rescue boats and trained volunteers requested for the Riverside evacuation. Responders please report to Alpha Unit.",
        type: "RESOURCE_NEEDED",
        priority: "HIGH",
        target: "RESPONDER",
        createdById: admin.id,
        disasterId: flood.id,
      },
    ],
  });

  // ---------- Feedback ----------
  await db.feedback.createMany({
    data: [
      {
        subject: "Quick response, thank you",
        message: "The rescue team reached us within the hour. Very grateful for the fast coordination.",
        category: "PRAISE",
        rating: 5,
        status: "REVIEWED",
        userId: citizens[0].id,
      },
      {
        subject: "Shelter needs more water",
        message: "The Govt School camp is running low on drinking water. Please restock.",
        category: "COMPLAINT",
        rating: 3,
        status: "PENDING",
        userId: citizens[1].id,
      },
      {
        subject: "Suggest SMS alerts",
        message: "It would help if alerts were also sent by SMS for people with limited internet.",
        category: "SUGGESTION",
        rating: 4,
        status: "PENDING",
        userId: citizens[2].id,
      },
    ],
  });

  console.log("✅ Seed complete.");
  console.log("\nDemo accounts (password in parentheses):");
  console.log("  Admin      → admin@resq.io      (admin123)");
  console.log("  Responder  → responder@resq.io  (responder123)");
  console.log("  Citizen    → citizen@resq.io    (citizen123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
