// backend/server.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { v4: uuid } = require("uuid");

const app = express();

// Prisma client – force correct DB user if .env somehow fails
const prisma = new PrismaClient({
  datasources: {
    db: {
      url:
        process.env.DATABASE_URL ||
        "postgresql://muhammadmemon@localhost:5432/medyou_db?schema=public",
    },
  },
});

const PORT = 4000;

// Allow Vite dev server to talk to this API
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// In-memory session store (mock auth)
const sessions = new Map(); // token -> accountId

function normalizeHealthCard(hc) {
  return (hc || "").replace(/\s+/g, "").toUpperCase();
}

function sanitizeAccount(account, patient) {
  const hc = patient.healthCard;
  return {
    id: account.id,
    email: account.email,
    phone: account.phone,
    closestPharmacy: account.closestPharmacy,
    patient: {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      dateOfBirth: patient.dateOfBirth,
      healthCardMasked:
        hc.slice(0, 3) + " **** " + hc.slice(-3),
    },
  };
}

/**
 * Seed demo patients & data:
 * - ABC1234567  -> Sara Test (plus demo login account)
 * - ON99887766  -> Alex Chen (diabetes + hypertension)
 * - BC44556677  -> Maria Singh (asthma + migraine)
 *
 * Only Sara has a pre-made account (demo@medyou.ca).
 * The others are just patient records. When you sign up
 * with those health cards, the new MedYou account links
 * to the existing patient + prescriptions + history.
 */
async function ensureDemoData() {
  const seeds = [
    {
      healthCard: "ABC1234567",
      firstName: "Sara",
      lastName: "Test",
      dateOfBirth: new Date("1999-04-12"),
      prescriptions: [
        {
          drug: "Metformin",
          strength: "500 mg",
          directions: "Take 1 tablet twice daily with meals",
          startDate: new Date("2024-01-10"),
          prescribingProvider: "Dr. Patel",
          pharmacyName: "Shoppers Drug Mart - Dundas & Mississauga Rd",
        },
        {
          drug: "Ventolin HFA",
          strength: "100 mcg",
          directions: "2 puffs as needed for shortness of breath",
          startDate: new Date("2023-11-02"),
          prescribingProvider: "Dr. Lee",
          pharmacyName: "Shoppers Drug Mart - Dundas & Mississauga Rd",
        },
      ],
      history: [
        {
          type: "diagnosis",
          description: "Type 2 Diabetes",
          recordedAt: new Date("2022-09-01"),
          source: "Family physician EMR",
        },
        {
          type: "allergy",
          description: "Penicillin (rash)",
          recordedAt: new Date("2018-03-15"),
          source: "Hospital record",
        },
      ],
      // Also create demo login account for this patient
      createDemoAccount: true,
      demoEmail: "demo@medyou.ca",
      demoPassword: "Demo1234!",
      demoPhone: "647-555-0000",
      demoPharmacy: "Shoppers Drug Mart - Dundas & Mississauga Rd",
    },
    {
      healthCard: "ON99887766",
      firstName: "Alex",
      lastName: "Chen",
      dateOfBirth: new Date("1988-07-23"),
      prescriptions: [
        {
          drug: "Jardiance",
          strength: "10 mg",
          directions: "Take 1 tablet once daily in the morning",
          startDate: new Date("2023-09-15"),
          prescribingProvider: "Dr. Kaur",
          pharmacyName: "Rexall - Mississauga Rd",
        },
        {
          drug: "Ramipril",
          strength: "5 mg",
          directions: "Take 1 capsule at bedtime",
          startDate: new Date("2022-11-05"),
          prescribingProvider: "Dr. Kaur",
          pharmacyName: "Rexall - Mississauga Rd",
        },
      ],
      history: [
        {
          type: "diagnosis",
          description: "Hypertension",
          recordedAt: new Date("2020-03-10"),
          source: "Family physician EMR",
        },
        {
          type: "lab",
          description: "Elevated A1C (7.9%)",
          recordedAt: new Date("2023-08-30"),
          source: "Outpatient lab",
        },
      ],
    },
    {
      healthCard: "BC44556677",
      firstName: "Maria",
      lastName: "Singh",
      dateOfBirth: new Date("1995-01-05"),
      prescriptions: [
        {
          drug: "Flovent Diskus",
          strength: "125 mcg",
          directions: "1 inhalation twice daily",
          startDate: new Date("2021-05-12"),
          prescribingProvider: "Dr. Rahman",
          pharmacyName: "Loblaw Pharmacy - Downtown",
        },
        {
          drug: "Sumatriptan",
          strength: "50 mg",
          directions: "Take 1 tablet at onset of migraine, may repeat once",
          startDate: new Date("2022-02-20"),
          prescribingProvider: "Dr. Rahman",
          pharmacyName: "Loblaw Pharmacy - Downtown",
        },
      ],
      history: [
        {
          type: "diagnosis",
          description: "Mild persistent asthma",
          recordedAt: new Date("2019-10-01"),
          source: "Respiratory clinic",
        },
        {
          type: "diagnosis",
          description: "Migraine without aura",
          recordedAt: new Date("2021-01-15"),
          source: "Neurology clinic",
        },
      ],
    },
  ];

  console.log("🔧 Seeding mock patient data…");

  for (const seed of seeds) {
    const hc = seed.healthCard;
    let patient = await prisma.patient.findUnique({
      where: { healthCard: hc },
    });

    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          healthCard: hc,
          firstName: seed.firstName,
          lastName: seed.lastName,
          dateOfBirth: seed.dateOfBirth,
          prescriptions: {
            create: seed.prescriptions,
          },
          history: {
            create: seed.history,
          },
        },
      });
      console.log(`  • Seeded patient ${seed.firstName} (${hc})`);
    }

    // If this seed also defines a demo login account, make sure it exists
    if (seed.createDemoAccount) {
      const existingAccount = await prisma.account.findUnique({
        where: { email: seed.demoEmail },
      });

      if (!existingAccount) {
        await prisma.account.create({
          data: {
            patientId: patient.id,
            email: seed.demoEmail,
            phone: seed.demoPhone,
            passwordHash: seed.demoPassword, // plain text for demo only
            closestPharmacy: seed.demoPharmacy,
          },
        });
        console.log(
          `  • Created demo login for ${seed.firstName}: ${seed.demoEmail}`
        );
      }
    }
  }

  console.log("\n📋 Preloaded health card numbers for demo linking:");
  console.log("  - ABC1234567  (Sara Test – also has demo login)");
  console.log("  - ON99887766  (Alex Chen – link by signing up)");
  console.log("  - BC44556677  (Maria Singh – link by signing up)\n");

  console.log("Demo login ready:");
  console.log("  email:    demo@medyou.ca");
  console.log("  password: Demo1234!");
}

