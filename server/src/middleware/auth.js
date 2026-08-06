const { verifyAccessToken } = require('../utils/jwt');
const prisma = require('../config/database');
const response = require('../utils/apiResponse');

/**
 * Authenticate requests using JWT Bearer token.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return response.unauthorized(res, 'Access token is required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    // Fetch user from database to ensure they still exist and are active
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        avatar: true,
      },
    });

    if (!user) {
      return response.unauthorized(res, 'User no longer exists');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return response.unauthorized(res, 'Access token has expired');
    }
    if (err.name === 'JsonWebTokenError') {
      return response.unauthorized(res, 'Invalid access token');
    }
    return response.unauthorized(res, 'Authentication failed');
  }
}

/**
 * Authorize requests based on user role.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return response.unauthorized(res, 'Authentication required');
    }
    if (!roles.includes(req.user.role)) {
      return response.forbidden(res, 'Insufficient permissions');
    }
    next();
  };
}

module.exports = { authenticate, authorize };
