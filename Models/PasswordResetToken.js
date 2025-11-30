const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");

const PasswordResetToken = sequelize.define(
  "PasswordResetToken",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    token: { type: DataTypes.STRING(128), allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    tableName: "PasswordResetTokens",
    timestamps: true,
  }
);

module.exports = PasswordResetToken;
