const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");
const joi = require("joi");

const Event = sequelize.define(
  "Event",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(300),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 300],
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    startAt: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        isDate: true,
      },
    },
    endAt: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: true,
      },
    },
    location: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      validate: {
        isUrl: {
          msg: "Must be a valid URL",
          require_protocol: true,
        },
      },
    },
  },
  {
    tableName: "Events",
    timestamps: true,
  }
);

function validateEvent(obj) {
  const schema = joi.object({
    name: joi.string().min(1).max(300),
    description: joi.string(),
    startAt: joi.date(),
    endAt: joi.date().greater(joi.ref("startAt")).allow(null),
    location: joi.string().allow(null, ""),
    image: joi.string().allow(null, ""),
    type: joi.string().allow(null, ""),
    url: joi.string().uri().allow(null, ""),
  });
  return schema.validate(obj);
}

module.exports = { Event, validateEvent };
