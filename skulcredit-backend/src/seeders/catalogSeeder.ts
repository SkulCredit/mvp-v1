import { QueryTypes } from "sequelize";
import { sequelize } from "../config/db";
import logger from "../config/logger";

const TIER_RATES: Record<string, number> = {
  "4": 0.2, // Tier 4  → 20 %
  "3": 0.2, // Tier 3  → 20 %
  "2": 0.15, // Tier 2  → 15 %
  "1": 0.125, // Tier 1  → 12.5 %
  "1+": 0.1, // Tier 1+ → 10 %
};

const NON_REGISTERED_RATE = 0.235; // 23.5 %

interface SubLevel {
  level: string;
  classes: string[];
}

interface InstitutionTypeEntry {
  type: string;
  classes?: string[];
  sub_levels?: SubLevel[];
}

interface BankAccountEntry {
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankCode?: string;
  isPrimary: boolean;
}

interface SchoolEntry {
  institution_name: string;
  tier?: string | null;
  institution_types: InstitutionTypeEntry[];
  bank_accounts?: BankAccountEntry[];
}

interface FlatClassRow {
  sub_level_group: string | null;
  class_name: string;
}

const SCHOOLS: SchoolEntry[] = [
  {
    institution_name: "Gulf Flower Schools",
    tier: "3",
    bank_accounts: [
      {
        bankName: "Zenith Bank",
        accountNumber: "1224592025",
        accountName: "Gulf Flower Schools",
        bankCode: "057",
        isPrimary: true,
      },
    ],
    institution_types: [
      {
        type: "Nursery",
        classes: ["Creche / Pre-age 1", "Pre-age 2", "Nursery I", "Nursery II"],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          { level: "Senior Secondary", classes: ["SSS 1", "SSS 2", "SSS 3"] },
        ],
      },
    ],
  },
  {
    institution_name: "Foster Prime Schools",
    tier: "3",
    bank_accounts: [
      {
        bankName: "Zenith Bank",
        accountNumber: "1228726145",
        accountName: "Foster Prime School Ltd",
        bankCode: "057",
        isPrimary: true,
      },
    ],
    institution_types: [
      {
        type: "Nursery",
        classes: ["Creche / Toddler", "Playgroup", "Nursery I", "Nursery II"],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          { level: "Senior Secondary", classes: ["SSS 1", "SSS 2", "SSS 3"] },
        ],
      },
    ],
  },
  {
    institution_name: "Dothan Comprehensive Schools",
    tier: "3",
    bank_accounts: [
      {
        bankName: "First Bank",
        accountNumber: "2028767398",
        accountName: "Dothan Nursery & Pry School",
        bankCode: "011",
        isPrimary: true,
      },
      {
        bankName: "Wema Bank",
        accountNumber: "0126041565",
        accountName: "Dothan Nursery & Pry School",
        bankCode: "035",
        isPrimary: false,
      },
    ],
    institution_types: [
      {
        type: "Nursery",
        classes: [
          "Creche / Toddler",
          "Preparatory / Playgroup",
          "Nursery I",
          "Nursery II",
        ],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          { level: "Senior Secondary", classes: ["SSS 1", "SSS 2", "SSS 3"] },
        ],
      },
    ],
  },
  {
    institution_name: "Stars International College",
    tier: "4",
    institution_types: [
      {
        type: "Nursery",
        classes: ["Creche / Toddler", "Pre-Nursery", "Nursery I", "Nursery II"],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          {
            level: "Senior Secondary",
            classes: [
              "SSS 1 (Science / Tech / Business / Humanities)",
              "SSS 2 (Science / Tech / Business / Humanities)",
              "SSS 3 (Science / Tech / Business / Humanities)",
            ],
          },
        ],
      },
    ],
  },
  {
    institution_name: "St. Jude's Private Schools",
    tier: "2",
    institution_types: [
      {
        type: "Nursery",
        classes: [
          "Creche / Playgroup",
          "Pre-Nursery",
          "Nursery I",
          "Nursery II",
        ],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          { level: "Senior Secondary", classes: ["SSS 1", "SSS 2", "SSS 3"] },
        ],
      },
    ],
  },
  {
    institution_name: "Loral International Schools",
    tier: "2",
    institution_types: [
      {
        type: "Nursery",
        classes: ["Creche / Toddler", "Playgroup", "Nursery I", "Nursery II"],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: [
              "JSS 1 (Basic 7 / Year 7)",
              "JSS 2 (Basic 8 / Year 8)",
              "JSS 3 (Basic 9 / Year 9)",
            ],
          },
          {
            level: "Senior Secondary",
            classes: [
              "SSS 1 (Year 10 / IGCSE Foundation)",
              "SSS 2 (Year 11 / IGCSE)",
              "SSS 3 (Year 12 / SSCE)",
            ],
          },
        ],
      },
      {
        type: "Tertiary / Sixth Form",
        classes: [
          "Cambridge A-Level (Year 12 - Year 13)",
          "University Foundation Programme",
        ],
      },
    ],
  },
  {
    institution_name: "Gracewood International School",
    tier: "4",
    institution_types: [
      {
        type: "Nursery",
        classes: [
          "Creche / Playgroup",
          "Pre-Nursery",
          "Nursery I",
          "Nursery II",
        ],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1 (Basic 7)", "JSS 2 (Basic 8)", "JSS 3 (Basic 9)"],
          },
          { level: "Senior Secondary", classes: ["SSS 1", "SSS 2", "SSS 3"] },
        ],
      },
    ],
  },
  {
    institution_name: "Camilla Brook Place",
    tier: "2",
    bank_accounts: [
      {
        bankName: "First Bank",
        accountNumber: "2022385370",
        accountName: "Camilla Brook Place (Tuition)",
        bankCode: "011",
        isPrimary: true,
      },
    ],
    institution_types: [
      {
        type: "Nursery",
        classes: [
          "Creche / Daycare",
          "Playgroup / Toddler",
          "Nursery I",
          "Nursery II",
        ],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
    ],
  },
  {
    institution_name: "Dothan Nursery & Primary School",
    tier: "3",
    institution_types: [
      {
        type: "Nursery",
        classes: [
          "Creche / Toddler",
          "Preparatory / Playgroup",
          "Nursery I",
          "Nursery II",
        ],
      },
      {
        type: "Primary",
        classes: [
          "Basic I",
          "Basic II",
          "Basic III",
          "Basic IV",
          "Basic V",
          "Basic VI",
        ],
      },
    ],
    bank_accounts: [
      {
        bankName: "First Bank",
        accountNumber: "2028767398",
        accountName: "Dothan Nursery & Primary School",
        bankCode: "011",
        isPrimary: true,
      },
      {
        bankName: "Wema Bank",
        accountNumber: "0126041565",
        accountName: "Dothan Nursery & Primary School",
        bankCode: "035",
        isPrimary: false,
      },
    ],
  },
  ...[
    { name: "Pearlshore Academy", tier: "4" },
    { name: "Allsenses School", tier: "4" },
    { name: "Greendome School", tier: "4" },
    { name: "Pritobella School", tier: "4" },
    { name: "Marymount School", tier: "2" },
    { name: "DE Stelvig School", tier: "4" },
    { name: "Honeyland School - Bariwa", tier: "2" },
    { name: "Honeyland School - Command", tier: "2" },
    { name: "Honeyland School - Magodo", tier: "2" },
    { name: "Honeyland School - Ipaja", tier: "2" },
  ].map(({ name, tier }): SchoolEntry => ({
    institution_name: name,
    tier,
    institution_types: [
      {
        type: "Nursery",
        classes: ["Creche / Playgroup", "Nursery 1", "Nursery 2"],
      },
      {
        type: "Primary",
        classes: [
          "Primary 1",
          "Primary 2",
          "Primary 3",
          "Primary 4",
          "Primary 5",
          "Primary 6",
        ],
      },
      {
        type: "Secondary",
        sub_levels: [
          {
            level: "Junior Secondary",
            classes: ["JSS 1", "JSS 2", "JSS 3"],
          },
          {
            level: "Senior Secondary",
            classes: ["SS 1", "SS 2", "SS 3"],
          },
        ],
      },
    ],
  })),
];