// --- Auth middleware ---

async function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  const [, token] = auth.split(" ");

  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized (missing or invalid token)." });
  }

  const accountId = sessions.get(token);
  const account = await prisma.account.findUnique({ where: { id: accountId } });
  if (!account) {
    return res.status(401).json({ error: "Session account not found." });
  }

  req.account = account;
  next();
}

// --- Routes ---

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "MedYou mock API running with Postgres+Prisma" });
});

// Signup – links to existing seeded patient if health card matches
app.post("/api/signup", async (req, res) => {
  const { fullName, healthCard, closestPharmacy, phone, email, password } = req.body;

  if (!fullName || !healthCard || !phone || !email || !password) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  const normHC = normalizeHealthCard(healthCard);
  const [firstName, ...rest] = fullName.trim().split(" ");
  const lastName = rest.join(" ");

  try {
    // If a patient already exists with this health card (from seed),
    // link to that. Otherwise create a new, empty patient record.
    let patient = await prisma.patient.findUnique({
      where: { healthCard: normHC },
    });

    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          healthCard: normHC,
          firstName: firstName || "Unknown",
          lastName: lastName || "",
        },
      });
    }

    const existingAccount = await prisma.account.findUnique({
      where: { email },
    });

    if (existingAccount) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const account = await prisma.account.create({
      data: {
        patientId: patient.id,
        email,
        phone,
        passwordHash: password, // TODO: hash in real app
        closestPharmacy,
      },
    });

    const token = `mock-${uuid()}`;
    sessions.set(token, account.id);

    return res.status(201).json({
      token,
      account: sanitizeAccount(account, patient),
    });
  } catch (err) {
    console.error("Signup error", err);
    return res.status(500).json({ error: "Internal error during signup." });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const account = await prisma.account.findUnique({
      where: { email },
    });

    if (!account || account.passwordHash !== password) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const patient = await prisma.patient.findUnique({
      where: { id: account.patientId },
    });

    const token = `mock-${uuid()}`;
    sessions.set(token, account.id);

    res.json({
      token,
      account: sanitizeAccount(account, patient),
    });
  } catch (err) {
    console.error("Login error", err);
    res.status(500).json({ error: "Internal error during login." });
  }
});

// Prescriptions
app.get("/api/me/prescriptions", requireAuth, async (req, res) => {
  try {
    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: req.account.patientId },
    });
    res.json({ prescriptions });
  } catch (err) {
    console.error("Prescriptions error", err);
    res.status(500).json({ error: "Could not fetch prescriptions." });
  }
});

// History
app.get("/api/me/history", requireAuth, async (req, res) => {
  try {
    const history = await prisma.medicalHistory.findMany({
      where: { patientId: req.account.patientId },
    });
    res.json({ history });
  } catch (err) {
    console.error("History error", err);
    res.status(500).json({ error: "Could not fetch history." });
  }
});

// Debug: lookup patient by health card
app.get("/api/mock/patient-by-healthcard/:healthCard", async (req, res) => {
  const hc = normalizeHealthCard(req.params.healthCard);
  try {
    const patient = await prisma.patient.findUnique({
      where: { healthCard: hc },
      include: {
        prescriptions: true,
        history: true,
      },
    });

    if (!patient) {
      return res.status(404).json({ error: "No patient found with that health card." });
    }

    res.json(patient);
  } catch (err) {
    console.error("Mock lookup error", err);
    res.status(500).json({ error: "Error looking up patient." });
  }
});

// Start server
async function start() {
  await ensureDemoData();
  app.listen(PORT, () => {
    console.log(`MedYou mock API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
