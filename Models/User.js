const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");
const joi = require("joi");
const jwt = require("jsonwebtoken");
const passwordComplexity = require("joi-password-complexity");
require("dotenv").config();

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    firstname: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    lastname: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    nationalId: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: true,
    },

    role: {
      type: DataTypes.ENUM("doctor", "admin", "nurse", "employee", "client"),
      defaultValue: "client",
    },

    status: {
      type: DataTypes.ENUM("active", "suspended", "deleted"),
      defaultValue: "active",
    },

    lastLogin: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    isAccountVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    profilePhoto: {
      type: DataTypes.JSONB,
      defaultValue: {
        url: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460__480.png",
        publicId: null,
      },
    },
  },
  {
    tableName: "Users",
    timestamps: true,
  }
);

// ==================== TOKEN ====================

User.prototype.generateToken = function () {
  return jwt.sign(
    {
      id: this.id,
      email: this.email,
      role: this.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

// ==================== ASSOCIATIONS ====================

User.associate = function (models) {
  User.hasMany(models.News, {
    foreignKey: "authorId",
    as: "newsArticles",
  });
};

// ==================== VALIDATIONS ====================

function validateRegisterUser(obj) {
  return joi
    .object({
      firstname: joi.string().required().min(2).max(100),
      lastname: joi.string().required().min(2).max(100),
      email: joi.string().required().email().max(120),
      phone: joi.string().required().min(6).max(20),
      nationalId: joi
        .string()
        .min(5)
        .max(20)
        .pattern(/^04020/)
        .required(),
      password: passwordComplexity().required(),
      role: joi
        .string()
        .valid("doctor", "admin", "nurse", "employee", "client"),
    })
    .validate(obj);
}

function validateLoginUser(obj) {
  return joi
    .object({
      email: joi.string().required().email(),
      password: joi.string().required(),
    })
    .validate(obj);
}

function validateUpdateUser(obj) {
  return joi
    .object({
      firstname: joi.string().min(2).max(100),
      lastname: joi.string().min(2).max(100),
      email: joi.string().email(),
      phone: joi.string().min(6).max(20),
      nationalId: joi.string().min(5).max(20),
      password: passwordComplexity(),
    })
    .validate(obj);
}

module.exports = {
  User,
  validateRegisterUser,
  validateLoginUser,
  validateUpdateUser,
};
