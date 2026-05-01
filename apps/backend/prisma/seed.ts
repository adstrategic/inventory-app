/**
 * Creates the fixed organization (id = SINGLE_ORG_ID) and the first admin user
 * with email/password, using the same password hash format as Better Auth (scrypt).
 *
 * Env (see .env.example):
 * - DATABASE_URL
 * - SINGLE_ORG_ID — must match inventory runtime; organization row uses this id.
 * - SEED_ORG_NAME, SEED_ORG_SLUG — optional display name / unique slug.
 * - SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD (min 8 chars), SEED_ADMIN_NAME
 *
 * Run: `yarn seed` (after `yarn migrate:deploy`). Idempotent: safe to re-run.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { generateRandomString, hashPassword } from "better-auth/crypto";

const SINGLE_ORG_ID = process.env.SINGLE_ORG_ID?.trim();
const SEED_ORG_NAME =
  process.env.SEED_ORG_NAME?.trim() || "Client organization";
const SEED_ORG_SLUG = process.env.SEED_ORG_SLUG?.trim() || "client";
const SEED_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const SEED_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "";
const SEED_ADMIN_NAME = process.env.SEED_ADMIN_NAME?.trim() || "Administrator";

function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required env: ${name}`);
  }
  return value;
}

function newId(): string {
  return generateRandomString(32);
}

async function main() {
  const databaseUrl = requireEnv("DATABASE_URL", process.env.DATABASE_URL);
  requireEnv("SINGLE_ORG_ID", SINGLE_ORG_ID);
  requireEnv("SEED_ADMIN_EMAIL", SEED_ADMIN_EMAIL);
  if (!SEED_ADMIN_PASSWORD || SEED_ADMIN_PASSWORD.length < 8) {
    throw new Error(
      "SEED_ADMIN_PASSWORD is required and must be at least 8 characters (Better Auth min).",
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const now = new Date();

    await prisma.organization.upsert({
      where: { id: SINGLE_ORG_ID! },
      create: {
        id: SINGLE_ORG_ID!,
        name: SEED_ORG_NAME,
        slug: SEED_ORG_SLUG,
        createdAt: now,
      },
      update: {
        name: SEED_ORG_NAME,
        slug: SEED_ORG_SLUG,
      },
    });

    console.log(
      `✓ Organization upserted: id=${SINGLE_ORG_ID} slug=${SEED_ORG_SLUG}`,
    );

    const passwordHash = await hashPassword(SEED_ADMIN_PASSWORD);

    const existingUser = await prisma.user.findUnique({
      where: { email: SEED_ADMIN_EMAIL! },
    });

    const userId = existingUser?.id ?? newId();

    if (!existingUser) {
      await prisma.user.create({
        data: {
          id: userId,
          name: SEED_ADMIN_NAME,
          email: SEED_ADMIN_EMAIL!,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
      });

      await prisma.account.create({
        data: {
          id: newId(),
          accountId: userId,
          providerId: "credential",
          userId,
          password: passwordHash,
          createdAt: now,
          updatedAt: now,
        },
      });
      console.log(`✓ Admin user created: ${SEED_ADMIN_EMAIL}`);
    } else {
      const cred = await prisma.account.findFirst({
        where: { userId: existingUser.id, providerId: "credential" },
      });
      if (cred) {
        await prisma.account.update({
          where: { id: cred.id },
          data: { password: passwordHash, updatedAt: now },
        });
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { name: SEED_ADMIN_NAME, emailVerified: true, updatedAt: now },
        });
        console.log(
          `✓ Admin user already existed; password and profile updated: ${SEED_ADMIN_EMAIL}`,
        );
      } else {
        await prisma.account.create({
          data: {
            id: newId(),
            accountId: existingUser.id,
            providerId: "credential",
            userId: existingUser.id,
            password: passwordHash,
            createdAt: now,
            updatedAt: now,
          },
        });
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { name: SEED_ADMIN_NAME, emailVerified: true, updatedAt: now },
        });
        console.log(
          `✓ Credential account linked for existing user: ${SEED_ADMIN_EMAIL}`,
        );
      }
    }

    const finalUser = await prisma.user.findUniqueOrThrow({
      where: { email: SEED_ADMIN_EMAIL! },
    });

    const existingMember = await prisma.member.findFirst({
      where: {
        userId: finalUser.id,
        organizationId: SINGLE_ORG_ID!,
      },
    });

    if (existingMember) {
      await prisma.member.update({
        where: { id: existingMember.id },
        data: { role: "admin" },
      });
    } else {
      await prisma.member.create({
        data: {
          id: newId(),
          organizationId: SINGLE_ORG_ID!,
          userId: finalUser.id,
          role: "admin",
          createdAt: now,
        },
      });
    }

    console.log(
      `✓ Member upserted: user=${finalUser.id} org=${SINGLE_ORG_ID} role=admin`,
    );
    console.log(
      "Done. Ensure SINGLE_ORG_ID in inventory .env matches this organization id.",
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