const PREFERRED_TYPE_ORDER = [
  "Nursery",
  "Primary",
  "Secondary",
  "Tertiary / Sixth Form",
];

function collectInstitutionTypes(schools: SchoolEntry[]): string[] {
  const seen = new Set<string>(PREFERRED_TYPE_ORDER);
  const order: string[] = [...PREFERRED_TYPE_ORDER];

  for (const school of schools) {
    for (const it of school.institution_types) {
      if (!seen.has(it.type)) {
        seen.add(it.type);
        order.push(it.type);
      }
    }
  }
  return order;
}

function flattenClasses(it: InstitutionTypeEntry): FlatClassRow[] {
  const rows: FlatClassRow[] = [];

  if (it.classes) {
    for (const cls of it.classes) {
      rows.push({ sub_level_group: null, class_name: cls });
    }
  }

  if (it.sub_levels) {
    for (const sl of it.sub_levels) {
      for (const cls of sl.classes) {
        rows.push({ sub_level_group: sl.level, class_name: cls });
      }
    }
  }

  return rows;
}

export async function seedCatalog(): Promise<void> {
  const [existing] = await sequelize.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM catalog_institution_types",
    { type: QueryTypes.SELECT },
  );

  const typeNames = collectInstitutionTypes(SCHOOLS);
  const typeIdMap = new Map<string, string>();

  if (parseInt(existing.count, 10) > 0) {
    const existingTypes = await sequelize.query<{ id: string; name: string }>(
      "SELECT id, name FROM catalog_institution_types",
      { type: QueryTypes.SELECT },
    );
    for (const t of existingTypes) {
      typeIdMap.set(t.name, t.id);
    }

    for (const school of SCHOOLS) {
      const [existing_school] = await sequelize.query<{ id: string }>(
        "SELECT id FROM catalog_schools WHERE name = :name LIMIT 1",
        {
          replacements: { name: school.institution_name },
          type: QueryTypes.SELECT,
        },
      );

      if (!existing_school) {
        const tier = school.tier ?? null;
        const isRegistered = tier !== null;
        const rate = tier
          ? (TIER_RATES[tier] ?? NON_REGISTERED_RATE)
          : NON_REGISTERED_RATE;

        const [schoolRow] = await sequelize.query<{ id: string }>(
          `INSERT INTO catalog_schools
             (id, name, is_registered, tier, service_charge_rate, is_active, created_at, updated_at)
           VALUES
             (gen_random_uuid(), :name, :is_registered, :tier, :rate, true, NOW(), NOW())
           RETURNING id`,
          {
            replacements: {
              name: school.institution_name,
              is_registered: isRegistered,
              tier,
              rate,
            },
            type: QueryTypes.SELECT,
          },
        );

        const schoolId = schoolRow.id;
        await insertClassLevels(school, schoolId, typeIdMap);
        await insertBankAccounts(school, schoolId);
        logger.info(
          `Catalog: inserted new school "${school.institution_name}"`,
        );
      } else {
        const tier = school.tier ?? null;
        if (tier !== null) {
          const isRegistered = true;
          const rate = TIER_RATES[tier] ?? NON_REGISTERED_RATE;
          await sequelize.query(
            `UPDATE catalog_schools
                SET is_registered = :is_registered,
                    tier = :tier,
                    service_charge_rate = :rate,
                    updated_at = NOW()
              WHERE id = :id`,
            {
              replacements: {
                id: existing_school.id,
                is_registered: isRegistered,
                tier,
                rate,
              },
              type: QueryTypes.UPDATE,
            },
          );
        }
        await insertBankAccounts(school, existing_school.id, true);
      }
    }

    logger.info("School catalog already seeded — checked for new entries");
    return;
  }

  logger.info("Seeding school catalog…");

  for (let i = 0; i < typeNames.length; i++) {
    const name = typeNames[i];
    const [row] = await sequelize.query<{ id: string }>(
      `INSERT INTO catalog_institution_types (id, name, sort_order, created_at, updated_at)
       VALUES (gen_random_uuid(), :name, :sort_order, NOW(), NOW())
       RETURNING id`,
      { replacements: { name, sort_order: i }, type: QueryTypes.SELECT },
    );
    typeIdMap.set(name, row.id);
  }

  for (const school of SCHOOLS) {
    const tier = school.tier ?? null;
    const isRegistered = tier !== null;
    const rate = tier
      ? (TIER_RATES[tier] ?? NON_REGISTERED_RATE)
      : NON_REGISTERED_RATE;

    const [schoolRow] = await sequelize.query<{ id: string }>(
      `INSERT INTO catalog_schools
         (id, name, is_registered, tier, service_charge_rate, is_active, created_at, updated_at)
       VALUES
         (gen_random_uuid(), :name, :is_registered, :tier, :rate, true, NOW(), NOW())
       RETURNING id`,
      {
        replacements: {
          name: school.institution_name,
          is_registered: isRegistered,
          tier,
          rate,
        },
        type: QueryTypes.SELECT,
      },
    );

    const schoolId = schoolRow.id;
    await insertClassLevels(school, schoolId, typeIdMap);
    await insertBankAccounts(school, schoolId);
  }

  logger.info(
    `School catalog seeded: ${typeNames.length} types, ${SCHOOLS.length} schools`,
  );
}

