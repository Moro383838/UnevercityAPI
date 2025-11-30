const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");

const VerificationToken = sequelize.define(
  "VerificationToken",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    token: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "VerificationTokens",
    timestamps: true,
  }
);

module.exports = VerificationToken;