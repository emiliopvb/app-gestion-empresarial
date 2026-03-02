import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create default admin user
  const hashedPassword = await bcrypt.hash("admin123", 10);
  const user = await prisma.user.upsert({
    where: { email: "admin@empresa.com" },
    update: {},
    create: {
      email: "admin@empresa.com",
      password: hashedPassword,
      name: "Admin",
      role: "admin",
    },
  });
  console.log("Created user:", user.email);

  // Create departments
  const departments = [
    { name: "Producto", description: "Desarrollo de producto", color: "#6366F1", order: 1 },
    { name: "Marketing", description: "Marketing y comunicación", color: "#EC4899", order: 2 },
    { name: "Ops", description: "Operaciones", color: "#F59E0B", order: 3 },
    { name: "Finance", description: "Finanzas y contabilidad", color: "#10B981", order: 4 },
    { name: "B2B", description: "Ventas B2B y empresas", color: "#3B82F6", order: 5 },
    { name: "Amazon", description: "Canal Amazon", color: "#F97316", order: 6 },
    { name: "Marketplaces", description: "Otros marketplaces", color: "#8B5CF6", order: 7 },
    { name: "People", description: "Recursos humanos y cultura", color: "#14B8A6", order: 8 },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
  }
  console.log("Created departments:", departments.map((d) => d.name).join(", "));

  // Create sample 3-year plan
  const plan = await prisma.threeYearPlan.create({
    data: {
      name: "Plan Estratégico 2025-2027",
      startYear: 2025,
      vision: "Ser la empresa de referencia en nuestro sector con presencia internacional.",
      mission: "Ofrecer productos y servicios de máxima calidad que transformen la experiencia del cliente.",
    },
  });
  console.log("Created plan:", plan.name);

  // North Star Metrics
  await prisma.northStarMetric.createMany({
    data: [
      {
        planId: plan.id,
        name: "Revenue Anual",
        description: "Facturación total de la empresa",
        target: 10000000,
        currentValue: 3500000,
        unit: "€",
        year1Target: 5000000,
        year2Target: 7500000,
        year3Target: 10000000,
      },
      {
        planId: plan.id,
        name: "EBITDA Margin",
        description: "Margen EBITDA sobre ventas",
        target: 20,
        currentValue: 8,
        unit: "%",
        year1Target: 12,
        year2Target: 16,
        year3Target: 20,
      },
      {
        planId: plan.id,
        name: "Clientes Activos",
        description: "Número de clientes activos",
        target: 50000,
        currentValue: 12000,
        unit: "clientes",
        year1Target: 20000,
        year2Target: 35000,
        year3Target: 50000,
      },
    ],
  });

  // Strategic Pillars
  const pillars = await Promise.all([
    prisma.strategicPillar.create({
      data: {
        planId: plan.id,
        name: "Crecimiento de Ingresos",
        description: "Incrementar revenue en todos los canales",
        color: "#6366F1",
        order: 1,
      },
    }),
    prisma.strategicPillar.create({
      data: {
        planId: plan.id,
        name: "Excelencia Operacional",
        description: "Optimizar procesos y reducir costes",
        color: "#10B981",
        order: 2,
      },
    }),
    prisma.strategicPillar.create({
      data: {
        planId: plan.id,
        name: "Expansión de Producto",
        description: "Ampliar catálogo y desarrollar nuevas líneas",
        color: "#F59E0B",
        order: 3,
      },
    }),
    prisma.strategicPillar.create({
      data: {
        planId: plan.id,
        name: "Talento y Cultura",
        description: "Construir el mejor equipo y cultura de empresa",
        color: "#EC4899",
        order: 4,
      },
    }),
  ]);

  // Initiatives
  await prisma.initiative.createMany({
    data: [
      {
        pillarId: pillars[0].id,
        name: "Lanzamiento Amazon Internacional",
        description: "Expansión a Amazon UK, DE, FR, IT",
        priority: "high",
        departments: JSON.stringify(["Amazon", "Ops", "Finance"]),
        startYear: 2025,
        endYear: 2025,
      },
      {
        pillarId: pillars[0].id,
        name: "Programa B2B Enterprise",
        description: "Desarrollar canal de ventas B2B para cuentas enterprise",
        priority: "high",
        departments: JSON.stringify(["B2B", "Marketing"]),
        startYear: 2025,
        endYear: 2026,
      },
      {
        pillarId: pillars[1].id,
        name: "Automatización de Operaciones",
        description: "Implementar ERP y automatizar procesos clave",
        priority: "medium",
        departments: JSON.stringify(["Ops", "Finance"]),
        startYear: 2025,
        endYear: 2026,
      },
      {
        pillarId: pillars[2].id,
        name: "Nueva Línea de Producto Premium",
        description: "Desarrollo y lanzamiento de línea premium",
        priority: "high",
        departments: JSON.stringify(["Producto", "Marketing"]),
        startYear: 2025,
        endYear: 2026,
      },
      {
        pillarId: pillars[3].id,
        name: "Plan de Desarrollo de Talento",
        description: "Programa de formación y crecimiento interno",
        priority: "medium",
        departments: JSON.stringify(["People"]),
        startYear: 2025,
        endYear: 2027,
      },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
