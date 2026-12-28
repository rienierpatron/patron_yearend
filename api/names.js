const { getNames } = require("../lib/rsvp-store");

module.exports = async function namesTxt(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).send("Method not allowed.");
    return;
  }

  try {
    const names = await getNames();
    const contents = names.map((name) => `- ${name}`).join("\n");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="names.txt"');
    res.status(200).send(contents ? `${contents}\n` : "");
  } catch (error) {
    console.error("Unable to export names.txt.", error);
    res.status(500).send("Unable to export names.txt.");
  }
};
