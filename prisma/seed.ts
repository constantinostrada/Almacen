/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── Seed Data ───────────────────────────────────────────────────────────────

const BRANCHES = [
  {
    name: 'Sucursal Centro',
    address: 'Av. Principal 123, Centro',
    phone: '+54 11 4000-0001',
  },
  {
    name: 'Sucursal Norte',
    address: 'Av. Libertador 4500, Zona Norte',
    phone: '+54 11 4000-0002',
  },
  {
    name: 'Sucursal Sur',
    address: 'Av. Hipólito Yrigoyen 8200, Zona Sur',
    phone: '+54 11 4000-0003',
  },
] as const;

const EXPENSE_CATEGORIES = [
  {
    name: 'Alquiler',
    description: 'Alquiler mensual del local',
    color: '#ef4444',
  },
  {
    name: 'Servicios',
    description: 'Luz, agua, gas, internet y teléfono',
    color: '#f59e0b',
  },
  {
    name: 'Sueldos',
    description: 'Remuneraciones del personal',
    color: '#3b82f6',
  },
  {
    name: 'Mercadería',
    description: 'Compra de mercadería para reventa',
    color: '#10b981',
  },
  {
    name: 'Mantenimiento',
    description: 'Reparaciones, limpieza y mantenimiento general',
    color: '#8b5cf6',
  },
] as const;

// ─── Main ────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('🌱  Seeding database...');

  // Branches — idempotent upsert by unique name.
  for (const branch of BRANCHES) {
    const saved = await prisma.branch.upsert({
      where: { name: branch.name },
      update: {
        address: branch.address,
        phone: branch.phone,
      },
      create: branch,
    });
    console.log(`  ✓ Branch: ${saved.name}`);
  }

  // Expense categories — idempotent upsert by unique name.
  for (const category of EXPENSE_CATEGORIES) {
    const saved = await prisma.expenseCategory.upsert({
      where: { name: category.name },
      update: {
        description: category.description,
        color: category.color,
      },
      create: category,
    });
    console.log(`  ✓ ExpenseCategory: ${saved.name}`);
  }

  const [branchCount, categoryCount] = await Promise.all([
    prisma.branch.count(),
    prisma.expenseCategory.count(),
  ]);

  console.log(
    `\n✅  Seed complete — ${branchCount} branches, ${categoryCount} expense categories.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('❌  Seed failed:', error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
