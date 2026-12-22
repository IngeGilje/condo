
// Run with: node server.js

// const serverStatus = 1;  // 	https://ingegilje.no/mymoney/api/ on web server
// const serverStatus = 2;  // http://localhost on development PC
const serverStatus = 2;

import express from "express";
import session from "express-session";
import cors from "cors";
import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nineNine = 999999998;
const minusNineNine = -999999998;

// Middleware in an Express.js server.
// Middleware = functions that run automatically for every request before your route handlers
const app = express();
// If the request body contains JSON, automatically parse it into a JavaScript object
app.use(express.json());
app.use(cors());

// Turn ON the ability for server to remember users
app.use(session({
  secret: "secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,      // must be false on http
    sameSite: "lax"     // or "none" if cross-site
  }
}));

// Check if server (this server) is running
let routePath = "";
if (serverStatus === 1) routePath = "/mymoney/api/health";
if (serverStatus === 2) routePath = "/health";
app.post(routePath, async (req, res) => {
  res.status(200).send('OK');
});

// Get information from the session
//app.post("/profile", (req, res) => {
routePath = "";
if (serverStatus === 1) routePath = "/mymoney/api/profile";
if (serverStatus === 2) routePath = "/profile";
app.post(routePath, async (req, res) => {

  if (req.session.username) {
    res.json({
      username: req.session.username,
      securityLevel: req.session.securityLevel,
      userId: req.session.userId,
      mymoneyId: req.session.mymoneyId
    });
  } else {
    res.status(401).json({ error: "No session data found" });
  }
});

// Start the server
app.listen(3002, () => {
  if (serverStatus === 1) console.log("🚀 Server running at /mymoney/api");
  if (serverStatus === 2) console.log("🚀 Server running at http://localhost:3002");
});

// Get current user info
routePath = "";
if (serverStatus === 1) routePath = "/mymoney/api/me";
if (serverStatus === 2) routePath = "/me";
app.post(routePath, async (req, res) => {

  if (req.session.user) {

    res.send(req.session.user);
  } else {

    res.status(401).send("Not logged in");
  }
});

// Destroy / clear session
//app.post("/logout", (req, res) => {
routePath = "";
if (serverStatus === 1) routePath = "/mymoney/api/logout";
if (serverStatus === 2) routePath = "/logout";
app.post(routePath, async (req, res) => {

  req.session.destroy(() => {
    res.send("Session destroyed");
  });
});

let mySqlDB;
const today = new Date();

// Run main
main();

