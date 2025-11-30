const Joi = require("joi");
const passwordComplexity = require("joi-password-complexity");

const forgotSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetSchema = Joi.object({
  userId: Joi.number().integer().required(),
  token: Joi.string().required(),
  password: passwordComplexity().required()
});

const changeSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: passwordComplexity().required()
});

module.exports = { forgotSchema, resetSchema, changeSchema };