async function insertClassLevels(
  school: SchoolEntry,
  schoolId: string,
  typeIdMap: Map<string, string>,
): Promise<void> {
  for (const it of school.institution_types) {
    const typeId = typeIdMap.get(it.type);
    if (!typeId) continue;

    const classRows = flattenClasses(it);
    for (let sortOrder = 0; sortOrder < classRows.length; sortOrder++) {
      const { sub_level_group, class_name } = classRows[sortOrder];
      await sequelize.query(
        `INSERT INTO catalog_school_class_levels
           (id, school_id, institution_type_id, sub_level_group, class_name, sort_order, created_at, updated_at)
         VALUES
           (gen_random_uuid(), :school_id, :type_id, :sub_level_group, :class_name, :sort_order, NOW(), NOW())`,
        {
          replacements: {
            school_id: schoolId,
            type_id: typeId,
            sub_level_group,
            class_name,
            sort_order: sortOrder,
          },
          type: QueryTypes.INSERT,
        },
      );
    }
  }
}

async function insertBankAccounts(
  school: SchoolEntry,
  schoolId: string,
  skipIfExists = false,
): Promise<void> {
  if (!school.bank_accounts?.length) return;

  for (const acct of school.bank_accounts) {
    if (skipIfExists) {
      const [found] = await sequelize.query<{ id: string }>(
        "SELECT id FROM school_bank_account_details WHERE catalog_school_id = :schoolId AND account_number = :acctNum LIMIT 1",
        {
          replacements: { schoolId, acctNum: acct.accountNumber },
          type: QueryTypes.SELECT,
        },
      );
      if (found) continue;
    }

    await sequelize.query(
      `INSERT INTO school_bank_account_details
         (id, catalog_school_id, bank_name, account_number, account_name, bank_code, is_primary, is_verified, created_at, updated_at)
       VALUES
         (gen_random_uuid(), :schoolId, :bankName, :accountNumber, :accountName, :bankCode, :isPrimary, true, NOW(), NOW())`,
      {
        replacements: {
          schoolId,
          bankName: acct.bankName,
          accountNumber: acct.accountNumber,
          accountName: acct.accountName,
          bankCode: acct.bankCode ?? null,
          isPrimary: acct.isPrimary,
        },
        type: QueryTypes.INSERT,
      },
    );
  }
}