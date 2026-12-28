const { getNames, getPool, ensureSchema } = require("../lib/rsvp-store");

module.exports = async function rsvp(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    try {
      res.status(200).json({ names: await getNames() });
    } catch (error) {
      console.error("Unable to load RSVP names.", error);
      res.status(500).json({ error: "Unable to load RSVP names." });
    }
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  if (!req.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
    res.status(415).json({ error: "Send the RSVP name as JSON." });
    return;
  }

  const rawName = req.body?.name;
  if (typeof rawName !== "string") {
    res.status(400).json({ error: "A name is required." });
    return;
  }

  const name = rawName.normalize("NFKC").trim().replace(/\s+/gu, " ");
  if (!name || name.length > 100) {
    res.status(400).json({ error: "Name must be between 1 and 100 characters." });
    return;
  }

  const normalizedName = name.toLocaleLowerCase("en-US");

  try {
    await ensureSchema();
    const { rows } = await getPool().query(
      `INSERT INTO rsvp_names (name, normalized_name)
       VALUES ($1, $2)
       ON CONFLICT (normalized_name) DO NOTHING
       RETURNING id`,
      [name, normalizedName]
    );
    if (rows.length === 0) {
      res.status(409).json({ error: "That name is already on the list." });
      return;
    }
    res.status(201).json({ names: await getNames() });
  } catch (error) {
    console.error("Unable to save RSVP name.", error);
    res.status(500).json({ error: "Unable to save RSVP name." });
  }
};
