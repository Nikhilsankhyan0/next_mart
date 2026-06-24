const router = require("express").Router();

router.use("/auth",            require("./auth"));
router.use("/seller/auth",     require("./sellerAuth"));
router.use("/products",        require("./products"));
router.use("/cart",            require("./cart"));
router.use("/orders",          require("./orders"));
router.use("/recommendations", require("./recommendations"));
router.use("/analytics",       require("./analytics"));

router.get("/health", (req, res) => {
  res.json({ success:true, service:"NexMart API", version:"1.0.0", status:"online", time:new Date().toISOString() });
});

module.exports = router;
