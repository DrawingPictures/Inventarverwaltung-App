import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient, Role } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('TestPasswort123!', 10);

  // 1. 30 User anlegen (idempotent über skipDuplicates)
  const usersData = Array.from({ length: 30 }, (_, index) => {
    const num = index + 1;
    return {
      email: `user${num}@example.local`,
      password: hashedPassword,
      name: `Test Nutzer ${num}`,
      role: num === 1 ? Role.ADMIN : Role.STAFF,
    };
  });

  await prisma.user.createMany({
    data: usersData,
    skipDuplicates: true,
  });

  // 2. 30 Companies anlegen
  const companyNames = [
    'RuhrTech Solutions GmbH',
    'Schwerte Logistik & Werk',
    'Westfalen Cloud Systems',
    'Helweg Maschinenbau',
    'RheinMetallics KG',
    'Dortmund Data Labs',
    'Hagen Präzision GmbH',
    'Münsterland Software AG',
    'Sauerland Energy GmbH',
    'Bochum IoT Works',
    'Essen Supply Chain GmbH',
    'Unna Verpackungstechnik',
    'Iserlohn Metallwaren',
    'Arnsberg Holz & Bau',
    'Hamm Transport GmbH',
    'Lünen Automation Systems',
    'Kamen Elektronik Vertrieb',
    'Witten Industrie Service',
    'Herdecke Medizintechnik',
    'Fröndenberg Papier & Druck',
    'Bergkamen Chemie & Labor',
    'Castrop-Rauxel Baugeräte',
    'Soest Agrar & Technik',
    ' Lippstadt Lichttechnik',
    'Meschede Fahrzeugbau',
    'Sundern Haushalt & Werk',
    'Warstein Getränke & Logistik',
    'Brilon Forst & Technik',
    'Olpe Stahlbau GmbH',
    'Siegen Sensorik & Steuer',
  ];

  // Nur anlegen, falls noch weniger als 30 Companies existieren
  const existingCompanies = await prisma.company.findMany();
  if (existingCompanies.length < 30) {
    const missingCount = 30 - existingCompanies.length;
    await prisma.company.createMany({
      data: companyNames.slice(0, missingCount).map((name) => ({ name })),
    });
  }

  const allCompanies = await prisma.company.findMany({
    orderBy: { id: 'asc' },
  });

  // 3. 36 Products anlegen und gezielt auf die Companies verteilen
  const productTemplates = [
    { name: 'Industrie-Scanner X200', price: '249.99' },
    { name: 'Server-Rack 42HE', price: '1290.00' },
    { name: 'Netzwerk-Switch 24-Port', price: '319.50' },
    { name: 'Barcode-Etikettendrucker', price: '189.00' },
    { name: 'USB-C Dockingstation Pro', price: '149.90' },
    { name: 'Schutzbrille Klar EN166', price: '12.50' },
    { name: 'Präzisions-Schraubenset M8', price: '44.80' },
    { name: 'Wärmebildkamera Kompakt', price: '799.00' },
    { name: 'RFID-Lesegerät Tisch', price: '95.00' },
    { name: 'USV-Anlage 1500VA', price: '410.00' },
    { name: 'Cat6A Patchkabel 5m (10er)', price: '38.90' },
    { name: 'Ergonomischer Bürostuhl', price: '349.00' },
  ];

  const now = Date.now();
  const productsData = Array.from({ length: 36 }, (_, index) => {
    const num = index + 1;
    const template = productTemplates[index % productTemplates.length];
    // Die ersten 30 Produkte verteilen sich auf die ersten 30 Companies,
    // weitere Produkte landen ebenfalls auf ausgewählten Companies
    const targetCompany = allCompanies[index % allCompanies.length];

    return {
      sku: `SKU-${String(num).padStart(4, '0')}`,
      name: `${template.name} #${num}`,
      price: template.price,
      date: new Date(now - num * 86_400_000), // gestaffelte Daten der letzten Tage
      companyId: targetCompany.id,
    };
  });

  await prisma.product.createMany({
    data: productsData,
    skipDuplicates: true,
  });

  console.log('Seeding abgeschlossen: je mindestens 30 Users, Companies und Products vorhanden.');
}

main()
  .catch((e) => {
    console.error('Fehler beim Seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });