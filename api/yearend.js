const { getPool, ensureYearendSchema } = require("../lib/rsvp-store");

const TABLES = {
  bata: "yearend_bata",
  matanda: "yearend_matanda"
};

module.exports = async function yearendParticipant(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  if (!req.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
    res.status(415).json({ error: "Send the participant details as JSON." });
    return;
  }

  const { name: rawName, type } = req.body || {};
  const table = TABLES[type];
  if (!table) {
    res.status(400).json({ error: "Choose bata or matanda." });
    return;
  }
  if (typeof rawName !== "string") {
    res.status(400).json({ error: "A name is required." });
    return;
  }

  const name = rawName.normalize("NFKC").trim().replace(/\s+/gu, " ");
  if (!name || name.length > 100) {
    res.status(400).json({ error: "Name must be between 1 and 100 characters." });
    return;
  }

  try {
    await ensureYearendSchema();
    const { rows } = await getPool().query(
      `INSERT INTO ${table} (name, normalized_name)
       VALUES ($1, $2)
       ON CONFLICT (normalized_name) DO NOTHING
       RETURNING id`,
      [name, name.toLocaleLowerCase("en-US")]
    );
    if (rows.length === 0) {
      res.status(409).json({ error: "That name is already on this list." });
      return;
    }
    res.status(201).json({ message: "Participant added.", type });
  } catch (error) {
    console.error("Unable to save year-end participant.", error);
    res.status(500).json({ error: "Unable to save participant." });
  }
};
