const response = require('../utils/apiResponse');

/**
 * Joi schema validation middleware factory.
 * Validates req.body, req.query, or req.params against the provided schema.
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const data = req[source];
    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));
      return response.badRequest(res, 'Validation failed', errors);
    }

    // Replace with validated/sanitized data
    req[source] = value;
    next();
  };
}

module.exports = validate;
