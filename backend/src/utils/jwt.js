const jwt = require("jsonwebtoken");

const generateTokens = (user, role="user") => {
  const payload = { id: user.id, email: user.email, role };
  const accessToken  = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN||"7d" });
  const refreshToken = jwt.sign({ id:user.id, role }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN||"30d" });
  return { accessToken, refreshToken };
};

const verifyToken = (token, secret) => jwt.verify(token, secret);

module.exports = { generateTokens, verifyToken };
