const { parentPort, workerData } = require("worker_threads");
const XLSX = require("xlsx");
const mongoose = require("mongoose");

const Agent = require("../models/Agent");
const User = require("../models/User");
const UserAccount = require("../models/UserAccount");
const Lob = require("../models/Lob");
const Carrier = require("../models/Carrier");
const Policy = require("../models/Policy");

const connectDB = async () => {
  await mongoose.connect(workerData.mongoUri);
};

const clean = (value) => {
  if (value === undefined || value === null) {
    return null;
  }

  const stringValue = String(value).trim();

  return stringValue === "" ? null : stringValue;
};

const toDate = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    const date = new Date(excelEpoch.getTime() + value * 86400000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const cleaned = clean(value);

  if (!cleaned) {
    return null;
  }

  let date;

  date = new Date(cleaned);

  return Number.isNaN(date.getTime()) ? null : date;
};

const toNumber = (value) => {
  const cleaned = clean(value);

  if (!cleaned) {
    return null;
  }

  const number = Number(cleaned);

  return Number.isNaN(number) ? null : number;
};

const importData = async () => {
  try {
    if (!workerData.mongoUri) {
      throw new Error("MONGO_URI is required");
    }

    await connectDB();

    console.log("Worker: MongoDB connected");

    const workbook = XLSX.readFile(workerData.filePath, {
      cellDates: true,
    });

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: null,
    });

    console.log(`Worker: ${rows.length} rows found`);

    const getValue = (row, aliases) => {
      const normalizedRow = {};

      for (const [key, value] of Object.entries(row)) {
        const normalizedKey = key
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        normalizedRow[normalizedKey] = value;
      }

      for (const alias of aliases) {
        const normalizedAlias = alias
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");

        if (normalizedRow[normalizedAlias] !== undefined) {
          return normalizedRow[normalizedAlias];
        }
      }

      return null;
    };

    let importedPolicies = 0;

    for (const row of rows) {
      /*
       * 1. Agent
       */
      let agent = null;

      const agentName = getValue(row, ["agent", "agentName", "agent_name"]);

      if (clean(agentName)) {
        agent = await Agent.findOneAndUpdate(
          {
            agentName: clean(agentName),
          },
          {
            $setOnInsert: {
              agentName: clean(agentName),
            },
          },
          {
            returnDocument: "after",
            upsert: true,
          }
        );
      }

      /*
       * 2. User Account
       */
      let account = null;

      const accountName = getValue(row, ["account_name", "accountName", "account"]);

      if (clean(accountName)) {
        account = await UserAccount.findOneAndUpdate(
          {
            accountName: clean(accountName),
          },
          {
            $set: {
              accountName: clean(accountName),
              accountType: getValue(row, ["account_type", "accountType"]),
            },
          },
          {
            returnDocument: "after",
            upsert: true,
          }
        );
      }

      /*
       * 3. User
       */
      let user = null;

      const email = getValue(row, ["email", "e_mail", "emailAddress"]);

      if (clean(email)) {
        user = await User.findOneAndUpdate(
          {
            email: clean(email).toLowerCase(),
          },
          {
            $set: {
              firstName: getValue(row, ["firstname", "firstName", "first_name"]) || "Unknown",
              dob: toDate(getValue(row, ["dob", "dateOfBirth", "date_of_birth"])),
              address: clean(getValue(row, ["address"])),
              phoneNumber: clean(getValue(row, ["phone", "phoneNumber", "phone_number"])),
              state: clean(getValue(row, ["state"])),
              zipCode: clean(getValue(row, ["zip", "zipCode", "zip_code", "postcode"])),
              email: clean(email).toLowerCase(),
              gender: clean(getValue(row, ["gender"])),
              userType: clean(getValue(row, ["userType", "user_type"])),
              accountId: account?._id || null,
              agentId: agent?._id || null,
            },
          },
          {
            returnDocument: "after",
            upsert: true,
          }
        );
      }

      /*
       * 4. LOB
       */
      let lob = null;

      const categoryName = getValue(row, ["category_name", "categoryName", "lob", "policy_category"]);

      if (clean(categoryName)) {
        lob = await Lob.findOneAndUpdate(
          {
            categoryName: clean(categoryName),
          },
          {
            $setOnInsert: {
              categoryName: clean(categoryName),
            },
          },
          {
            returnDocument: "after",
            upsert: true,
          }
        );
      }

      /*
       * 5. Carrier
       */
      let carrier = null;

      const companyName = getValue(row, ["company_name", "companyName", "carrier"]);

      if (clean(companyName)) {
        carrier = await Carrier.findOneAndUpdate(
          {
            companyName: clean(companyName),
          },
          {
            $setOnInsert: {
              companyName: clean(companyName),
            },
          },
          {
            returnDocument: "after",
            upsert: true,
          }
        );
      }

      /*
       * 6. Policy
       */
      const policyNumber = getValue(row, ["policy_number", "policyNumber", "policy"]);

      if (clean(policyNumber) && user) {
        await Policy.findOneAndUpdate(
          {
            policyNumber: clean(policyNumber),
          },
          {
            $set: {
              policyNumber: clean(policyNumber),

              policyStartDate: toDate(getValue(row, ["policy_start_date", "policyStartDate", "policyStart"])),

              policyEndDate: toDate(getValue(row, ["policy_end_date", "policyEndDate", "policyEnd"])),

              policyCategoryId: lob?._id || null,

              companyId: carrier?._id || null,

              userId: user._id,

              agentId: agent?._id || null,

              premiumAmount: toNumber(getValue(row, ["premium_amount", "premiumAmount"])),

              premiumAmountWritten: toNumber(
                getValue(row, ["premium_amount_written", "premiumAmountWritten"])
              ),

              policyType: clean(getValue(row, ["policy_type", "policyType"])),

              policyMode: toNumber(getValue(row, ["policy_mode", "policyMode"])),

              producer: clean(getValue(row, ["producer"])),

              csr: clean(getValue(row, ["csr"])),
            },
          },
          {
            upsert: true,
          }
        );

        importedPolicies++;
      }
    }

    await mongoose.disconnect();

    console.log(
  `Worker: Import completed. Policies imported: ${importedPolicies}`
);

    parentPort.postMessage({
      success: true,
      rowsProcessed: rows.length,
      policiesImported: importedPolicies,
    });
  } catch (error) {
    console.error("Worker error:", error);

    try {
      await mongoose.disconnect();
    } catch (disconnectError) {
      // Ignore disconnect errors
    }

    parentPort.postMessage({
      success: false,
      error: error.message,
    });
  }
};

importData();