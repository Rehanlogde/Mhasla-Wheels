import jwt from "jsonwebtoken";

export default function   authenticate(req, res, next) {
  const authorization = req.get("Authorization");
  const token = authorization?.trim().replace(/^Bearer(?:\s+|$)/i, "").trim();
console.log(`TOken : ${token}`)
  if (!token) {
    return res.status(401).json({ ok: false, message: "Not authorized" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ ok: false, message: "Invalid or expired token" });
  }

  next();
}