async function main() {

  try {

    // Connect mySQL
    switch (serverStatus) {

      case 1: {

        // Connect to MySQL
        mySqlDB = mysql.createPool({
          host: 'localhost',
          user: 'Inge',
          password: 'Vinter-2025',
          database: 'mymoney',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0
        });

        break;
      };

      case 2: {

        // Connect to MySQL
        mySqlDB = mysql.createPool({
          host: 'localhost',
          user: 'Inge',
          password: 'Sommer--2025',
          database: 'mymoney',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0
        });
        break;
      }
    }

    console.log("✅ Connected to MySQL");

    // validate user
    //app.post("/login", async (req, res) => {
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/login";
    if (serverStatus === 2) routePath = "/login";
    app.post(routePath, async (req, res) => {

      try {

        const userId = req.body.userId;
        const password = req.body.password;

        // get password
        const SQLquery = `
        SELECT password FROM users
          WHERE 
            deleted = 'N'
          AND userId = ${userId};`;

        console.log('SQLquery :', SQLquery);
        const [rows] = await mySqlDB.query(SQLquery);
        //if (rows.length === 1 && await bcrypt.compare(password, rows[0].password)) {
        if (rows.length === 1 && (rows[0].password === password)) {

          res.status(200).send('OK');
        } else {

          res.status(401).send("Not OK");
        }

      } catch (err) {
        res.json({ success: false });
      };
    });

    // Updte voucher file name
    //app.post("/updateVoucherFileName", async (req, res) => {
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/updateVoucherFileName";
    if (serverStatus === 2) routePath = "/updateVoucherFileName";
    app.post(routePath, async (req, res) => {

      try {

        const lastUpdate = today.toISOString();
        const user = req.body.user;
        const transactionId = req.body.transactionId;
        const voucherFileName = req.body.voucherFileName;

        // Update a row in transactions table
        const SQLquery = `
        UPDATE transactions
        SET
          user = '${user}',
          lastUpdate = '${lastUpdate}',
          voucherFileName = '${voucherFileName}'
        WHERE transactionId = ${transactionId};`;

        console.log('SQLquery :', SQLquery);
        const [rows] = await mySqlDB.query(SQLquery);

        // Send a JSON response to the client containing the data
        res.json(rows);
      } catch (err) {

        console.log(`Database error in ${routePath}:`, err.message);
        res.status(500).json({ error: err.message });
      }
    });

    // Check if file exist
    //app.post("/checkIfFileExist", async (req, res) => {
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/checkIfFileExist";
    if (serverStatus === 2) routePath = "/checkIfFileExist";
    app.post(routePath, async (req, res) => {

      let fileName;
      if (path.isAbsolute(req.body.fileName)) {

        fileName = req.body.fileName;
      } else {

        fileName = path.join(__dirname, "data", req.body.fileName);
      }

      try {

        await fs.access(fileName);
        res.sendStatus(200);
      } catch (err) {

        res.sendStatus(404);
      }
    });

    // Requests for accounts
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/accounts";
    if (serverStatus === 2) routePath = "/accounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const mymoneyId = Number(req.body.mymoneyId);
          //const fixedCost = req.body.fixedCost;

          try {

            let SQLquery = `
            SELECT * FROM accounts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'`;
            //if (fixedCost === 'Y' || fixedCost === 'N') SQLquery += ` AND fixedCost = '${fixedCost}'`;
            SQLquery += ` ORDER BY name ASC, accountId ASC;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestAccountId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.accounts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY accountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const accountId = req.body.accountId;
            const user = req.body.user;
            const fixedCost = req.body.fixedCost;
            const accountName = req.body.accountName;

            const SQLquery = `
            UPDATE mymoney.accounts
            SET 
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              name = '${accountName}',
              fixedCost = '${fixedCost}'
            WHERE accountId = ${accountId};`;
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;
            const accountName = req.body.accountName;
            const fixedCost = req.body.fixedCost;

            // Insert new row
            const SQLquery =
              `
                INSERT INTO mymoney.accounts (
                  deleted,
                  mymoneyId,
                  user,
                  lastUpdate,
                  name,
                  fixedCost
                ) 
                VALUES (
                  'N',
                  ${mymoneyId},
                  '${user}',
                  '${lastUpdate}',
                  '${accountName}',
                  '${fixedCost}'
                  );
              `;

            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;

        }

        case 'delete': {

          try {

            const user = req.body.user;
            const accountId = req.body.accountId;

            // Delete table
            const SQLquery = `
            UPDATE mymoney.accounts
              SET 
                deleted = 'Y',
                lastUpdate = '${lastUpdate}',
                user = '${user}'
              WHERE accountId = ${accountId};`;

            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for users tabel
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/users";
    if (serverStatus === 2) routePath = "/users";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const mymoneyId = Number(req.body.mymoneyId);
          const resident = req.body.resident;
          const userId = req.body.userId;
          try {

            let SQLquery = `
            SELECT * FROM users
              WHERE deleted <> 'Y'`;

            if (Number(mymoneyId) !== nineNine) SQLquery += ` AND mymoneyId = ${mymoneyId}`;
            if (resident === 'Y' || resident === 'N') SQLquery += ` AND resident = '${resident}'`;
            if (Number(userId) !== nineNine) SQLquery += ` AND userId = ${userId}`;
            SQLquery += ` ORDER BY firstName`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestUserId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM users
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY userId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'selectAll': {

          try {

            let SQLquery = `
            SELECT * FROM users`;
            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const resident = req.body.resident;
            const userId = req.body.userId;
            const user = req.body.user;
            const mymoneyId = req.body.mymoneyId;
            const email = req.body.email;
            const appartmentId = Number(req.body.appartmentId);
            const firstName = req.body.firstName;
            const lastName = req.body.lastName;
            const phone = req.body.phone;

            const SQLquery = `
            UPDATE users
            SET
              resident = '${resident}',
              user = '${user}',
              mymoneyId = '${mymoneyId}',
              lastUpdate = '${lastUpdate}',
              email = '${email}',
              appartmentId = ${appartmentId},
              firstName = '${firstName}',
              lastName = '${lastName}',
              phone = '${phone}'
            WHERE userId = ${userId};
            `;
            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'updateUserPassword': {

          try {

            const userId = req.body.userId;
            const user = req.body.user;

            const securityLevel = req.body.securityLevel;
            let password = req.body.password;

            let SQLquery = '';
            if (password !== '') {

              // Hash the password
              const saltRounds = 10;
              //password = await bcrypt.hash(password, saltRounds);

              SQLquery = `
              UPDATE users
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                password = '${password}',
                securityLevel = ${securityLevel}
              WHERE userId = ${userId};`;

            } else {

              SQLquery = `
              UPDATE users
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                securityLevel = ${securityLevel}
              WHERE userId = ${userId};`;
            }

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const resident = req.body.resident;
            const user = req.body.user;

            const email = req.body.email;
            const appartmentId = Number(req.body.appartmentId);
            const firstName = req.body.firstName;
            const lastName = req.body.lastName;
            const phone = req.body.phone;
            const securityLevel = req.body.securityLevel;
            const password = req.body.password;

            // Insert new row
            const SQLquery = `
            INSERT INTO users(
            deleted,
            resident,
            mymoneyId,
            user,
            lastUpdate,
            email,
            appartmentId,
            firstName,
            lastName,
            phone,
            securityLevel,
            password
          )
          VALUES(
            'N',
            '${resident}',
            ${mymoneyId},
            '${user}',
            '${lastUpdate}',
            '${email}',
            ${appartmentId},
            '${firstName}',
            '${lastName}',
            '${phone}',
            ${securityLevel},
            '${password}'
          ); `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const userId = req.body.userId;

            // Delete table
            const SQLquery =
              `
                UPDATE users
          SET
          deleted = 'Y',
            lastUpdate = '${lastUpdate}',
            user = '${user}'
                  WHERE userId = ${userId};
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        // validate user
        case 'validateUser': {

          try {

            let isValid = false;

            const userId = req.body.userId;
            const password = req.body.password;

            // get password
            const SQLquery = `
            SELECT password FROM users
          WHERE
          deleted = 'N'
              AND userId = ${userId}; `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);
            if (rows.length === 1) isValid = true;
            if (isValid) {

              isValid = await bcrypt.compare(password, rows[0].password);
              rows[0].password = (isValid) ? 'OK' : 'Not OK';

              // Send a JSON response to the client containing the data
              res.json(rows);
            }

          } catch (err) {

          }
          break;
        }
      }
    });

    // Requests for bank accounts
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/bankaccounts";
    if (serverStatus === 2) routePath = "/bankaccounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {
          const mymoneyId = Number(req.body.mymoneyId);
          //const bankAccountId = Number(req.body.bankAccountId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.bankaccounts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY bankAccountId;
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestBankAccountId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.bankaccounts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY bankAccountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const bankAccount = req.body.bankAccount;
            const name = req.body.name;
            const openingBalance = req.body.openingBalance;
            const openingBalanceDate = req.body.openingBalanceDate;
            const closingBalance = req.body.closingBalance;
            const closingBalanceDate = req.body.closingBalanceDate;
            const bankAccountId = req.body.bankAccountId;

            const SQLquery = `
            UPDATE mymoney.bankaccounts
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              bankAccount = '${bankAccount}',
              name = '${name}',
              openingBalance = '${openingBalance}',
              openingBalanceDate = '${openingBalanceDate}',
              closingBalance = '${closingBalance}',
              closingBalanceDate = '${closingBalanceDate}'
            WHERE bankAccountId = ${bankAccountId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;

            const bankAccount = req.body.bankAccount;
            const name = req.body.name;
            const openingBalanceDate = req.body.openingBalanceDate;
            const openingBalance = req.body.openingBalance;
            const closingBalanceDate = req.body.closingBalanceDate;
            const closingBalance = req.body.closingBalance;

            // Insert new row
            const SQLquery = `
            INSERT INTO mymoney.bankaccounts(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              bankAccount,
              name,
              openingBalance,
              openingBalanceDate,
              closingBalance,
              closingBalanceDate
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              '${bankAccount}',
              '${name}',
              '${openingBalance}',
              '${openingBalanceDate}',
              '${closingBalance}',
              '${closingBalanceDate}'
            );`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const bankAccountId = req.body.bankAccountId;

            // Delete table
            const SQLquery = `
              UPDATE mymoney.bankaccounts
              SET
                deleted = 'Y',
                lastUpdate = '${lastUpdate}',
                user = '${user}'
              WHERE bankAccountId = ${bankAccountId};
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for condominiums table
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/condominiums";
    if (serverStatus === 2) routePath = "/condominiums";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {

            const SQLquery = `
            SELECT * FROM mymoney.condominiums
            WHERE deleted <> 'Y'
            ORDER BY mymoneyId;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestmymoneyId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.condominiums
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY mymoneyId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;

            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const email = req.body.email;
            const incomeRemoteHeatingAccountId = req.body.incomeRemoteHeatingAccountId;
            const paymentRemoteHeatingAccountId = req.body.paymentRemoteHeatingAccountId;
            const commonCostAccountId = req.body.commonCostAccountId;
            const organizationNumber = req.body.organizationNumber;
            const importPath = req.body.importPath;
            const fromMonth = req.body.fromMonth;
            const toMonth = req.body.toMonth;

            const SQLquery = `        
            UPDATE mymoney.condominiums
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              name = '${name}',
              street = '${street}',
              address2 = '${address2}',
              postalCode = '${postalCode}',
              city = '${city}',
              phone = '${phone}',
              email = '${email}',
              incomeRemoteHeatingAccountId = ${incomeRemoteHeatingAccountId},
              paymentRemoteHeatingAccountId = ${paymentRemoteHeatingAccountId},
              commonCostAccountId = ${commonCostAccountId},
              organizationNumber = '${organizationNumber}',
              importPath = '${importPath}',
              fromMonth = ${fromMonth},
              toMonth = ${toMonth}
            WHERE mymoneyId = ${mymoneyId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const user = req.body.user;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const email = req.body.email;
            const incomeRemoteHeatingAccountId = req.body.incomeRemoteHeatingAccountId;
            const paymentRemoteHeatingAccountId = req.body.paymentRemoteHeatingAccountId;
            const commonCostAccountId = req.body.commonCostAccountId;
            const organizationNumber = req.body.organizationNumber;
            const importPath = req.body.importPath;
            const fromMonth = req.body.fromMonth;
            const toMonth = req.body.toMonth;

            // Insert new row
            const SQLquery = `
            INSERT INTO mymoney.condominiums(
              deleted,
              user,
              lastUpdate,
              name,
              street,
              address2,
              postalCode,
              city,
              phone,
              email,
              incomeRemoteHeatingAccountId,
              paymentRemoteHeatingAccountId,
              commonCostAccountId,
              organizationNumber,
              importPath,
              fromMonth,
              toMonth
            ) VALUES(
              'N',
              '${user}',
              '${lastUpdate}',
              '${name}',
              '${street}',
              '${address2}',
              '${postalCode}',
              '${city}',
              '${phone}',
              '${email}',
              ${incomeRemoteHeatingAccountId},
              ${paymentRemoteHeatingAccountId},
              ${commonCostAccountId},
              '${organizationNumber}',
              '${importPath}',
              ${fromMonth},
              ${toMonth});
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery :', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;

            const mymoneyId = req.body.mymoneyId;

            // Delete table
            const SQLquery = `
            UPDATE mymoney.condominiums
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE mymoneyId = ${mymoneyId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for budgets table
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/budgets";
    if (serverStatus === 2) routePath = "/budgets";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {
        case 'select': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const year = Number(req.body.year);
            const accountId = Number(req.body.accountId);

            let SQLquery = `
              SELECT * FROM mymoney.budgets
              WHERE mymoneyId = ${mymoneyId}
              AND deleted <> 'Y'`;

            if (year !== nineNine) {
              SQLquery += `
              AND year = ${year}`;
            }
            if (accountId !== nineNine) {
              SQLquery += `
              AND accountId = ${accountId}`;
            }

            SQLquery += `
            ORDER BY year, accountId;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
            console.log('SQLquery: ', SQLquery);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestBudgetId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.budgets
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY budgetId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const budgetId = req.body.budgetId;
            const user = req.body.user;
            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const year = req.body.year;
            const text = req.body.text;

            // Update row
            const SQLquery = `
              UPDATE mymoney.budgets
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                accountId = ${accountId},
                amount = ${amount},
                year = ${year},
                text = '${text}'
              WHERE budgetId = ${budgetId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;

            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const year = req.body.year;
            const text = req.body.text;

            // Insert new row
            const SQLquery = `
              INSERT INTO mymoney.budgets(
                deleted,
                mymoneyId,
                user,
                lastUpdate,
                accountId,
                amount,
                year,
                text
              ) VALUES(
                'N',
                ${mymoneyId},
                '${user}',
                '${lastUpdate}',
                ${accountId},
                ${amount},
                ${year},
                '${text}');
              `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const budgetId = req.body.budgetId;
            const user = req.body.user;

            // Delete table
            const SQLquery = `
              UPDATE mymoney.budgets
              SET
                deleted = 'Y',
                user = '${user}',
                lastUpdate = '${lastUpdate}'
              WHERE budgetId = ${budgetId};
            `;
            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for dues table
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/dues";
    if (serverStatus === 2) routePath = "/dues";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {
            const mymoneyId = req.body.mymoneyId;

            let SQLquery = `
            SELECT * FROM mymoney.dues
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY appartmentId, date DESC;
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestDueId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.dues
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY dueId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const dueId = req.body.dueId;
            const user = req.body.user;
            const appartmentId = Number(req.body.appartmentId);
            const accountId = req.body.accountId;
            const projectId = req.body.projectId;
            const amount = req.body.amount;
            const date = req.body.date;
            const kilowattHour = req.body.kilowattHour;
            const text = req.body.text;

            // Update row
            const SQLquery = `
            UPDATE mymoney.dues
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              appartmentId = ${appartmentId},
              accountId = ${accountId},
              projectId = ${projectId},
              amount = ${amount},
              date = ${date},
              kilowattHour = ${kilowattHour},
              text = '${text}'
            WHERE dueId = ${dueId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;
            const appartmentId = Number(req.body.appartmentId);
            const accountId = req.body.accountId;
            const projectId = req.body.projectId;
            const amount = req.body.amount;
            const date = req.body.date;
            const kilowattHour = req.body.kilowattHour;
            const text = req.body.text;

            // Insert new row
            const SQLquery = `
            INSERT INTO mymoney.dues(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              appartmentId,
              accountId,
              projectId,
              amount,
              date,
              kilowattHour,
              text
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              ${appartmentId},
              ${accountId},
              ${projectId},
              ${amount},
              ${date},
              ${kilowattHour},
              '${text}');`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'delete': {

          try {

            const dueId = req.body.dueId;
            const user = req.body.user;

            // Delete table
            const SQLquery = `
            UPDATE mymoney.dues
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE dueId = ${dueId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }
      }
    });

    // Requests for appartments
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/appartments";
    if (serverStatus === 2) routePath = "/appartments";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          try {

            const mymoneyId = Number(req.body.mymoneyId);

            let SQLquery = `
            SELECT * FROM mymoney.appartments
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'`;
            //if (appartmentId !== nineNine) SQLquery += ` AND appartmentId = ${appartmentId}`;
            SQLquery += ` ORDER BY appartmentId;`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);

          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestCondoId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.appartments
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY appartmentId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const appartmentId = Number(req.body.appartmentId);
            const user = req.body.user;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const squareMeters = req.body.squareMeters;

            // Update appartments table
            const SQLquery = `
            UPDATE mymoney.appartments
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              name = '${name}',
              street = '${street}',
              address2 = '${address2}',
              postalCode = '${postalCode}',
              city = '${city}',
              squareMeters = '${squareMeters}'
            WHERE appartmentId = ${appartmentId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const squareMeters = req.body.squareMeters;

            // Insert new row
            const SQLquery = `
            INSERT INTO mymoney.appartments(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              name,
              street,
              address2,
              postalCode,
              city,
              squareMeters
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              '${name}',
              '${street}',
              '${address2}',
              '${postalCode}',
              '${city}',
              '${squareMeters}');`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;

        }

        case 'delete': {

          try {

            const user = req.body.user;

            const appartmentId = Number(req.body.appartmentId);

            // Delete table
            const SQLquery = `
            UPDATE mymoney.appartments
            SET
              deleted = 'Y',
              lastUpdate = '${lastUpdate}',
              user = '${user}'
            WHERE appartmentId = ${appartmentId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // Requests for user bank account
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/userbankaccounts";
    if (serverStatus === 2) routePath = "/userbankaccounts";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const mymoneyId = Number(req.body.mymoneyId);
          const userId = Number(req.body.userId);
          const accountId = Number(req.body.accountId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.userbankaccounts
            WHERE mymoneyId = ${mymoneyId}
              AND deleted <> 'Y'`;
            if (userId !== nineNine) SQLquery += ` AND userId = ${userId} `;
            if (accountId !== nineNine) SQLquery += ` AND accountId = ${accountId} `;
            SQLquery += ' ORDER BY userId;';

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestUserBankAccountId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.userBankAccounts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY userBankAccountId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const userId = req.body.userId;
            const accountId = req.body.accountId;
            const bankAccount = req.body.bankAccount;
            const userBankAccountId = req.body.userBankAccountId;

            // Update user bank account table
            const SQLquery = `
            UPDATE mymoney.userBankAccounts
            SET
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              userId = ${userId},
              accountId = ${accountId},
              bankAccount = '${bankAccount}'
            WHERE userBankAccountId = ${userBankAccountId};`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;
            const userId = req.body.userId;
            const accountId = req.body.accountId;
            const bankAccount = req.body.bankAccount;

            // Insert new row
            // Insert new record
            const SQLquery = `
            INSERT INTO mymoney.userBankAccounts(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              userId,
              accountId,
              bankAccount
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              ${userId},
              ${accountId},
              '${bankAccount}'
            );`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;
            const userBankAccountId = req.body.userBankAccountId;

            // Delete table
            const SQLquery = `
            UPDATE mymoney.userbankaccounts
            SET
              deleted = 'Y',
              lastUpdate = '${lastUpdate}',
              user = '${user}'
            WHERE userBankAccountId = ${userBankAccountId};
          `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // Requests for supplier
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/suppliers";
    if (serverStatus === 2) routePath = "/suppliers";
    app.post(routePath, async (req, res) => {


      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            const SQLquery = `
              SELECT * FROM mymoney.suppliers
              WHERE mymoneyId = ${mymoneyId}
                AND deleted <> 'Y'
              ORDER BY supplierId;
            `;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestSupplierId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.suppliers
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY supplierId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const supplierId = req.body.supplierId;
            const user = req.body.user;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const email = req.body.email;
            const phone = req.body.phone;
            const bankAccount = req.body.bankAccount;
            const accountId = req.body.accountId;
            const amountAccountId = req.body.amountAccountId;
            const amount = req.body.amount;
            const text = req.body.text;
            const textAccountId = req.body.textAccountId;

            // Update supplier table
            const SQLquery = `
              UPDATE mymoney.suppliers
              SET
                user = '${user}',
                lastUpdate = '${lastUpdate}',
                name = '${name}',
                street = '${street}',
                address2 = '${address2}',
                postalcode = '${postalCode}',
                city = '${city}',
                email = '${email}',
                phone = '${phone}',
                bankAccount = '${bankAccount}',
                accountId = ${accountId},
                amount = ${amount},
                amountAccountId = ${amountAccountId},
                text = '${text}',
                textAccountId = ${textAccountId}
              WHERE supplierId = ${supplierId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;
            const email = req.body.email;
            const name = req.body.name;
            const street = req.body.street;
            const address2 = req.body.address2;
            const postalCode = req.body.postalCode;
            const city = req.body.city;
            const phone = req.body.phone;
            const bankAccount = req.body.bankAccount;
            const accountId = req.body.accountId;
            const amount = req.body.amount;
            const amountAccountId = req.body.amountAccountId;
            const text = req.body.text;
            const textAccountId = req.body.textAccountId;

            // Insert new supplier row
            const SQLquery = `
              INSERT INTO suppliers(
                deleted,
                mymoneyId,
                user,
                lastUpdate,
                name,
                street,
                address2,
                postalCode,
                city,
                email,
                phone,
                bankAccount,
                accountId,
                amount,
                amountAccountId,
                text,
                textAccountId
              ) VALUES(
                'N',
                ${mymoneyId},
                '${user}',
                '${lastUpdate}',
                '${name}',
                '${street}',
                '${address2}',
                '${postalCode}',
                '${city}',
                '${email}',
                '${phone}',
                '${bankAccount}',
                ${accountId},
                ${amount},
                ${amountAccountId},
                '${text}',
                ${textAccountId}
              );
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {
          try {

            const user = req.body.user;
            const supplierId = req.body.supplierId;

            // Delete table
            const SQLquery = `
              UPDATE mymoney.suppliers
              SET
                deleted = 'Y',
                lastUpdate = '${lastUpdate}',
                user = '${user}'
              WHERE supplierId = ${supplierId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // Requests for transactions
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/transactions";
    if (serverStatus === 2) routePath = "/transactions";
    app.post(routePath, async (req, res) => {

      const action = req.body.action;
      const lastUpdate = today.toISOString();

      switch (action) {

        case 'select': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.transactions 
            WHERE mymoneyId = ${mymoneyId};
            `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'highestTransactionId': {

          const mymoneyId = Number(req.body.mymoneyId);

          try {

            let SQLquery = `
            SELECT * FROM mymoney.transactions
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY transactionId DESC
            LIMIT 1;`;

            console.log('SQLquery :', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'update': {

          try {

            const user = req.body.user;
            const appartmentId = Number(req.body.appartmentId);
            const accountId = req.body.accountId;
            const projectId = Number(req.body.projectId);
            const income = req.body.income;
            const payment = req.body.payment;
            const kilowattHour = req.body.kilowattHour;
            const date = req.body.date;
            const text = req.body.text;
            const transactionId = req.body.transactionId;

            // Update transactions table
            const SQLquery = `
            UPDATE mymoney.transactions
            SET
              deleted = 'N',
              user = '${user}',
              lastUpdate = '${lastUpdate}',
              appartmentId = ${appartmentId},
              accountId = ${accountId},
              projectId = ${projectId},
              income = ${income},
              payment = ${payment},
              kilowattHour = ${kilowattHour},
              date = ${date},
              text = '${text}'
            WHERE transactionId = ${transactionId};`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }
          break;
        }

        case 'insert': {

          try {

            const mymoneyId = req.body.mymoneyId;
            const user = req.body.user;

            const appartmentId = Number(req.body.appartmentId);
            const accountId = Number(req.body.accountId);
            const projectId = Number(req.body.projectId);
            const income = req.body.income;
            const payment = req.body.payment;
            const kilowattHour = req.body.kilowattHour;
            const date = req.body.date;
            const text = req.body.text;

            // Insert new transactions row
            const SQLquery = `
            INSERT INTO mymoney.transactions(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              appartmentId,
              accountId,
              projectId,
              income,
              payment,
              kilowattHour,
              date,
              text
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              ${appartmentId},
              ${accountId},
              ${projectId},
              ${income},
              ${payment},
              ${kilowattHour},
              ${date},
              '${text}');`;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);
            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }

        case 'delete': {

          try {

            const user = req.body.user;
            const transactionId = req.body.transactionId;

            // Delete table
            const SQLquery = `
            UPDATE mymoney.transactions
            SET
              deleted = 'Y',
              lastUpdate = '${lastUpdate}',
              user = '${user}'
            WHERE transactionId = ${transactionId}; `;

            console.log('SQLquery: ', SQLquery);
            const [rows] = await mySqlDB.query(SQLquery);

            // Send a JSON response to the client containing the data
            res.json(rows);
          } catch (err) {

            console.log(`Database error in ${routePath}:`, err.message);
            res.status(500).json({ error: err.message });
          }

          break;
        }
      }
    });

    // bank account transaction csv file
    routePath = "";
    if (serverStatus === 1) routePath = "/mymoney/api/importFile";
    if (serverStatus === 2) routePath = "/importFile";
    app.post(routePath, async (req, res) => {

      try {

        const fileName = req.body.fileName;
        const data = await fs.readFile(fileName, "utf8");
        res.json({ content: data });
      } catch (err) {

        res.status(500).json({ error: err.message });
      }
    });

  } catch (err) {
    console.log("❌ Database connection failed:", err.message);
    process.exit(1);
  }

  // Requests for remoteheatings table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/remoteheatings";
  if (serverStatus === 2) routePath = "/remoteheatings";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.remoteheatings
          WHERE mymoneyId = ${mymoneyId} 
          AND deleted <> 'Y'
          ORDER BY date DESC;
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestRemoteHeatingId': {

        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
            SELECT * FROM mymoney.remoteheatings
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY remoteHeatingId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const remoteHeatingId = req.body.remoteHeatingId;
          const user = req.body.user;
          const appartmentId = Number(req.body.appartmentId);
          const date = req.body.date;
          const kilowattHour = req.body.kilowattHour;
          const amount = req.body.amount;
          const text = req.body.text;

          // Update row
          const SQLquery = `
          UPDATE mymoney.remoteheatings
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            appartmentId = ${appartmentId},
            date = ${date},
            kilowattHour = ${kilowattHour},
            amount = ${amount},
            text = '${text}'
          WHERE remoteHeatingId = ${remoteHeatingId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const mymoneyId = req.body.mymoneyId;
          const appartmentId = Number(req.body.appartmentId);
          const date = req.body.date;
          const kilowattHour = req.body.kilowattHour;
          const amount = req.body.amount;
          const text = req.body.text;

          // Insert new row
          const SQLquery = `
          INSERT INTO mymoney.remoteheatings(
            deleted,
            mymoneyId,
            user,
            lastUpdate,
            appartmentId,
            date,
            kilowattHour,
            amount,
            text
          ) VALUES(
            'N',
            ${mymoneyId},
            '${user}',
            '${lastUpdate}',
            ${appartmentId},
            ${date},
            ${kilowattHour},
            ${amount},
            '${text}'
          );`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const remoteHeatingId = req.body.remoteHeatingId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          UPDATE mymoney.remoteheatings
          SET
            deleted = 'Y',
            user = '${user}',
            lastUpdate = '${lastUpdate}'
          WHERE remoteHeatingId = ${remoteHeatingId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for remoteheatingprices table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/remoteheatingprices";
  if (serverStatus === 2) routePath = "/remoteheatingprices";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.remoteheatingprices
          WHERE mymoneyId = ${mymoneyId} 
          AND deleted <> 'Y'`;
          SQLquery += ` ORDER BY year; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestRemoteHeatingPriceId': {

        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
          SELECT * FROM mymoney.remoteheatingprices
          WHERE mymoneyId = ${mymoneyId}
          AND deleted <> 'Y'
          ORDER BY remoteHeatingPriceId DESC
          LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const remoteHeatingPriceId = req.body.remoteHeatingPriceId;
          const user = req.body.user;
          const year = req.body.year;
          const priceKilowattHour = req.body.priceKilowattHour;

          // Update row
          const SQLquery = `
          UPDATE mymoney.remoteheatingprices
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            year = ${year},
            priceKilowattHour = ${priceKilowattHour}
          WHERE remoteHeatingPriceId = ${remoteHeatingPriceId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const mymoneyId = req.body.mymoneyId;
          const year = req.body.year;
          const priceKilowattHour = req.body.priceKilowattHour;

          // Insert new row
          const SQLquery = `
          INSERT INTO mymoney.remoteheatingprices(
            deleted,
            mymoneyId,
            user,
            lastUpdate,
            year,
            priceKilowattHour
          ) VALUES(
            'N',
            ${mymoneyId},
            '${user}',
            '${lastUpdate}',
            ${year},
            ${priceKilowattHour}
          );`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const remoteHeatingPriceId = req.body.remoteHeatingPriceId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          DELETE FROM mymoney.remoteheatingprices
          WHERE remoteHeatingPriceId = ${remoteHeatingPriceId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for commoncosts table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/commoncosts";
  if (serverStatus === 2) routePath = "/commoncosts";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.commoncosts
          WHERE mymoneyId = ${mymoneyId}
          AND deleted <> 'Y'`;
          SQLquery += ` ORDER BY year; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestCommonCostId': {
        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
            SELECT * FROM mymoney.commoncosts
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY mymoneyId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {

          const commonCostId = req.body.commonCostId;
          const user = req.body.user;
          const year = req.body.year;
          const commonCostSquareMeter = req.body.commonCostSquareMeter;
          const fixedCostCondo = req.body.fixedCostCondo;

          // Update row
          const SQLquery = `
          UPDATE mymoney.commoncosts
          SET
            user = '${user}',
            lastUpdate = '${lastUpdate}',
            year = ${year},
            commonCostSquareMeter = ${commonCostSquareMeter},
            fixedCostCondo = ${fixedCostCondo}
          WHERE commonCostId = ${commonCostId};
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const user = req.body.user;
          const mymoneyId = req.body.mymoneyId;
          const year = req.body.year;
          const commonCostSquareMeter = req.body.commonCostSquareMeter;
          const fixedCostCondo = req.body.fixedCostCondo;

          // Insert new row
          const SQLquery = `
          INSERT INTO mymoney.commoncosts(
            deleted,
            mymoneyId,
            user,
            lastUpdate,
            year,
            commonCostSquareMeter,
            fixedCostCondo
          ) VALUES(
            'N',
            ${mymoneyId},
            '${user}',
            '${lastUpdate}',
            ${year},
            ${commonCostSquareMeter},
            ${fixedCostCondo}); `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const commonCostId = req.body.commonCostId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
          UPDATE mymoney.commoncosts
          SET
          deleted = 'Y',
            user = '${user}',
            lastUpdate = '${lastUpdate}'
          WHERE commonCostId = ${commonCostId}; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for news table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/news";
  if (serverStatus === 2) routePath = "/news";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.news
          WHERE mymoneyId = ${mymoneyId}
          AND deleted <> 'Y'
          ORDER BY date DESC;
          `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
          console.log('SQLquery: ', SQLquery);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestNewsId': {

        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
            SELECT * FROM mymoney.news
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY newsId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const newsId = req.body.newsId;
          const user = req.body.user;
          const date = req.body.date;
          const title = req.body.title;
          const image = req.body.image;
          const content = req.body.content;
          const userId = req.body.userId;

          // Update row
          const SQLquery = `
            UPDATE mymoney.news
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              date = ${date},
              userId = ${userId},
              title = '${title}',
              content = '${content}',
              image = '${image}'
            WHERE newsId = ${newsId};`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const mymoneyId = req.body.mymoneyId;
          const user = req.body.user;

          const date = req.body.date;
          const userId = req.body.userId;
          const title = req.body.title;
          const content = req.body.content;
          const image = req.body.image;

          // Insert new row
          const SQLquery = `
            INSERT INTO mymoney.news(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              date,
              title,
              userId,
              content,
              image
            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              ${date},
              '${title}',
              ${userId},
              '${content}',
              '${image}');
          `;

          console.log('SQLquery:', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const newsId = req.body.newsId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE mymoney.news
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE newsId = ${newsId};`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for emptying calendar table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/emptycalendars";
  if (serverStatus === 2) routePath = "/emptycalendars";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.emptycalendars
          WHERE mymoneyId = ${mymoneyId}
          AND deleted <> 'Y'`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestEmptyCalendarId': {
        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
            SELECT * FROM mymoney.emptycalendars
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY emptyCalendarId DESC
            LIMIT 1;`;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const emptyCalendarId = req.body.emptyCalendarId;
          const user = req.body.user;
          const appartmentId = Number(req.body.appartmentId);
          const date = req.body.date;
          const residualWaste = req.body.residualWaste;
          const paper = req.body.paper;
          const food = req.body.food;
          const plastic = req.body.plastic;
          const christmasTree = req.body.christmasTree;

          // Update row
          const SQLquery = `
            UPDATE mymoney.emptycalendars
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              appartmentId = ${appartmentId},
              date = ${date},
              residualWaste = '${residualWaste}',
              paper = '${paper}',
              food = '${food}',
              plastic = '${plastic}',
              christmasTree = '${christmasTree}'
            WHERE emptyCalendarId = ${emptyCalendarId};`;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const mymoneyId = req.body.mymoneyId;
          const user = req.body.user;
          const appartmentId = Number(req.body.appartmentId);
          const date = req.body.date;
          const residualWaste = req.body.residualWaste;
          const paper = req.body.paper;
          const food = req.body.food;
          const plastic = req.body.plastic;
          const christmasTree = req.body.christmasTree;

          // Insert new row
          const SQLquery = `
            INSERT INTO mymoney.emptycalendars(
              deleted,
              mymoneyId,
              user,
              lastUpdate,
              appartmentId,
              date,
              residualWaste,
              paper,
              food,
              plastic,
              christmasTree

            ) VALUES(
              'N',
              ${mymoneyId},
              '${user}',
              '${lastUpdate}',
              ${appartmentId},
              ${date},
              '${residualWaste}',
              '${paper}',
              '${food}',
              '${plastic}',
              '${christmasTree}'
            );
          `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}:`, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const emptyCalendarId = req.body.emptyCalendarId;
          const user = req.body.user;

          const SQLquery = `
          DELETE FROM mymoney.emptycalendars
          WHERE emptyCalendarId = ${emptyCalendarId};
          `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });

  // Requests for projects table
  routePath = "";
  if (serverStatus === 1) routePath = "/mymoney/api/projects";
  if (serverStatus === 2) routePath = "/projects";
  app.post(routePath, async (req, res) => {

    const action = req.body.action;
    const lastUpdate = today.toISOString();

    switch (action) {

      case 'select': {

        try {

          const mymoneyId = req.body.mymoneyId;

          let SQLquery = `
          SELECT * FROM mymoney.projects
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY name ASC; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'highestProjectId': {
        const mymoneyId = Number(req.body.mymoneyId);

        try {

          let SQLquery = `
          SELECT * FROM mymoney.projects
            WHERE mymoneyId = ${mymoneyId}
            AND deleted <> 'Y'
            ORDER BY projectId DESC
            LIMIT 1; `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'update': {

        try {
          const projectId = req.body.projectId;
          const user = req.body.user;
          const accountId = Number(req.body.accountId);
          const name = req.body.name;
          const amount = req.body.amount;

          // Update row
          const SQLquery = `
            UPDATE mymoney.projects
            SET
              user = '${user}',
              deleted = 'N',
              lastUpdate = '${lastUpdate}',
              name = '${name}',
              accountId = ${accountId},
              amount = '${amount}'
            WHERE projectId = ${projectId}; `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'insert': {

        try {

          const projectId = req.body.projectId;
          const user = req.body.user;
          const mymoneyId = req.body.mymoneyId;
          const accountId = Number(req.body.accountId);
          const name = req.body.name;
          const amount = req.body.amount;

          // Insert new row
          const SQLquery = `
            INSERT INTO mymoney.projects(
            deleted,
            mymoneyId,
            user,
            lastUpdate,
            name,
            accountId,
            amount
          ) VALUES(
            'N',
            ${mymoneyId},
            '${user}',
            '${lastUpdate}',
            '${name}',
            ${accountId},
            '${amount}'); `;

          console.log('SQLquery: ', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }

      case 'delete': {

        try {

          const projectId = req.body.projectId;
          const user = req.body.user;

          // Delete table
          const SQLquery = `
            UPDATE mymoney.projects
            SET
              deleted = 'Y',
              user = '${user}',
              lastUpdate = '${lastUpdate}'
            WHERE projectId = ${projectId};
          `;

          console.log('SQLquery :', SQLquery);
          const [rows] = await mySqlDB.query(SQLquery);

          // Send a JSON response to the client containing the data
          res.json(rows);
        } catch (err) {

          console.log(`Database error in ${routePath}: `, err.message);
          res.status(500).json({ error: err.message });
        }
        break;
      }
    }
  });
}
