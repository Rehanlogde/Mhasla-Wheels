export default function requireAccountMatch(claim, source, field) {
  return (req, res, next) => {
    const account = req.user?.[claim];
    if (typeof account !== "string" || !account || req[source]?.[field] !== account) {
      return res.status(403).json({ ok: false, message: "Forbidden" });
    }

    next();
  };
}
