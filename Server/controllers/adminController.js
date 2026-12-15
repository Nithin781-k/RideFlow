const adminService = require('../services/adminService');

/**
 * GET /api/admin/drivers
 */
async function listDrivers(req, res) {
  const result = await adminService.listDriverApplications(req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
}

/**
 * PATCH /api/admin/drivers/:id/verify
 */
async function verifyDriver(req, res) {
  const result = await adminService.verifyDriverApplication(
    req.user._id,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: `Driver application ${result.profile.verificationStatus}`,
    data: result,
  });
}

module.exports = {
  listDrivers,
  verifyDriver,
};
